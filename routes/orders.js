const express = require('express');
const { Order, Book } = require('../models');
const { ensureAuth } = require('../middleware/auth');
const router = express.Router();

router.get('/orders', ensureAuth, async (req, res, next) => {
  try {
    const orders = await Order.findAll({
      where: { userId: req.user.id }, include: [Book], order: [['createdAt', 'DESC']],
    });
    res.render('orders', { title: 'Мои заказы', orders });
  } catch (e) { next(e); }
});

router.post('/orders/:id/return', ensureAuth, async (req, res, next) => {
  try {
    const order = await Order.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (order && order.type === 'rental') {
      order.status = 'returned';
      await order.save();
      req.flash('success', 'Книга отмечена как возвращённая.');
    }
    res.redirect('/orders');
  } catch (e) { next(e); }
});

module.exports = router;
