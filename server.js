'use strict';
require('dotenv').config();
const app = require('./app');
const { sequelize } = require('./src/models');

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    await sequelize.authenticate();
    console.log('✅  Database connected');
    await sequelize.sync();
    console.log('✅  Models synchronized');

    app.listen(PORT, () => {
      console.log(`\n🎬  DramaGhar running at http://localhost:${PORT}`);
      console.log(`📺  Environment: ${process.env.NODE_ENV || 'development'}\n`);
    });
  } catch (err) {
    console.error('❌  Failed to start server:', err);
    process.exit(1);
  }
}

start();
