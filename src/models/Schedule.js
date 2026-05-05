'use strict';
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Schedule = sequelize.define('Schedule', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  drama_id: { type: DataTypes.INTEGER, allowNull: false },
  day_of_week: {
    type: DataTypes.ENUM('monday','tuesday','wednesday','thursday','friday','saturday','sunday'),
    allowNull: false,
  },
  air_time: { type: DataTypes.STRING(5), allowNull: false }, // "HH:MM"
  duration_minutes: { type: DataTypes.INTEGER, defaultValue: 45 },
  is_repeat: { type: DataTypes.BOOLEAN, defaultValue: false },
}, { tableName: 'schedules', underscored: true });

module.exports = Schedule;
