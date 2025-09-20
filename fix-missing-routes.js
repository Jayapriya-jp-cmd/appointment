// Script to check and create missing route files
const fs = require('fs');
const path = require('path');

function fixMissingRoutes() {
    console.log('🔧 Checking and fixing missing route files...\n');
    
    // Ensure routes directory exists
    const routesDir = 'routes';
    if (!fs.existsSync(routesDir)) {
        fs.mkdirSync(routesDir);
        console.log('✅ Created routes directory');
    }
    
    // Check appointmentRoutes.js
    const appointmentRoutesPath = path.join(routesDir, 'appointmentRoutes.js');
    if (!fs.existsSync(appointmentRoutesPath)) {
        console.log('❌ appointmentRoutes.js missing - creating basic version');
        
        const appointmentRoutes = `const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Get all appointments
router.get('/', async (req, res) => {
    try {
        const [appointments] = await db.execute('SELECT * FROM appointments ORDER BY appointment_date DESC');
        res.json({
            success: true,
            data: appointments
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching appointments'
        });
    }
});

module.exports = router;`;
        
        fs.writeFileSync(appointmentRoutesPath, appointmentRoutes);
        console.log('✅ Created basic appointmentRoutes.js');
    } else {
        console.log('✅ appointmentRoutes.js exists');
    }
    
    // Check counselorRoutes.js
    const counselorRoutesPath = path.join(routesDir, 'counselorRoutes.js');
    if (!fs.existsSync(counselorRoutesPath)) {
        console.log('❌ counselorRoutes.js missing - creating basic version');
        
        const counselorRoutes = `const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Get all counselors
router.get('/', async (req, res) => {
    try {
        const [counselors] = await db.execute('SELECT id, name, email, specialization, department FROM counselors WHERE is_active = TRUE');
        res.json({
            success: true,
            data: counselors
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching counselors'
        });
    }
});

// Get counselor dashboard data
router.get('/:id/dashboard', async (req, res) => {
    try {
        const counselorId = req.params.id;
        
        // Get pending appointments
        const [pendingAppointments] = await db.execute(
            'SELECT * FROM appointments WHERE counselor_id = ? AND status = "pending" ORDER BY appointment_date ASC',
            [counselorId]
        );
        
        // Get today's appointments
        const [todayAppointments] = await db.execute(
            'SELECT * FROM appointments WHERE counselor_id = ? AND appointment_date = CURDATE() AND status = "approved" ORDER BY appointment_time ASC',
            [counselorId]
        );
        
        // Get statistics
        const [stats] = await db.execute(
            \`SELECT 
                COUNT(*) as total_appointments,
                SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_count,
                SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved_count,
                SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed_count
             FROM appointments 
             WHERE counselor_id = ?\`,
            [counselorId]
        );
        
        res.json({
            success: true,
            data: {
                pendingAppointments,
                todayAppointments,
                statistics: stats[0]
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching dashboard data'
        });
    }
});

module.exports = router;`;
        
        fs.writeFileSync(counselorRoutesPath, counselorRoutes);
        console.log('✅ Created basic counselorRoutes.js');
    } else {
        console.log('✅ counselorRoutes.js exists');
    }
    
    // Check config/database.js
    const configDir = 'config';
    const databaseConfigPath = path.join(configDir, 'database.js');
    
    if (!fs.existsSync(configDir)) {
        fs.mkdirSync(configDir);
        console.log('✅ Created config directory');
    }
    
    if (!fs.existsSync(databaseConfigPath)) {
        console.log('❌ database.js missing - creating basic version');
        
        const databaseConfig = `const mysql = require('mysql2/promise');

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
    console.log('✅ Database pool created successfully');
} catch (error) {
    console.error('❌ Database connection failed:', error);
}

module.exports = pool;`;
        
        fs.writeFileSync(databaseConfigPath, databaseConfig);
        console.log('✅ Created basic database.js');
    } else {
        console.log('✅ database.js exists');
    }
    
    console.log('\n🎉 Route files check complete!');
    console.log('🔄 Restart the server: npm start');
}

fixMissingRoutes();
