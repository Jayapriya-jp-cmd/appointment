// filepath: config/database.js
const mysql = require('mysql2/promise');

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'student_appointments_db',
    port: process.env.DB_PORT || 3306,
    connectionLimit: 10
};

let pool;
try {
    pool = mysql.createPool(dbConfig);
    console.log('✅ Database pool created');
} catch (error) {
    console.error('❌ Database connection failed:', error);
}

module.exports = pool;