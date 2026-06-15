-- ==========================================
-- ACADEMICS ERP - CORE DATABASE SCHEMA
-- Target DB: MySQL / MariaDB
-- ==========================================

CREATE DATABASE IF NOT EXISTS academic_erp;
USE academic_erp;

-- 1. ROLES TABLE
-- Stores security roles for RBAC (Role-Based Access Control)
CREATE TABLE IF NOT EXISTS roles (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  role_name VARCHAR(50) NOT NULL UNIQUE,
  description VARCHAR(255) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Seed default roles
INSERT INTO roles (role_name, description) VALUES
('admin', 'System Administrator with full access'),
('coe', 'Controller of Examinations'),
('faculty', 'Academic Faculty / Teachers'),
('student', 'Enrolled Students')
ON DUPLICATE KEY UPDATE description=VALUES(description);


-- 2. MENUS TABLE
-- Stores navigation menu items in the system
CREATE TABLE IF NOT EXISTS menus (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  menu_key VARCHAR(50) NOT NULL UNIQUE,
  label VARCHAR(100) NOT NULL,
  icon VARCHAR(50) NULL, -- Icon name (e.g. from Lucide React)
  route_path VARCHAR(100) NULL,
  parent_id INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (parent_id) REFERENCES menus(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Seed default menu options
INSERT INTO menus (menu_key, label, icon, route_path) VALUES
('dashboard', 'Dashboard', 'LayoutDashboard', '/dashboard'),
('masters', 'Masters', 'Database', '/masters'),
('regulations', 'Regulations', 'FileText', '/regulations'),
('curriculum', 'Curriculum', 'BookOpen', '/curriculum'),
('academics', 'Academics', 'GraduationCap', '/academics'),
('academicCalendar', 'Academic Calendar', 'Calendar', '/academic-calendar'),
('dailyCalendar', 'Daily Calendar', 'Clock', '/daily-calendar')
ON DUPLICATE KEY UPDATE label=VALUES(label), icon=VALUES(icon), route_path=VALUES(route_path);


-- 3. ROLE_MENUS TABLE
-- Maps Roles to Menu permissions (RBAC)
CREATE TABLE IF NOT EXISTS role_menus (
  role_id INT NOT NULL,
  menu_id INT NOT NULL,
  PRIMARY KEY (role_id, menu_id),
  CONSTRAINT fk_role_menus_role FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
  CONSTRAINT fk_role_menus_menu FOREIGN KEY (menu_id) REFERENCES menus(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Assign default menu permissions
-- Admin gets all menus
INSERT INTO role_menus (role_id, menu_id)
SELECT (SELECT id FROM roles WHERE role_name='admin'), id FROM menus
ON DUPLICATE KEY UPDATE role_id=role_id;

-- COE gets most menus (except Masters)
INSERT INTO role_menus (role_id, menu_id)
SELECT (SELECT id FROM roles WHERE role_name='coe'), id FROM menus WHERE menu_key != 'masters'
ON DUPLICATE KEY UPDATE role_id=role_id;

-- Faculty gets Dashboard, Academics, and Daily Calendar
INSERT INTO role_menus (role_id, menu_id)
SELECT (SELECT id FROM roles WHERE role_name='faculty'), id FROM menus WHERE menu_key IN ('dashboard', 'academics', 'dailyCalendar')
ON DUPLICATE KEY UPDATE role_id=role_id;

-- Student gets Dashboard and Daily Calendar
INSERT INTO role_menus (role_id, menu_id)
SELECT (SELECT id FROM roles WHERE role_name='student'), id FROM menus WHERE menu_key IN ('dashboard', 'dailyCalendar')
ON DUPLICATE KEY UPDATE role_id=role_id;


-- 4. MASTER_DEPARTMENTS TABLE
-- Stores details of academic departments
CREATE TABLE IF NOT EXISTS master_departments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  dept_name VARCHAR(150) NOT NULL UNIQUE,
  dept_code VARCHAR(10) NOT NULL UNIQUE,
  status ENUM('0', '1') DEFAULT '1', -- '0' = Inactive, '1' = Active
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Seed default departments
INSERT INTO master_departments (dept_name, dept_code, status) VALUES
('Computer Science and Engineering', 'CSE', '1'),
('Information Technology', 'IT', '1'),
('Electronics and Communication Engineering', 'ECE', '1'),
('Electrical and Electronics Engineering', 'EEE', '1'),
('Mechanical Engineering', 'MECH', '1'),
('Civil Engineering', 'CIVIL', '1')
ON DUPLICATE KEY UPDATE status=VALUES(status);


-- 5. USERS TABLE
-- Stores user accounts linked to departments and roles
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL, -- Stored as Hashed Password (e.g. bcrypt)
  role_id INT NOT NULL,
  dept_id INT NULL, -- NULL indicates institution-wide user (e.g. Admin, COE)
  status ENUM('active', 'inactive') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE RESTRICT,
  FOREIGN KEY (dept_id) REFERENCES master_departments(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Alternate / backward compatible master_user table structure (if needed in your system)
CREATE TABLE IF NOT EXISTS master_user (
  id VARCHAR(50) NOT NULL PRIMARY KEY, -- E.g. 'ADM001', 'FAC102'
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  dept INT NULL, -- References master_departments.id
  status ENUM('0', '1') DEFAULT '1',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (dept) REFERENCES master_departments(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


-- 6. ACADEMIC_COURSES TABLE
-- Stores courses mapped to regulations and categories
CREATE TABLE IF NOT EXISTS academic_course (
  id INT AUTO_INCREMENT PRIMARY KEY,
  course_name VARCHAR(150) NOT NULL,
  credits DECIMAL(3,1) NOT NULL DEFAULT 3.0,
  course_type ENUM('Theory', 'Practical', 'Theory with lab', 'Project') NOT NULL,
  category ENUM('BS', 'ES', 'HSS', 'PC', 'PE', 'OE', 'EEC') NOT NULL, -- Core, Electives, etc.
  professional_elective_vertical VARCHAR(100) NULL, -- Applicable if category is PE
  status ENUM('0', '1') DEFAULT '1', -- '0' = Inactive, '1' = Active
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Helper mapping table for Course Codes (by Dept and Semester)
CREATE TABLE IF NOT EXISTS academic_course_code (
  id INT AUTO_INCREMENT PRIMARY KEY,
  course_id INT NOT NULL,
  course_code VARCHAR(15) NOT NULL UNIQUE,
  dept INT NOT NULL, -- References master_departments.id
  sem ENUM('S1','S2','S3','S4','S5','S6','S7','S8') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (course_id) REFERENCES academic_course(id) ON DELETE CASCADE,
  FOREIGN KEY (dept) REFERENCES master_departments(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
