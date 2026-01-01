// Backend/config/sequelize.js
require("dotenv").config();
const { Sequelize } = require("sequelize");

const sequelize = new Sequelize(process.env.POSTGRES_URL, {
  dialect: "postgres",
  dialectOptions: {
    ssl: { require: true, rejectUnauthorized: false }, // Neon needs SSL
  },
  logging: false,
});

async function connectDB() {
  try {
    await sequelize.authenticate();
    console.log("✅ Connected to Postgres with Sequelize");
  } catch (error) {
    console.error("❌ Unable to connect to Postgres:", error.message);
  }
}

module.exports = { sequelize, connectDB };
