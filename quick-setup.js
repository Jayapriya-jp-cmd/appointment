// Quick setup script without external dependencies
require('dotenv').config();

console.log('🚀 Quick Setup for Student Appointments System\n');

console.log('📋 Environment Configuration:');
console.log(`   Database Host: ${process.env.DB_HOST}`);
console.log(`   Database User: ${process.env.DB_USER}`);
console.log(`   Database Name: ${process.env.DB_NAME}`);
console.log(`   Server Port: ${process.env.PORT}`);

console.log('\n📦 Required Steps:');
console.log('1. Install dependencies: npm install mysql2 express cors dotenv bcryptjs jsonwebtoken');
console.log('2. Ensure MySQL is running');
console.log('3. Create database manually or run init script');

console.log('\n🔧 Manual Database Setup:');
console.log('If you prefer to set up manually, run these SQL commands:');

const sqlCommands = `
-- Connect to MySQL and run these commands:
CREATE DATABASE IF NOT EXISTS student_appointments_db;
USE student_appointments_db;

-- Create counselors table
CREATE TABLE counselors (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    specialization VARCHAR(255),
    department VARCHAR(255),
    phone VARCHAR(20),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create appointments table
CREATE TABLE appointments (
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
    FOREIGN KEY (counselor_id) REFERENCES counselors(id)
);

-- Insert sample counselors
INSERT INTO counselors (name, email, password_hash, specialization, department, phone) VALUES
('Dr. Sarah Johnson', 'sarah.johnson@university.edu', 'dummy_hash_1', 'Mental Health Counseling', 'Psychology', '+1234567890'),
('Dr. Michael Chen', 'michael.chen@university.edu', 'dummy_hash_2', 'Academic Advising', 'Student Services', '+1234567891'),
('Dr. Emily Rodriguez', 'emily.rodriguez@university.edu', 'dummy_hash_3', 'Career Counseling', 'Career Services', '+1234567892');

-- Insert sample appointments
INSERT INTO appointments (student_name, student_id, student_email, student_phone, counselor_id, appointment_date, appointment_time, appointment_type, reason, status) VALUES
('John Smith', 'ST001', 'john.smith@student.edu', '+1111111111', 1, '2024-02-20', '10:00:00', 'counseling', 'Feeling anxious about exams', 'pending'),
('Jane Doe', 'ST002', 'jane.doe@student.edu', '+2222222222', 2, '2024-02-20', '14:00:00', 'academic', 'Need help with course selection', 'pending'),
('Mike Johnson', 'ST003', 'mike.johnson@student.edu', '+3333333333', 3, '2024-02-21', '09:30:00', 'career', 'Career guidance needed', 'pending');
`;

console.log(sqlCommands);

console.log('\n💡 Quick Start Commands:');
console.log('npm install mysql2 express cors dotenv bcryptjs jsonwebtoken');
console.log('npm start');

console.log('\n🎯 STEP-BY-STEP SETUP:');
console.log('===============================');

console.log('\n📦 Step 1: Install Dependencies');
console.log('   npm install mysql2 express cors dotenv bcryptjs jsonwebtoken');

console.log('\n💾 Step 2: Setup Database');
console.log('   Option A - MySQL Command Line:');
console.log('   mysql -u root -p');
console.log('   (Enter password: jaya)');
console.log('   Then copy/paste the SQL commands above');

console.log('\n   Option B - phpMyAdmin:');
console.log('   1. Open phpMyAdmin in browser');
console.log('   2. Create new database: student_appointments_db');
console.log('   3. Run the SQL commands in SQL tab');

console.log('\n🚀 Step 3: Test Database Connection');
console.log('   node verify-setup.js');

console.log('\n🏃 Step 4: Start Servers');
console.log('   Backend: npm start');
console.log('   Frontend: cd ../frontend && npm start');

console.log('\n🌐 Step 5: Access Application');
console.log('   Frontend: http://localhost:3000');
console.log('   Backend API: http://localhost:5100');

console.log('\n🔍 TROUBLESHOOTING:');
console.log('===================');
console.log('❌ MySQL not found?');
console.log('   - Install MySQL from https://dev.mysql.com/downloads/');
console.log('   - Or use XAMPP/WAMP for easier setup');

console.log('\n❌ Connection refused?');
console.log('   - Check if MySQL service is running');
console.log('   - Verify password in .env file');

console.log('\n❌ Empty dashboard?');
console.log('   - Ensure sample data was inserted');
console.log('   - Check browser console for API errors');
console.log('   - Verify backend is running on port 5100');
