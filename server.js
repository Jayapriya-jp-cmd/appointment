// filepath: server.js
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5100;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.json({ 
        message: 'Student Appointment Booking API',
        version: '1.0.0',
        endpoints: [
            'GET / - This endpoint',
            'GET /health - Health check',
            'GET /api/appointments - All appointments',
            'POST /api/appointments - Create appointment',
            'GET /api/counselors - All counselors',
            'GET /api/counselors/:id/dashboard - Counselor dashboard'
        ]
    });
});

app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

// Import routes safely
try {
    const appointmentRoutes = require('./routes/appointmentRoutes');
    app.use('/api/appointments', appointmentRoutes);
    console.log('✅ Appointment routes loaded');
} catch (error) {
    console.log('⚠️  Appointment routes failed:', error.message);
}

try {
    const counselorRoutes = require('./routes/counselorRoutes');
    app.use('/api/counselors', counselorRoutes);
    console.log('✅ Counselor routes loaded');
} catch (error) {
    console.log('⚠️  Counselor routes failed:', error.message);
}

app.listen(PORT, () => {
    console.log(`🚀 Student Appointment Booking API running on port ${PORT}`);
    console.log(`🌐 Access at: http://localhost:${PORT}`);
    console.log(`💾 Database: ${process.env.DB_NAME || 'Not configured'}`);
});

module.exports = app;