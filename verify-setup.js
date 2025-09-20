// Simple verification script that checks if everything is set up correctly
require('dotenv').config();

async function verifySetup() {
    console.log('🔍 Verifying Student Appointments Setup...\n');
    
    let allGood = true;
    let mysql2Available = false;
    
    // Check environment variables
    console.log('1. 📋 Environment Variables:');
    const requiredEnvVars = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME', 'PORT'];
    requiredEnvVars.forEach(varName => {
        if (process.env[varName]) {
            console.log(`   ✅ ${varName}: ${varName === 'DB_PASSWORD' ? '***' : process.env[varName]}`);
        } else {
            console.log(`   ❌ ${varName}: Missing`);
            allGood = false;
        }
    });
    
    // Check if MySQL2 is installed
    console.log('\n2. 📦 Dependencies:');
    try {
        require('mysql2');
        console.log('   ✅ mysql2: Installed');
        mysql2Available = true;
    } catch (error) {
        console.log('   ❌ mysql2: Not installed - Run: npm install mysql2');
        allGood = false;
    }
    
    try {
        require('express');
        console.log('   ✅ express: Installed');
    } catch (error) {
        console.log('   ❌ express: Not installed - Run: npm install express');
        allGood = false;
    }
    
    try {
        require('cors');
        console.log('   ✅ cors: Installed');
    } catch (error) {
        console.log('   ❌ cors: Not installed - Run: npm install cors');
        allGood = false;
    }
    
    // Test database connection only if mysql2 is available
    console.log('\n3. 💾 Database Connection:');
    if (!mysql2Available) {
        console.log('   ⚠️  Cannot test database - mysql2 not installed');
        console.log('   💡 Install dependencies first: npm install mysql2 express cors dotenv');
    } else {
        try {
            const mysql = require('mysql2/promise');
            const connection = await mysql.createConnection({
                host: process.env.DB_HOST,
                user: process.env.DB_USER,
                password: process.env.DB_PASSWORD,
                port: process.env.DB_PORT || 3306
            });
            
            console.log('   ✅ MySQL connection: Success');
            
            // Check if database exists
            const [databases] = await connection.execute('SHOW DATABASES');
            const dbExists = databases.some(db => db.Database === process.env.DB_NAME);
            
            if (dbExists) {
                console.log(`   ✅ Database '${process.env.DB_NAME}': Exists`);
                
                // Check tables using a safer approach
                await connection.execute(`USE ${process.env.DB_NAME}`);
                
                // Check individual tables
                try {
                    const [counselorCount] = await connection.execute('SELECT COUNT(*) as count FROM counselors');
                    console.log(`   ✅ Table 'counselors': Exists (${counselorCount[0].count} records)`);
                    
                    if (counselorCount[0].count === 0) {
                        console.log('   ⚠️  No counselors found - Dashboard will be empty');
                        allGood = false;
                    }
                } catch (error) {
                    console.log(`   ❌ Table 'counselors': Missing or inaccessible`);
                    allGood = false;
                }
                
                try {
                    const [appointmentCount] = await connection.execute('SELECT COUNT(*) as count FROM appointments');
                    const [pendingCount] = await connection.execute('SELECT COUNT(*) as count FROM appointments WHERE status = "pending"');
                    
                    console.log(`   ✅ Table 'appointments': Exists (${appointmentCount[0].count} records, ${pendingCount[0].count} pending)`);
                    
                    if (pendingCount[0].count === 0) {
                        console.log('   ⚠️  No pending appointments - Dashboard may appear empty');
                    }
                } catch (error) {
                    console.log(`   ❌ Table 'appointments': Missing or inaccessible`);
                    allGood = false;
                }
                
            } else {
                console.log(`   ❌ Database '${process.env.DB_NAME}': Does not exist`);
                allGood = false;
            }
            
            await connection.end();
            
        } catch (error) {
            console.log(`   ❌ Database connection: Failed - ${error.message}`);
            if (error.code === 'ER_ACCESS_DENIED_ERROR') {
                console.log('   💡 Check username/password in .env file');
            } else if (error.code === 'ECONNREFUSED') {
                console.log('   💡 Check if MySQL server is running');
            }
            allGood = false;
        }
    }
    
    // Check if server files exist
    console.log('\n4. 📁 Server Files:');
    const fs = require('fs');
    const requiredFiles = ['server.js', 'package.json', '.env'];
    requiredFiles.forEach(fileName => {
        if (fs.existsSync(fileName)) {
            console.log(`   ✅ ${fileName}: Exists`);
        } else {
            console.log(`   ❌ ${fileName}: Missing`);
            allGood = false;
        }
    });
    
    // Summary with specific instructions
    console.log('\n' + '='.repeat(50));
    if (allGood) {
        console.log('🎉 SETUP VERIFICATION: ALL GOOD!');
        console.log('\n🚀 Ready to start:');
        console.log('   Backend: npm start');
        console.log('   Frontend: cd ../frontend && npm start');
        console.log('   Dashboard: http://localhost:3000 → Counselor Dashboard');
    } else {
        console.log('❌ SETUP VERIFICATION: ISSUES FOUND');
        console.log('\n🔧 Step-by-step fix:');
        
        if (!mysql2Available) {
            console.log('1. Install dependencies:');
            console.log('   npm install mysql2 express cors dotenv bcryptjs jsonwebtoken');
        }
        
        console.log('2. Setup database:');
        console.log('   mysql -u root -p');
        console.log('   Copy/paste SQL from create-sample-data.sql');
        
        console.log('3. Run verification again:');
        console.log('   node verify-setup.js');
    }
    console.log('='.repeat(50));
}

verifySetup().catch(error => {
    console.error('❌ Verification failed:', error.message);
    console.log('\n💡 Most likely cause: Missing dependencies');
    console.log('🔧 Fix: npm install mysql2 express cors dotenv bcryptjs jsonwebtoken');
});
