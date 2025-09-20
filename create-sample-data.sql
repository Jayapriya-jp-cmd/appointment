-- Copy this entire file content and paste it into MySQL command line or phpMyAdmin

-- Create database
CREATE DATABASE IF NOT EXISTS student_appointments_db;
USE student_appointments_db;

-- Create counselors table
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
);

-- Create appointments table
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
    FOREIGN KEY (counselor_id) REFERENCES counselors(id)
);

-- Insert sample counselors
INSERT INTO counselors (name, email, password_hash, specialization, department, phone) VALUES
('Dr. Sarah Johnson', 'sarah.johnson@university.edu', 'dummy_hash_1', 'Mental Health Counseling', 'Psychology', '+1234567890'),
('Dr. Michael Chen', 'michael.chen@university.edu', 'dummy_hash_2', 'Academic Advising', 'Student Services', '+1234567891'),
('Dr. Emily Rodriguez', 'emily.rodriguez@university.edu', 'dummy_hash_3', 'Career Counseling', 'Career Services', '+1234567892'),
('Dr. David Kim', 'david.kim@university.edu', 'dummy_hash_4', 'Financial Aid', 'Financial Services', '+1234567893'),
('Dr. Lisa Wang', 'lisa.wang@university.edu', 'dummy_hash_5', 'Health Services', 'Health Center', '+1234567894');

-- Insert sample appointments with current dates for testing
INSERT INTO appointments (student_name, student_id, student_email, student_phone, counselor_id, appointment_date, appointment_time, appointment_type, reason, status) VALUES
('John Smith', 'ST001', 'john.smith@student.edu', '+1111111111', 1, CURDATE(), '10:00:00', 'counseling', 'Feeling anxious about exams', 'pending'),
('Jane Doe', 'ST002', 'jane.doe@student.edu', '+2222222222', 2, CURDATE(), '14:00:00', 'academic', 'Need help with course selection', 'pending'),
('Mike Johnson', 'ST003', 'mike.johnson@student.edu', '+3333333333', 3, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '09:30:00', 'career', 'Career guidance needed', 'pending'),
('Sarah Wilson', 'ST004', 'sarah.wilson@student.edu', '+4444444444', 1, CURDATE(), '11:00:00', 'counseling', 'Stress management help needed', 'approved'),
('Tom Brown', 'ST005', 'tom.brown@student.edu', '+5555555555', 4, DATE_ADD(CURDATE(), INTERVAL 2 DAY), '15:30:00', 'financial', 'Financial aid questions', 'pending'),
('Alice Green', 'ST006', 'alice.green@student.edu', '+6666666666', 5, CURDATE(), '16:00:00', 'health', 'Health consultation needed', 'pending');

-- Show results to verify data was inserted
SELECT 'Database Setup Complete!' as Status;
SELECT 'Counselors created:' as Info, COUNT(*) as Count FROM counselors;
SELECT 'Appointments created:' as Info, COUNT(*) as Count FROM appointments;
SELECT 'Pending appointments:' as Info, COUNT(*) as Count FROM appointments WHERE status = 'pending';

-- Show sample data for verification
SELECT 'Sample Counselors:' as Info;
SELECT id, name, specialization FROM counselors LIMIT 3;

SELECT 'Sample Appointments:' as Info;
SELECT id, student_name, appointment_date, appointment_time, status FROM appointments LIMIT 3;

-- Check for today's appointments specifically
SELECT 'Todays Appointments:' as Info;
SELECT id, student_name, appointment_time, status FROM appointments WHERE appointment_date = CURDATE();
