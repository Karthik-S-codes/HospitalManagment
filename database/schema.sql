-- ============================================================================
-- Hospital Management System - Database Schema (MySQL 8.0)
-- Project: 5th Semester DBMS Micro Project (ABL-2, 2026-27)
-- Database: hospital_management
-- ============================================================================

DROP DATABASE IF EXISTS hospital_management;
CREATE DATABASE hospital_management
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE hospital_management;

-- ============================================================================
-- TABLE 1: Department
-- ============================================================================
CREATE TABLE Department (
    dept_id INT AUTO_INCREMENT PRIMARY KEY,
    dept_name VARCHAR(100) NOT NULL UNIQUE,
    location VARCHAR(150) NOT NULL,
    description TEXT
) ENGINE=InnoDB;

-- ============================================================================
-- TABLE 2: Doctor (Department 1:N Doctor)
-- ============================================================================
CREATE TABLE Doctor (
    doctor_id INT AUTO_INCREMENT PRIMARY KEY,
    doctor_name VARCHAR(120) NOT NULL,
    specialization VARCHAR(120) NOT NULL,
    phone VARCHAR(20) NOT NULL UNIQUE,
    email VARCHAR(120) NOT NULL UNIQUE,
    experience INT NOT NULL DEFAULT 0,
    consultation_fee DECIMAL(10, 2) NOT NULL,
    dept_id INT NOT NULL,
    CONSTRAINT chk_doctor_experience CHECK (experience >= 0),
    CONSTRAINT chk_doctor_fee CHECK (consultation_fee >= 0),
    CONSTRAINT fk_doctor_dept FOREIGN KEY (dept_id)
        REFERENCES Department(dept_id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE INDEX idx_doctor_dept ON Doctor(dept_id);
CREATE INDEX idx_doctor_name ON Doctor(doctor_name);
CREATE INDEX idx_doctor_specialization ON Doctor(specialization);

-- ============================================================================
-- TABLE 3: Patient
-- ============================================================================
CREATE TABLE Patient (
    patient_id INT AUTO_INCREMENT PRIMARY KEY,
    patient_name VARCHAR(120) NOT NULL,
    age INT NOT NULL,
    gender ENUM('Male', 'Female', 'Other') NOT NULL,
    phone VARCHAR(20) NOT NULL UNIQUE,
    email VARCHAR(120) UNIQUE,
    address VARCHAR(255) NOT NULL,
    blood_group ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-') NOT NULL,
    registration_date DATE NOT NULL DEFAULT (CURRENT_DATE),
    CONSTRAINT chk_patient_age CHECK (age >= 0 AND age <= 150)
) ENGINE=InnoDB;

CREATE INDEX idx_patient_name ON Patient(patient_name);
CREATE INDEX idx_patient_phone ON Patient(phone);
CREATE INDEX idx_patient_blood_group ON Patient(blood_group);

-- ============================================================================
-- TABLE 4: Patient_Account (Patient 1:1 Patient_Account - Optional)
-- Enforces 1:1 cardinality using UNIQUE constraint on patient_id
-- ============================================================================
CREATE TABLE Patient_Account (
    account_id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL UNIQUE,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    CONSTRAINT fk_account_patient FOREIGN KEY (patient_id)
        REFERENCES Patient(patient_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE INDEX idx_account_username ON Patient_Account(username);

-- ============================================================================
-- TABLE 5: Appointment (Patient 1:N Appointment, Doctor 1:N Appointment)
-- ============================================================================
CREATE TABLE Appointment (
    appointment_id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    doctor_id INT NOT NULL,
    appointment_date DATE NOT NULL,
    appointment_time TIME NOT NULL,
    reason VARCHAR(255) NOT NULL,
    status ENUM('Scheduled', 'Completed', 'Cancelled') NOT NULL DEFAULT 'Scheduled',
    CONSTRAINT fk_appointment_patient FOREIGN KEY (patient_id)
        REFERENCES Patient(patient_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    CONSTRAINT fk_appointment_doctor FOREIGN KEY (doctor_id)
        REFERENCES Doctor(doctor_id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE INDEX idx_appointment_patient ON Appointment(patient_id);
CREATE INDEX idx_appointment_doctor ON Appointment(doctor_id);
CREATE INDEX idx_appointment_date_status ON Appointment(appointment_date, status);

-- ============================================================================
-- TABLE 6: Medical_Record (Appointment 1:1 Medical_Record)
-- Enforces 1:1 cardinality using UNIQUE constraint on appointment_id
-- ============================================================================
CREATE TABLE Medical_Record (
    record_id INT AUTO_INCREMENT PRIMARY KEY,
    appointment_id INT NOT NULL UNIQUE,
    diagnosis VARCHAR(255) NOT NULL,
    symptoms TEXT NOT NULL,
    treatment TEXT NOT NULL,
    notes TEXT,
    record_date DATE NOT NULL DEFAULT (CURRENT_DATE),
    CONSTRAINT fk_record_appointment FOREIGN KEY (appointment_id)
        REFERENCES Appointment(appointment_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE INDEX idx_record_date ON Medical_Record(record_date);

-- ============================================================================
-- TABLE 7: Prescription (Appointment 1:N Prescription)
-- ============================================================================
CREATE TABLE Prescription (
    prescription_id INT AUTO_INCREMENT PRIMARY KEY,
    appointment_id INT NOT NULL,
    prescription_date DATE NOT NULL DEFAULT (CURRENT_DATE),
    instructions TEXT,
    CONSTRAINT fk_prescription_appointment FOREIGN KEY (appointment_id)
        REFERENCES Appointment(appointment_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE INDEX idx_prescription_appointment ON Prescription(appointment_id);
CREATE INDEX idx_prescription_date ON Prescription(prescription_date);

-- ============================================================================
-- TABLE 8: Medicine
-- ============================================================================
CREATE TABLE Medicine (
    medicine_id INT AUTO_INCREMENT PRIMARY KEY,
    medicine_name VARCHAR(120) NOT NULL UNIQUE,
    manufacturer VARCHAR(120) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    stock_quantity INT NOT NULL DEFAULT 0,
    expiry_date DATE NOT NULL,
    CONSTRAINT chk_medicine_price CHECK (price >= 0),
    CONSTRAINT chk_medicine_stock CHECK (stock_quantity >= 0)
) ENGINE=InnoDB;

CREATE INDEX idx_medicine_name ON Medicine(medicine_name);
CREATE INDEX idx_medicine_stock ON Medicine(stock_quantity);
CREATE INDEX idx_medicine_expiry ON Medicine(expiry_date);

-- ============================================================================
-- TABLE 9: Prescription_Item (Prescription M:N Medicine)
-- Composite Primary Key: (prescription_id, medicine_id)
-- ============================================================================
CREATE TABLE Prescription_Item (
    prescription_id INT NOT NULL,
    medicine_id INT NOT NULL,
    dosage VARCHAR(50) NOT NULL,
    frequency VARCHAR(50) NOT NULL,
    duration_days INT NOT NULL,
    quantity INT NOT NULL,
    PRIMARY KEY (prescription_id, medicine_id),
    CONSTRAINT chk_item_duration CHECK (duration_days > 0),
    CONSTRAINT chk_item_quantity CHECK (quantity > 0),
    CONSTRAINT fk_item_prescription FOREIGN KEY (prescription_id)
        REFERENCES Prescription(prescription_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    CONSTRAINT fk_item_medicine FOREIGN KEY (medicine_id)
        REFERENCES Medicine(medicine_id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ============================================================================
-- TABLE 10: Payment (Appointment 1:N Payment)
-- ============================================================================
CREATE TABLE Payment (
    payment_id INT AUTO_INCREMENT PRIMARY KEY,
    appointment_id INT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    payment_method ENUM('Cash', 'UPI', 'Card') NOT NULL,
    payment_status ENUM('Pending', 'Paid', 'Failed') NOT NULL DEFAULT 'Pending',
    payment_date DATE NOT NULL DEFAULT (CURRENT_DATE),
    CONSTRAINT chk_payment_amount CHECK (amount > 0),
    CONSTRAINT fk_payment_appointment FOREIGN KEY (appointment_id)
        REFERENCES Appointment(appointment_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE INDEX idx_payment_appointment ON Payment(appointment_id);
CREATE INDEX idx_payment_status ON Payment(payment_status);
CREATE INDEX idx_payment_date ON Payment(payment_date);
