function ensureAuth(req, res, next) {
  if (req.isAuthenticated && req.isAuthenticated()) return next();
  req.flash('error', 'Пожалуйста, войдите в систему.');
  return res.redirect('/login');
}

function ensureAdmin(req, res, next) {
  if (req.isAuthenticated && req.isAuthenticated() && req.user.role === 'admin') return next();
  req.flash('error', 'Доступ разрешён только администратору.');
  return res.redirect('/');
}

module.exports = { ensureAuth, ensureAdmin };
