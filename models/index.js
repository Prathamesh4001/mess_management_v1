// models/index.js
'use strict';

const fs = require('fs');
const path = require('path');
const Sequelize = require('sequelize');
require('dotenv').config();

const basename = path.basename(__filename);
const env = process.env.NODE_ENV || 'development';

// Prefer explicit POSTGRES_URL to avoid confusion with other services (firebase)
const DB_URL = process.env.POSTGRES_URL || process.env.DATABASE_URL;

if (!DB_URL) {
  console.error('No database URL found. Set POSTGRES_URL or DATABASE_URL in your .env');
  process.exit(1);
}

// Validate postgres URL
if (!DB_URL.startsWith('postgres://') && !DB_URL.startsWith('postgresql://')) {
  console.error('Your database URL does not look like Postgres. Found:', DB_URL.slice(0, 120));
  console.error('Set POSTGRES_URL to a Postgres connection string, e.g. postgres://user:pass@host:5432/dbname');
  process.exit(1);
}

const sequelize = new Sequelize(DB_URL, {
  dialect: 'postgres',
  protocol: 'postgres',
  logging: false,
  // For Neon / cloud Postgres you typically need SSL. Accept self-signed certs:
  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false
    }
  }
});

const db = {};

fs.readdirSync(__dirname)
  .filter(file => {
    return (
      file.indexOf('.') !== 0 &&
      file !== basename &&
      file.slice(-3) === '.js'
    );
  })
  .forEach(file => {
    const model = require(path.join(__dirname, file))(sequelize, Sequelize.DataTypes);
    db[model.name] = model;
  });

Object.keys(db).forEach(modelName => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;
