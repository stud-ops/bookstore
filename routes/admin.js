const express = require('express');
const { Book, Category, Order, User } = require('../models');
const { ensureAdmin } = require('../middleware/auth');
const { runReminders } = require('../services/reminders');
const router = express.Router();

router.use(ensureAdmin);

router.get('/', async (req, res, next) => {
  try {
    const books = await Book.findAll({ include: [Category], order: [['title', 'ASC']] });
    res.render('admin/books', { title: 'Управление каталогом', books });
  } catch (e) { next(e); }
});

router.get('/books/new', async (req, res, next) => {
  try {
    const categories = await Category.findAll({ order: [['name', 'ASC']] });
    res.render('admin/book_form', { title: 'Новая книга', book: {}, categories, action: '/admin/books' });
  } catch (e) { next(e); }
});

function parseBody(body) {
  return {
    title: body.title, author: body.author,
    year: body.year ? parseInt(body.year, 10) : null,
    price: parseFloat(body.price) || 0,
    rentPrice: parseFloat(body.rentPrice) || 0,
    status: body.status || 'available',
    available: body.available === 'on' || body.available === 'true',
    categoryId: body.categoryId || null,
  };
}

router.post('/books', async (req, res, next) => {
  try {
    const data = parseBody(req.body);
    if (!data.title || !data.author) {
      req.flash('error', 'Название и автор обязательны.');
      return res.redirect('/admin/books/new');
    }
    if (data.year && (data.year < 0 || data.year > 2100)) {
      req.flash('error', 'Год издания указан некорректно.');
      return res.redirect('/admin/books/new');
    }
    await Book.create(data);
    req.flash('success', 'Книга добавлена.');
    res.redirect('/admin');
  } catch (e) { next(e); }
});

router.get('/books/:id/edit', async (req, res, next) => {
  try {
    const [book, categories] = await Promise.all([
      Book.findByPk(req.params.id),
      Category.findAll({ order: [['name', 'ASC']] }),
    ]);
    if (!book) return res.redirect('/admin');
    res.render('admin/book_form', { title: 'Редактирование', book, categories, action: `/admin/books/${book.id}?_method=PUT` });
  } catch (e) { next(e); }
});

router.put('/books/:id', async (req, res, next) => {
  try {
    const book = await Book.findByPk(req.params.id);
    if (!book) return res.redirect('/admin');
    await book.update(parseBody(req.body));
    req.flash('success', 'Изменения сохранены.');
    res.redirect('/admin');
  } catch (e) { next(e); }
});

router.delete('/books/:id', async (req, res, next) => {
  try {
    await Book.destroy({ where: { id: req.params.id } });
    req.flash('success', 'Книга удалена.');
    res.redirect('/admin');
  } catch (e) { next(e); }
});

router.get('/orders', async (req, res, next) => {
  try {
    const orders = await Order.findAll({ include: [Book, User], order: [['createdAt', 'DESC']] });
    res.render('admin/orders', { title: 'Все заказы', orders });
  } catch (e) { next(e); }
});

// Ручной запуск рассылки напоминаний (для демонстрации; в проде работает по расписанию)
router.post('/reminders/run', async (req, res, next) => {
  try {
    const r = await runReminders(true);
    req.flash('success', `Напоминания отправлены: ${r.notified}, просрочено: ${r.overdue}.`);
    res.redirect('/admin/orders');
  } catch (e) { next(e); }
});

module.exports = router;
