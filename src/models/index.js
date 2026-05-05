'use strict';
const sequelize = require('../config/database');
const User = require('./User');
const Channel = require('./Channel');
const Genre = require('./Genre');
const Drama = require('./Drama');
const Schedule = require('./Schedule');
const UserFollow = require('./UserFollow');
const PasswordResetToken = require('./PasswordResetToken');

// Drama <-> Channel
Drama.belongsTo(Channel, { foreignKey: 'channel_id', as: 'channel' });
Channel.hasMany(Drama, { foreignKey: 'channel_id', as: 'dramas' });

// Drama <-> Genre (many-to-many)
Drama.belongsToMany(Genre, { through: 'drama_genres', foreignKey: 'drama_id', otherKey: 'genre_id', as: 'genres' });
Genre.belongsToMany(Drama, { through: 'drama_genres', foreignKey: 'genre_id', otherKey: 'drama_id', as: 'dramas' });

// Drama <-> Schedule
Drama.hasMany(Schedule, { foreignKey: 'drama_id', as: 'schedules' });
Schedule.belongsTo(Drama, { foreignKey: 'drama_id', as: 'drama' });

// User <-> Drama (follows — many-to-many through UserFollow)
User.belongsToMany(Drama, { through: UserFollow, foreignKey: 'user_id', otherKey: 'drama_id', as: 'followedDramas' });
Drama.belongsToMany(User, { through: UserFollow, foreignKey: 'drama_id', otherKey: 'user_id', as: 'followers' });

// User <-> PasswordResetToken
User.hasMany(PasswordResetToken, { foreignKey: 'user_id', as: 'resetTokens' });
PasswordResetToken.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

module.exports = { sequelize, User, Channel, Genre, Drama, Schedule, UserFollow, PasswordResetToken };
