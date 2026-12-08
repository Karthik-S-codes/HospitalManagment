-- ============================================================================
-- Hospital Management System - Stored Procedures
-- Database: hospital_management
-- ============================================================================

USE hospital_management;

DROP PROCEDURE IF EXISTS GetPatientDetails;
DROP PROCEDURE IF EXISTS GetDoctorAppointments;

DELIMITER //

-- ============================================================================
-- Procedure 1: GetPatientDetails
-- Purpose: Accepts patient_id as input and returns that patient's details.
-- ============================================================================
CREATE PROCEDURE GetPatientDetails(IN p_id INT)
BEGIN
    SELECT *
    FROM Patient
    WHERE patient_id = p_id;
END //

-- ============================================================================
-- Procedure 2: GetDoctorAppointments
-- Purpose: Accepts doctor_id as input and returns appointments handled by
--          that doctor with patient name, appointment date, and status.
-- ============================================================================
CREATE PROCEDURE GetDoctorAppointments(IN d_id INT)
BEGIN
    SELECT
        a.appointment_id,
        p.patient_name,
        a.appointment_date,
        a.appointment_time,
        a.reason,
        a.status
    FROM Appointment a
    INNER JOIN Patient p ON a.patient_id = p.patient_id
    WHERE a.doctor_id = d_id
    ORDER BY a.appointment_date DESC;
END //

DELIMITER ;
