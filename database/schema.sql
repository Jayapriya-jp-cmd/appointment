CREATE DATABASE IF NOT EXISTS student_appointments_db;
USE student_appointments_db;

-- Counselors table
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

-- Students table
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
);

-- Appointments table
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
);

-- Insert sample counselors
INSERT INTO counselors (name, email, password_hash, specialization, department) VALUES
('Dr. Sarah Johnson', 'sarah.johnson@university.edu', '$2b$10$dummy_hash_1', 'Mental Health Counseling', 'Psychology'),
('Dr. Michael Chen', 'michael.chen@university.edu', '$2b$10$dummy_hash_2', 'Academic Advising', 'Student Services'),
('Dr. Emily Rodriguez', 'emily.rodriguez@university.edu', '$2b$10$dummy_hash_3', 'Career Counseling', 'Career Services'),
('Dr. David Kim', 'david.kim@university.edu', '$2b$10$dummy_hash_4', 'Financial Aid', 'Financial Services'),
('Dr. Lisa Wang', 'lisa.wang@university.edu', '$2b$10$dummy_hash_5', 'Health Services', 'Health Center');
