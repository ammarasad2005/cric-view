require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const seedAdmin = require('./admin.seed');
const seedTeams = require('./teams.seed');

const runSeeder = async () => {
  try {
    await connectDB();
    console.log("Starting seed process...");
    
    await seedTeams();
    await seedAdmin();
    
    console.log("Seed process completed successfully.");
    process.exit(0);
  } catch (error) {
    console.error("Seed process failed:", error);
    process.exit(1);
  }
};

runSeeder();
