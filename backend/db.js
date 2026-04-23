require('dotenv').config();
const mysql = require('mysql2/promise');

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'clinic_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
};

console.log(`MySQL connection: ${dbConfig.user}@${dbConfig.host} database=${dbConfig.database}`);

const pool = mysql.createPool(dbConfig);

module.exports = pool;
