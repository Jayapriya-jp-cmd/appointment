// filepath: routes/counselorRoutes.js
const express = require('express');
const router = express.Router();

// Mock data fallback
const mockCounselors = [
    { id: 1, name: 'Dr. Sarah Johnson', specialization: 'Mental Health Counseling' },
    { id: 2, name: 'Dr. Michael Chen', specialization: 'Academic Advising' }
];

const mockDashboard = {
    pendingAppointments: [
        { id: 1, student_name: 'John Smith', appointment_type: 'counseling', appointment_date: '2024-02-20', appointment_time: '10:00' }
    ],
    todayAppointments: [],
    statistics: { total_appointments: 1, pending_count: 1, approved_count: 0, completed_count: 0 }
};

let db;
try {
    db = require('../config/database');
} catch (error) {
    console.log('⚠️  Database not available, using mock data');
}

router.get('/', async (req, res) => {
    try {
        if (db) {
            const [counselors] = await db.execute('SELECT id, name, specialization FROM counselors WHERE is_active = TRUE');
            res.json({ success: true, data: counselors });
        } else {
            res.json({ success: true, data: mockCounselors });
        }
    } catch (error) {
        res.json({ success: true, data: mockCounselors });
    }
});

router.get('/:id/dashboard', async (req, res) => {
    try {
        const counselorId = req.params.id;
        
        if (db) {
            const [pending] = await db.execute(
                'SELECT * FROM appointments WHERE counselor_id = ? AND status = "pending"',
                [counselorId]
            );
            const [today] = await db.execute(
                'SELECT * FROM appointments WHERE counselor_id = ? AND appointment_date = CURDATE() AND status = "approved"',
                [counselorId]
            );
            const [stats] = await db.execute(
                `SELECT COUNT(*) as total_appointments,
                        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_count,
                        SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved_count,
                        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed_count
                 FROM appointments WHERE counselor_id = ?`,
                [counselorId]
            );
            
            res.json({
                success: true,
                data: {
                    pendingAppointments: pending,
                    todayAppointments: today,
                    statistics: stats[0]
                }
            });
        } else {
            res.json({ success: true, data: mockDashboard });
        }
    } catch (error) {
        res.json({ success: true, data: mockDashboard });
    }
});

module.exports = router;