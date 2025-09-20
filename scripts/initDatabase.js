require('dotenv').config();
const mysql = require('mysql2/promise');

async function initDatabase() {
    console.log('🛠️ Initializing Student Appointments Database...\n');

    try {
        // Connect without database first
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            port: process.env.DB_PORT
        });

        // Create database
        await connection.execute(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`);
        console.log('✅ Database created/verified');

        // Switch to the database
        await connection.execute(`USE ${process.env.DB_NAME}`);

        // Create tables
        console.log('📋 Creating tables...');

        // Counselors table
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS counselors (
                id INT PRIMARY KEY AUTO_INCREMENT,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                password_hash VARCHAR(255) NOT NULL,
                specialization VARCHAR(255),
                department VARCHAR(255),
                phone VARCHAR(20),
                is_active BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);

        // Students table
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS students (
                id INT PRIMARY KEY AUTO_INCREMENT,
                student_id VARCHAR(50) UNIQUE,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) NOT NULL,
                phone VARCHAR(20),
                department VARCHAR(255),
                year_of_study INT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);

        // Appointments table
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS appointments (
                id INT PRIMARY KEY AUTO_INCREMENT,
                student_name VARCHAR(255) NOT NULL,
                student_id VARCHAR(50),
                student_email VARCHAR(255) NOT NULL,
                student_phone VARCHAR(20),
                counselor_id INT,
                appointment_date DATE NOT NULL,
                appointment_time TIME NOT NULL,
                duration INT DEFAULT 30,
                appointment_type ENUM('counseling', 'academic', 'career', 'financial', 'health') NOT NULL,
                reason TEXT,
                status ENUM('pending', 'approved', 'rejected', 'completed', 'cancelled') DEFAULT 'pending',
                counselor_notes TEXT,
                rejection_reason TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (counselor_id) REFERENCES counselors(id),
                INDEX idx_date_time (appointment_date, appointment_time),
                INDEX idx_status (status),
                INDEX idx_counselor (counselor_id)
            )
        `);

        console.log('✅ Tables created successfully');

        // Insert sample counselors
        console.log('👨‍⚕️ Inserting sample counselors...');
        const counselors = [
            ['Dr. Sarah Johnson', 'sarah.johnson@university.edu', '$2b$10$dummy_hash_1', 'Mental Health Counseling', 'Psychology', '+1234567890'],
            ['Dr. Michael Chen', 'michael.chen@university.edu', '$2b$10$dummy_hash_2', 'Academic Advising', 'Student Services', '+1234567891'],
            ['Dr. Emily Rodriguez', 'emily.rodriguez@university.edu', '$2b$10$dummy_hash_3', 'Career Counseling', 'Career Services', '+1234567892'],
            ['Dr. David Kim', 'david.kim@university.edu', '$2b$10$dummy_hash_4', 'Financial Aid', 'Financial Services', '+1234567893'],
            ['Dr. Lisa Wang', 'lisa.wang@university.edu', '$2b$10$dummy_hash_5', 'Health Services', 'Health Center', '+1234567894']
        ];

        for (const counselor of counselors) {
            await connection.execute(
                'INSERT IGNORE INTO counselors (name, email, password_hash, specialization, department, phone) VALUES (?, ?, ?, ?, ?, ?)',
                counselor
            );
        }

        // Insert sample appointments
        console.log('📅 Inserting sample appointments...');
        const appointments = [
            ['John Smith', 'ST001', 'john.smith@student.edu', '+1111111111', 1, '2024-02-20', '10:00:00', 30, 'counseling', 'Feeling anxious about exams', 'pending'],
            ['Jane Doe', 'ST002', 'jane.doe@student.edu', '+2222222222', 2, '2024-02-20', '14:00:00', 45, 'academic', 'Need help with course selection', 'pending'],
            ['Mike Johnson', 'ST003', 'mike.johnson@student.edu', '+3333333333', 3, '2024-02-21', '09:30:00', 30, 'career', 'Career guidance needed', 'pending'],
            ['Sarah Wilson', 'ST004', 'sarah.wilson@student.edu', '+4444444444', 1, '2024-02-21', '11:00:00', 30, 'counseling', 'Stress management', 'approved'],
            ['Tom Brown', 'ST005', 'tom.brown@student.edu', '+5555555555', 4, '2024-02-22', '15:30:00', 30, 'financial', 'Financial aid questions', 'pending']
        ];

        for (const appointment of appointments) {
            await connection.execute(
                `INSERT IGNORE INTO appointments 
                 (student_name, student_id, student_email, student_phone, counselor_id, 
                  appointment_date, appointment_time, duration, appointment_type, reason, status) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                appointment
            );
        }

        console.log('✅ Sample data inserted successfully');
        console.log('\n📊 Database Summary:');
        
        // Show counts
        const [counselorCount] = await connection.execute('SELECT COUNT(*) as count FROM counselors');
        const [appointmentCount] = await connection.execute('SELECT COUNT(*) as count FROM appointments');
        const [pendingCount] = await connection.execute('SELECT COUNT(*) as count FROM appointments WHERE status = "pending"');

        console.log(`   Counselors: ${counselorCount[0].count}`);
        console.log(`   Appointments: ${appointmentCount[0].count}`);
        console.log(`   Pending: ${pendingCount[0].count}`);

        await connection.end();
        console.log('\n🎉 Database initialization completed successfully!');
        console.log('\n📋 Next steps:');
        console.log('1. Start backend: npm start');
        console.log('2. Start frontend: npm start');
        console.log('3. Visit: http://localhost:3000');

    } catch (error) {
        console.error('❌ Database initialization failed:', error);
        process.exit(1);
    }
}

initDatabase();
