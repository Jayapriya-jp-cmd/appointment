require('dotenv').config();
const mysql = require('mysql2/promise');
const fs = require('fs');

async function testConnection() {
    console.log('🧪 Testing Database Connection...\n');
    
    try {
        console.log('📡 Connecting to MySQL...');
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            port: process.env.DB_PORT
        });
        
        console.log('✅ MySQL connection successful');
        
        // Test database existence
        const [databases] = await connection.execute('SHOW DATABASES');
        const dbExists = databases.some(db => db.Database === process.env.DB_NAME);
        
        if (dbExists) {
            console.log(`✅ Database '${process.env.DB_NAME}' exists`);
            
            // Switch to database and test tables
            await connection.execute(`USE ${process.env.DB_NAME}`);
            
            const [tables] = await connection.execute('SHOW TABLES');
            console.log(`✅ Found ${tables.length} tables`);
            
            // Test data
            const [counselors] = await connection.execute('SELECT COUNT(*) as count FROM counselors');
            const [appointments] = await connection.execute('SELECT COUNT(*) as count FROM appointments');
            
            console.log(`👨‍⚕️ Counselors: ${counselors[0].count}`);
            console.log(`📅 Appointments: ${appointments[0].count}`);
            
            // Test specific query that dashboard uses
            const [pending] = await connection.execute(
                'SELECT COUNT(*) as count FROM appointments WHERE status = "pending"'
            );
            console.log(`⏳ Pending appointments: ${pending[0].count}`);
            
        } else {
            console.log(`❌ Database '${process.env.DB_NAME}' does not exist`);
            console.log('💡 Run: npm run init-db');
        }
        
        await connection.end();
        console.log('\n🎉 Database test completed!');
        
    } catch (error) {
        console.error('❌ Database test failed:', error.message);
        console.log('\n🔧 Troubleshooting:');
        console.log('1. Check if MySQL is running');
        console.log('2. Verify credentials in .env file');
        console.log('3. Ensure database user has proper permissions');
    }
}

testConnection();

// Additional quick fix for missing modules
console.log('\n🔧 Checking for missing modules...');

// Check if routes directory exists
if (!fs.existsSync('routes')) {
    console.log('❌ routes directory missing - creating...');
    fs.mkdirSync('routes');
    console.log('✅ routes directory created');
}

// Check if config directory exists
if (!fs.existsSync('config')) {
    console.log('❌ config directory missing - creating...');
    fs.mkdirSync('config');
    console.log('✅ config directory created');
}

console.log('💡 If server still fails, run: node fix-missing-routes.js');
