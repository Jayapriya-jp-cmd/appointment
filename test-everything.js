require('dotenv').config();

async function testEverything() {
    console.log('🔍 Comprehensive Testing of Student Appointments System\n');
    
    // Test 1: Environment Variables
    console.log('1. 📋 Environment Variables:');
    const env = {
        DB_HOST: process.env.DB_HOST,
        DB_USER: process.env.DB_USER,
        DB_PASSWORD: process.env.DB_PASSWORD ? '***' : 'NOT SET',
        DB_NAME: process.env.DB_NAME,
        PORT: process.env.PORT
    };
    
    Object.entries(env).forEach(([key, value]) => {
        console.log(`   ${value ? '✅' : '❌'} ${key}: ${value || 'MISSING'}`);
    });
    
    // Test 2: Dependencies
    console.log('\n2. 📦 Dependencies:');
    const dependencies = ['mysql2', 'express', 'cors', 'dotenv'];
    const availableDeps = [];
    
    dependencies.forEach(dep => {
        try {
            require(dep);
            console.log(`   ✅ ${dep}: Available`);
            availableDeps.push(dep);
        } catch (error) {
            console.log(`   ❌ ${dep}: Missing`);
        }
    });
    
    // Test 3: Database Connection and Data
    console.log('\n3. 💾 Database Testing:');
    
    if (!availableDeps.includes('mysql2')) {
        console.log('   ❌ Cannot test database - mysql2 not available');
        return;
    }
    
    try {
        const mysql = require('mysql2/promise');
        
        // Test basic connection
        console.log('   🔌 Testing MySQL connection...');
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME, // Connect directly to the database
            port: process.env.DB_PORT || 3306
        });
        
        console.log('   ✅ MySQL connection successful');
        console.log(`   ✅ Database '${process.env.DB_NAME}' connected`);
        
        // Test tables and data directly
        console.log('   📊 Testing tables and data...');
        
        try {
            // Test counselors table
            const [counselors] = await connection.execute('SELECT id, name, specialization FROM counselors LIMIT 5');
            console.log(`   ✅ counselors table: ${counselors.length} records`);
            
            if (counselors.length > 0) {
                console.log('   📋 Sample counselors:');
                counselors.forEach(c => {
                    console.log(`      - ID:${c.id} ${c.name} (${c.specialization})`);
                });
            } else {
                console.log('   ⚠️  No counselors found - run SQL insert commands');
            }
            
        } catch (error) {
            console.log(`   ❌ counselors table: ${error.message}`);
            console.log('   💡 Table may not exist - run create-sample-data.sql');
        }
        
        try {
            // Test appointments table
            const [appointments] = await connection.execute('SELECT id, student_name, appointment_date, appointment_time, status FROM appointments');
            const [pending] = await connection.execute('SELECT id, student_name, appointment_type, appointment_date, status FROM appointments WHERE status = ?', ['pending']);
            
            console.log(`   ✅ appointments table: ${appointments.length} total, ${pending.length} pending`);
            
            if (pending.length > 0) {
                console.log('   📋 Sample pending appointments:');
                pending.slice(0, 3).forEach(apt => {
                    console.log(`      - ID:${apt.id} ${apt.student_name}: ${apt.appointment_type} on ${apt.appointment_date} (${apt.status})`);
                });
            } else {
                console.log('   ⚠️  No pending appointments found - Dashboard will be empty');
                if (appointments.length > 0) {
                    console.log('   📋 All appointments:');
                    appointments.slice(0, 3).forEach(apt => {
                        console.log(`      - ${apt.student_name}: ${apt.appointment_date} (${apt.status})`);
                    });
                }
            }
            
        } catch (error) {
            console.log(`   ❌ appointments table: ${error.message}`);
            console.log('   💡 Table may not exist - run create-sample-data.sql');
        }
        
        // Test API endpoints simulation
        console.log('\n   🔗 Testing API endpoint logic...');
        try {
            // Test the exact query that the dashboard uses
            const [dashboardQuery] = await connection.execute(`
                SELECT 
                    COUNT(*) as total_appointments,
                    SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_count,
                    SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved_count,
                    SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed_count
                FROM appointments 
                WHERE counselor_id = ?
            `, [1]); // Test with counselor ID 1
            
            const stats = dashboardQuery[0];
            console.log('   ✅ Dashboard query successful:');
            console.log(`      - Total: ${stats.total_appointments}`);
            console.log(`      - Pending: ${stats.pending_count}`);
            console.log(`      - Approved: ${stats.approved_count}`);
            console.log(`      - Completed: ${stats.completed_count}`);
            
        } catch (error) {
            console.log(`   ❌ Dashboard query failed: ${error.message}`);
        }
        
        await connection.end();
        
        // Test 4: API Endpoints (if server files exist)
        console.log('\n4. 🌐 API Testing:');
        
        const fs = require('fs');
        if (fs.existsSync('server.js')) {
            console.log('   ✅ server.js exists');
            
            // Check what routes are actually defined
            try {
                const serverContent = fs.readFileSync('server.js', 'utf8');
                console.log('   🔍 Checking defined routes...');
                
                if (serverContent.includes('/health')) {
                    console.log('   ✅ Health route defined');
                } else {
                    console.log('   ❌ Health route missing');
                }
                
                if (serverContent.includes('/api/counselors')) {
                    console.log('   ✅ Counselor routes defined');
                } else {
                    console.log('   ❌ Counselor routes missing');
                }
                
                if (serverContent.includes('/api/appointments')) {
                    console.log('   ✅ Appointment routes defined');
                } else {
                    console.log('   ❌ Appointment routes missing');
                }
                
                // Check if routes files exist
                console.log('   📁 Checking route files...');
                const routeFiles = [
                    'routes/appointmentRoutes.js',
                    'routes/counselorRoutes.js'
                ];
                
                routeFiles.forEach(file => {
                    if (fs.existsSync(file)) {
                        console.log(`   ✅ ${file} exists`);
                    } else {
                        console.log(`   ❌ ${file} missing`);
                    }
                });
                
            } catch (error) {
                console.log(`   ❌ Server file error: ${error.message}`);
            }
        } else {
            console.log('   ❌ server.js missing');
        }
        
        // Final summary
        console.log('\n' + '='.repeat(60));
        console.log('🎯 READY TO START TEST');
        console.log('='.repeat(60));
        
        // Check if we have the minimum data needed
        const hasCounselors = counselors && counselors.length > 0;
        const hasPending = pending && pending.length > 0;
        
        if (hasCounselors && hasPending) {
            console.log('✅ System appears ready!');
            console.log('\n🚀 Start commands:');
            console.log('   Backend: npm start');
            console.log('   Frontend: cd ../frontend && npm start');
            console.log('   URL: http://localhost:3000');
            console.log('\n🩺 Expected dashboard data:');
            console.log(`   - ${counselors.length} counselors`);
            console.log(`   - ${appointments ? appointments.length : 0} total appointments`);
            console.log(`   - ${pending.length} pending approvals`);
            
            console.log('\n📱 Testing URLs:');
            console.log('   - Frontend: http://localhost:3000');
            console.log('   - Backend API: http://localhost:5100');
            console.log('   - Health check: http://localhost:5100/health');
            console.log('   - Counselor dashboard: http://localhost:5100/api/counselors/1/dashboard');
            
        } else {
            console.log('⚠️  System setup but missing data');
            
            if (!hasCounselors) {
                console.log('❌ No counselors found');
            }
            if (!hasPending) {
                console.log('❌ No pending appointments found');
            }
            
            console.log('\n💡 Fix: Re-run SQL setup');
            console.log('   mysql -u root -p');
            console.log('   Copy/paste from create-sample-data.sql');
        }
        
    } catch (error) {
        console.log(`   ❌ Database test failed: ${error.message}`);
        
        if (error.code === 'ER_BAD_DB_ERROR') {
            console.log('\n🔧 Fix: Database does not exist');
            console.log('   CREATE DATABASE student_appointments_db;');
        } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
            console.log('\n🔧 Fix: Check MySQL credentials');
            console.log('   - Verify password in .env file');
            console.log('   - Test with: mysql -u root -p');
        } else if (error.code === 'ECONNREFUSED') {
            console.log('\n🔧 Fix: Start MySQL service');
            console.log('   - Windows: Start MySQL service in Services');
            console.log('   - Or restart XAMPP/WAMP');
        }
    }
}

testEverything().catch(error => {
    console.error('❌ Test failed:', error.message);
});
