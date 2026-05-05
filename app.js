'use strict';
require('dotenv').config();

const express    = require('express');
const path       = require('path');
const session    = require('express-session');
const SequelizeStore = require('connect-session-sequelize')(session.Store);
const compression = require('compression');
const { sequelize } = require('./src/models');

// ── Routes ──────────────────────────────────────────────────────
const indexRouter   = require('./src/routes/index');
const authRouter    = require('./src/routes/auth');
const dramaRouter       = require('./src/routes/dramas');
const dramaDetailRouter = require('./src/routes/dramas-detail');
const scheduleRouter    = require('./src/routes/schedule');
const userRouter    = require('./src/routes/user');
const adminRouter   = require('./src/routes/admin/index');

const app = express();

// ── View Engine ─────────────────────────────────────────────────
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ── Global EJS Helper — render a view inside a layout ───────────
app.use((req, res, next) => {
  const _render = res.render.bind(res);
  res.render = function(view, locals, cb) {
    const opts = { ...locals, user: req.session ? req.session.user || null : null };
    _render(view, opts, (err, html) => {
      if (err) return cb ? cb(err) : next(err);
      opts.body = html;
      const layout = opts.layout !== undefined ? opts.layout : 'layouts/main';
      if (!layout) return cb ? cb(null, html) : res.send(html);
      _render(layout, opts, cb || ((e2, fullHtml) => {
        if (e2) return next(e2);
        res.send(fullHtml);
      }));
    });
  };
  next();
});

// ── Middleware ──────────────────────────────────────────────────
app.use(compression());
app.use(express.static(path.join(__dirname, 'public'), {
  maxAge: process.env.NODE_ENV === 'production' ? '7d' : 0,
}));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// ── Session ─────────────────────────────────────────────────────
const sessionStore = new SequelizeStore({ db: sequelize });
app.use(session({
  secret: process.env.SESSION_SECRET || 'dramaghar_dev_secret',
  store: sessionStore,
  resave: false,
  saveUninitialized: false,
  rolling: true,
  cookie: {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 30 * 60 * 1000, // 30 minutes default
  },
}));
sessionStore.sync();

// ── Flash helper (simple inline flash via session) ───────────────
app.use((req, res, next) => {
  res.locals.flash = req.session.flash || null;
  delete req.session.flash;
  next();
});

// ── Routes ──────────────────────────────────────────────────────
app.use('/',         indexRouter);
app.use('/auth',     authRouter);
app.use('/browse',   dramaRouter);
app.use('/drama',    dramaDetailRouter);
app.use('/schedule', scheduleRouter);
app.use('/user',     userRouter);
app.use('/admin',    adminRouter);

// ── 404 ─────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).render('error', {
    title: '404 – Page Not Found',
    code: 404,
    message: 'Yeh drama off-air hai! Yeh page nahi mila.',
  });
});

// ── Error Handler ────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).render('error', {
    title: '500 – Server Error',
    code: 500,
    message: 'Kuch technical masla aa gaya. Thodi dair baad try karo.',
  });
});

module.exports = app;
