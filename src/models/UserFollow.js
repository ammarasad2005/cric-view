'use strict';
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const UserFollow = sequelize.define('UserFollow', {
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  drama_id: { type: DataTypes.INTEGER, allowNull: false },
  notify_minutes_before: { type: DataTypes.INTEGER, defaultValue: 30 },
}, { tableName: 'user_follows', underscored: true });

module.exports = UserFollow;
