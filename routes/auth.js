const express = require('express');
const passport = require('passport');
const { User } = require('../models');
const router = express.Router();

router.get('/login', (req, res) => res.render('login', { title: 'Вход' }));

router.post('/login', passport.authenticate('local', {
  successRedirect: '/catalog',
  failureRedirect: '/login',
  failureFlash: 'Неверное имя пользователя или пароль.',
}));

router.get('/register', (req, res) => res.render('register', { title: 'Регистрация' }));

router.post('/register', async (req, res, next) => {
  const { username, email, password } = req.body;
  try {
    if (!username || !password) {
      req.flash('error', 'Укажите имя пользователя и пароль.');
      return res.redirect('/register');
    }
    const exists = await User.findOne({ where: { username } });
    if (exists) {
      req.flash('error', 'Пользователь с таким именем уже существует.');
      return res.redirect('/register');
    }
    const user = await User.register(username, email, password, 'user');
    req.login(user, (err) => (err ? next(err) : res.redirect('/catalog')));
  } catch (e) { next(e); }
});

router.post('/logout', (req, res, next) => {
  req.logout((err) => (err ? next(err) : res.redirect('/')));
});

module.exports = router;
