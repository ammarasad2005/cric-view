'use strict';

function isAuthenticated(req, res, next) {
  if (req.session && req.session.user) {
    return next();
  }
  const redirect = req.originalUrl;
  res.redirect(`/auth/login?redirect=${encodeURIComponent(redirect)}`);
}

module.exports = isAuthenticated;
