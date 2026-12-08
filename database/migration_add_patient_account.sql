-- ============================================================================
-- Migration: Add Patient_Account Table (Second 1:1 Relationship)
-- Database: hospital_management
-- Safe non-destructive migration for existing 9-table database.
-- ============================================================================

USE hospital_management;

CREATE TABLE IF NOT EXISTS Patient_Account (
    account_id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL UNIQUE,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    CONSTRAINT fk_account_patient FOREIGN KEY (patient_id)
        REFERENCES Patient(patient_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB;

-- Seed 5 optional patient portal accounts (demo password: Patient@123)
-- Patients 6..20 intentionally have no account to demonstrate optional 1:1
INSERT IGNORE INTO Patient_Account (patient_id, username, password_hash) VALUES
(1, 'aarav.mehta', '$2b$10$5AUcGue3aI3ilf7PAui/yewIi6S7BeVQElFhLJDeU.Is9ClRhEKiO'),
(2, 'priya.menon', '$2b$10$5AUcGue3aI3ilf7PAui/yewIi6S7BeVQElFhLJDeU.Is9ClRhEKiO'),
(3, 'rohan.chatterjee', '$2b$10$5AUcGue3aI3ilf7PAui/yewIi6S7BeVQElFhLJDeU.Is9ClRhEKiO'),
(4, 'sunita.deshpande', '$2b$10$5AUcGue3aI3ilf7PAui/yewIi6S7BeVQElFhLJDeU.Is9ClRhEKiO'),
(5, 'karthik.sub', '$2b$10$5AUcGue3aI3ilf7PAui/yewIi6S7BeVQElFhLJDeU.Is9ClRhEKiO');
