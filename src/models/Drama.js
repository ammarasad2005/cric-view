'use strict';
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Drama = sequelize.define('Drama', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  title: { type: DataTypes.STRING(200), allowNull: false },
  title_urdu: { type: DataTypes.STRING(200), allowNull: true },
  description: { type: DataTypes.TEXT, allowNull: true },
  poster_url: { type: DataTypes.STRING(255), allowNull: true },
  channel_id: { type: DataTypes.INTEGER, allowNull: false },
  rating: { type: DataTypes.DECIMAL(2, 1), defaultValue: 0.0 },
  status: { type: DataTypes.ENUM('airing', 'completed', 'upcoming'), defaultValue: 'airing' },
  start_date: { type: DataTypes.DATEONLY, allowNull: true },
  end_date: { type: DataTypes.DATEONLY, allowNull: true },
}, { tableName: 'dramas', underscored: true });

module.exports = Drama;
