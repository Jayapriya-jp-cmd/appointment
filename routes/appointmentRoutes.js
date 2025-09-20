// filepath: routes/appointmentRoutes.js
const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Get all appointments with optional filtering
router.get('/', async (req, res) => {
    try {
        const { status, counselor_id, date } = req.query;
        
        let query = `
            SELECT a.*, c.name as counselor_name, c.specialization 
            FROM appointments a 
            LEFT JOIN counselors c ON a.counselor_id = c.id 
            WHERE 1=1
        `;
        const params = [];

        if (status) {
            query += ' AND a.status = ?';
            params.push(status);
        }
        if (counselor_id) {
            query += ' AND a.counselor_id = ?';
            params.push(counselor_id);
        }
        if (date) {
            query += ' AND a.appointment_date = ?';
            params.push(date);
        }

        query += ' ORDER BY a.appointment_date DESC, a.appointment_time DESC';

        const [appointments] = await db.execute(query, params);
        res.json({
            success: true,
            data: appointments,
            count: appointments.length
        });
    } catch (error) {
        console.error('Error fetching appointments:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching appointments'
        });
    }
});

// Create new appointment
router.post('/', async (req, res) => {
    try {
        const {
            studentName,
            studentId,
            email,
            phone,
            date,
            time,
            duration = 30,
            type,
            reason
        } = req.body;

        // Validation
        if (!studentName || !email || !date || !time || !type) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields: studentName, email, date, time, type'
            });
        }

        // Auto-assign counselor based on appointment type
        const [counselors] = await db.execute(
            'SELECT id FROM counselors WHERE specialization LIKE ? AND is_active = TRUE ORDER BY RAND() LIMIT 1',
            [`%${type}%`]
        );

        const counselorId = counselors.length > 0 ? counselors[0].id : 1; // Default to first counselor

        const [result] = await db.execute(
            `INSERT INTO appointments 
             (student_name, student_id, student_email, student_phone, counselor_id, 
              appointment_date, appointment_time, duration, appointment_type, reason, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
            [studentName, studentId, email, phone, counselorId, date, time, duration, type, reason]
        );

        res.status(201).json({
            success: true,
            message: 'Appointment booked successfully and is pending counselor approval',
            data: { 
                id: result.insertId,
                status: 'pending',
                counselor_id: counselorId
            }
        });
    } catch (error) {
        console.error('Error booking appointment:', error);
        res.status(500).json({
            success: false,
            message: 'Error booking appointment'
        });
    }
});

// Update appointment status (approve/reject)
router.put('/:id/status', async (req, res) => {
    try {
        const { status, counselor_notes, rejection_reason } = req.body;
        const appointmentId = req.params.id;

        if (!['approved', 'rejected', 'completed', 'cancelled'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status. Must be: approved, rejected, completed, or cancelled'
            });
        }

        let query = 'UPDATE appointments SET status = ?, updated_at = NOW()';
        let params = [status];

        if (counselor_notes) {
            query += ', counselor_notes = ?';
            params.push(counselor_notes);
        }

        if (status === 'rejected' && rejection_reason) {
            query += ', rejection_reason = ?';
            params.push(rejection_reason);
        }

        query += ' WHERE id = ?';
        params.push(appointmentId);

        const [result] = await db.execute(query, params);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Appointment not found'
            });
        }

        res.json({
            success: true,
            message: `Appointment ${status} successfully`,
            data: { id: appointmentId, status }
        });
    } catch (error) {
        console.error('Error updating appointment status:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating appointment status'
        });
    }
});

// Get available time slots for a specific date
router.get('/slots/:date', async (req, res) => {
    try {
        const { date } = req.params;
        
        const [bookedSlots] = await db.execute(
            'SELECT appointment_time FROM appointments WHERE appointment_date = ? AND status IN ("pending", "approved")',
            [date]
        );

        const bookedTimes = bookedSlots.map(slot => slot.appointment_time.slice(0, 5));

        // Generate available slots (9 AM to 5 PM, 30-minute intervals)
        const allSlots = [];
        for (let hour = 9; hour < 17; hour++) {
            allSlots.push(`${hour.toString().padStart(2, '0')}:00`);
            allSlots.push(`${hour.toString().padStart(2, '0')}:30`);
        }

        const availableSlots = allSlots.filter(slot => !bookedTimes.includes(slot));

        res.json({
            success: true,
            data: {
                date,
                availableSlots,
                bookedSlots: bookedTimes
            }
        });
    } catch (error) {
        console.error('Error fetching available slots:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching available slots'
        });
    }
});

module.exports = router;