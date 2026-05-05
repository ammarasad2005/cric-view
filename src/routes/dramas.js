'use strict';
const express = require('express');
const { Drama, Channel, Genre, Schedule } = require('../models');
const { Op } = require('sequelize');
const router  = express.Router();

// GET /browse
router.get('/', async (req, res) => {
  const { q, channel, status, genre, sort, page } = req.query;
  const PAGE_SIZE = 20;
  const currentPage = parseInt(page) || 1;
  const where = {};
  if (status && ['airing','upcoming','completed'].includes(status)) where.status = status;

  const include = [
    { model: Channel, as: 'channel' },
    { model: Genre,   as: 'genres' },
  ];

  if (channel) include[0].where = { name: { [Op.like]: `%${channel}%` } };
  if (genre)   include[1].where = { name: { [Op.like]: `%${genre}%` } };
  if (q)       where[Op.or] = [{ title: { [Op.like]: `%${q}%` } }, { title_urdu: { [Op.like]: `%${q}%` } }];

  let order = [['created_at', 'DESC']];
  if (sort === 'rating') order = [['rating', 'DESC']];
  if (sort === 'az')     order = [['title', 'ASC']];

  const { count, rows: dramas } = await Drama.findAndCountAll({
    where, include, order,
    limit: PAGE_SIZE,
    offset: (currentPage - 1) * PAGE_SIZE,
    distinct: true,
  });

  const totalPages = Math.ceil(count / PAGE_SIZE);
  const channels   = await Channel.findAll();
  const genres     = await Genre.findAll();

  res.render('browse', {
    title: 'Browse Dramas',
    activePage: 'browse',
    pageCSS: 'browse',
    pageJS: 'browse',
    dramas, channels, genres,
    totalPages, currentPage, count,
    query: { q, channel, status, genre, sort },
  });
});

module.exports = router;
