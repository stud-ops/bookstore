const express = require('express');
const { Op } = require('sequelize');
const { Book, Category, Order } = require('../models');
const { ensureAuth } = require('../middleware/auth');
const router = express.Router();

router.get('/', (req, res) => res.redirect('/catalog'));

// Каталог с фильтрацией (категория, автор, год) и сортировкой
router.get('/catalog', async (req, res, next) => {
  try {
    const { category, author, year, sort } = req.query;
    const where = {};
    if (category) where.categoryId = category;
    if (author) where.author = { [Op.like]: `%${author}%` };
    if (year) where.year = year;

    const order = [];
    if (sort === 'price_asc') order.push(['price', 'ASC']);
    else if (sort === 'price_desc') order.push(['price', 'DESC']);
    else if (sort === 'year') order.push(['year', 'DESC']);
    else if (sort === 'author') order.push(['author', 'ASC']);
    else order.push(['title', 'ASC']);

    const [books, categories] = await Promise.all([
      Book.findAll({ where, order, include: [Category] }),
      Category.findAll({ order: [['name', 'ASC']] }),
    ]);
    res.render('catalog', {
      title: 'Каталог', books, categories,
      filter: { category, author, year, sort },
    });
  } catch (e) { next(e); }
});

router.get('/books/:id', async (req, res, next) => {
  try {
    const book = await Book.findByPk(req.params.id, { include: [Category] });
    if (!book) return res.status(404).render('404', { title: 'Не найдено' });
    res.render('book', { title: book.title, book, periods: Order.PERIOD_LABEL });
  } catch (e) { next(e); }
});

router.post('/books/:id/buy', ensureAuth, async (req, res, next) => {
  try {
    const book = await Book.findByPk(req.params.id);
    if (!book || !book.available) {
      req.flash('error', 'Книга недоступна для оформления.');
      return res.redirect('back');
    }
    await Order.create({ userId: req.user.id, bookId: book.id, type: 'purchase', status: 'completed' });
    req.flash('success', `Книга «${book.title}» куплена.`);
    res.redirect('/orders');
  } catch (e) { next(e); }
});

router.post('/books/:id/rent', ensureAuth, async (req, res, next) => {
  try {
    const { period } = req.body;
    const days = Order.PERIOD_DAYS[period];
    const book = await Book.findByPk(req.params.id);
    if (!book || !book.available) {
      req.flash('error', 'Книга недоступна для аренды.');
      return res.redirect('back');
    }
    if (!days) {
      req.flash('error', 'Выберите корректный срок аренды.');
      return res.redirect('back');
    }
    // Дата возврата вычисляется на сервере — её нельзя подменить со стороны клиента.
    const start = new Date();
    const due = new Date(start.getTime() + days * 24 * 60 * 60 * 1000);
    await Order.create({
      userId: req.user.id, bookId: book.id, type: 'rental',
      rentalPeriod: period, startDate: start, dueDate: due, status: 'active',
    });
    req.flash('success', `Книга «${book.title}» арендована до ${due.toLocaleDateString('ru-RU')}.`);
    res.redirect('/orders');
  } catch (e) { next(e); }
});

module.exports = router;
