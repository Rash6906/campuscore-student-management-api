-- CAMPUSCORE database schema
-- Run this whole file in MySQL Workbench (lightning-bolt button).

CREATE DATABASE IF NOT EXISTS campuscore_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE campuscore_db;

CREATE TABLE IF NOT EXISTS students (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  roll_number   VARCHAR(30)  NOT NULL UNIQUE,
  full_name     VARCHAR(120) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  phone         VARCHAR(20),
  department    VARCHAR(120) NOT NULL,
  course        VARCHAR(120) NOT NULL,
  academic_year VARCHAR(30)  NOT NULL,
  address       TEXT,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_students_department (department),
  INDEX idx_students_academic_year (academic_year),
  INDEX idx_students_full_name (full_name),
  INDEX idx_students_created_at (created_at)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------
-- SAMPLE TEST DATA (optional).
-- These rows are fake and only exist so the dashboard is not empty.
-- To start with an empty system, delete this section or run:
--   DELETE FROM students;
-- ---------------------------------------------------------------
INSERT IGNORE INTO students
  (roll_number, full_name, email, phone, department, course, academic_year, address, created_at)
VALUES
  ('CS2024001', 'Aarav Sharma',   'aarav.sharma@example.com',   '9876543210', 'Computer Science',            'B.Tech Computer Science',     'First Year',  '12 Lake View Road, Chennai',       DATE_SUB(NOW(), INTERVAL 150 DAY)),
  ('CS2023014', 'Meera Iyer',     'meera.iyer@example.com',     '9876501234', 'Computer Science',            'B.Tech Computer Science',     'Second Year', '48 Gandhi Street, Madurai',        DATE_SUB(NOW(), INTERVAL 120 DAY)),
  ('IT2022007', 'Rohan Das',      'rohan.das@example.com',      '9812345670', 'Information Technology',      'B.Tech Information Technology','Third Year', '7 Park Avenue, Kolkata',           DATE_SUB(NOW(), INTERVAL 95 DAY)),
  ('EC2021003', 'Priya Nair',     'priya.nair@example.com',     '9845012345', 'Electronics & Communication', 'B.E. Electronics',            'Fourth Year', '23 Beach Road, Kochi',             DATE_SUB(NOW(), INTERVAL 70 DAY)),
  ('ME2023021', 'Karthik Raman',  'karthik.raman@example.com',  '9791122334', 'Mechanical Engineering',      'B.E. Mechanical',             'Second Year', '5 Temple Street, Coimbatore',      DATE_SUB(NOW(), INTERVAL 55 DAY)),
  ('CE2024009', 'Sana Khan',      'sana.khan@example.com',      '9900112233', 'Civil Engineering',           'B.E. Civil',                  'First Year',  '90 MG Road, Bengaluru',            DATE_SUB(NOW(), INTERVAL 40 DAY)),
  ('BA2022015', 'Vikram Patel',   'vikram.patel@example.com',   '9988776655', 'Business Administration',     'BBA',                         'Third Year',  '16 Ring Road, Ahmedabad',          DATE_SUB(NOW(), INTERVAL 28 DAY)),
  ('CS2024030', 'Ananya Reddy',   'ananya.reddy@example.com',   '9701234567', 'Computer Science',            'B.Sc Computer Science',       'First Year',  '31 Hill Colony, Hyderabad',        DATE_SUB(NOW(), INTERVAL 14 DAY)),
  ('EE2023011', 'Imran Ali',      'imran.ali@example.com',      '9632145870', 'Electrical Engineering',      'B.E. Electrical',             'Second Year', '8 Station Road, Salem',            DATE_SUB(NOW(), INTERVAL 8 DAY)),
  ('IT2024018', 'Lakshmi Menon',  'lakshmi.menon@example.com',  '9447001122', 'Information Technology',      'B.Tech Information Technology','First Year',  '2 Canal Street, Thrissur',         DATE_SUB(NOW(), INTERVAL 3 DAY));
