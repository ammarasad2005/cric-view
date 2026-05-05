'use strict';
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Channel = sequelize.define('Channel', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  logo_url: { type: DataTypes.STRING(255), allowNull: true },
  accent_color: { type: DataTypes.STRING(7), defaultValue: '#e8267a' },
  website_url: { type: DataTypes.STRING(255), allowNull: true },
}, { tableName: 'channels', underscored: true });

module.exports = Channel;
