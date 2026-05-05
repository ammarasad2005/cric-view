'use strict';

function isAdmin(req, res, next) {
  if (req.session && req.session.user && req.session.user.role === 'admin') {
    return next();
  }
  res.status(403).render('error', {
    title: '403 – Access Denied',
    code: 403,
    message: 'Yeh page sirf admins ke liye hai.',
    user: req.session ? req.session.user : null,
  });
}

module.exports = isAdmin;
