-- ============================================================================
-- Hospital Management System - 8 Complex SQL Queries
-- Database: hospital_management
-- ============================================================================

USE hospital_management;

-- ============================================================================
-- QUERY 1: Display all appointments with patient names and doctor names using JOIN
-- Purpose: Combines Appointment, Patient, and Doctor tables to show readable
--          appointment schedules instead of raw foreign key IDs.
-- ============================================================================
SELECT
    a.appointment_id,
    p.patient_name,
    p.phone AS patient_phone,
    d.doctor_name,
    d.specialization,
    a.appointment_date,
    a.appointment_time,
    a.reason,
    a.status
FROM Appointment a
INNER JOIN Patient p ON a.patient_id = p.patient_id
INNER JOIN Doctor d ON a.doctor_id = d.doctor_id
ORDER BY a.appointment_date DESC, a.appointment_time ASC;

-- ============================================================================
-- QUERY 2: Display doctors and their department names
-- Purpose: Joins Doctor with Department to list every doctor alongside their
--          assigned hospital department and location.
-- ============================================================================
SELECT
    d.doctor_id,
    d.doctor_name,
    d.specialization,
    d.experience,
    d.consultation_fee,
    dept.dept_name,
    dept.location
FROM Doctor d
INNER JOIN Department dept ON d.dept_id = dept.dept_id
ORDER BY dept.dept_name ASC, d.doctor_name ASC;

-- ============================================================================
-- QUERY 3: Find the total number of appointments handled by each doctor using GROUP BY
-- Purpose: Aggregates appointments per doctor (including doctors with 0
--          appointments via LEFT JOIN) to evaluate doctor workload.
-- ============================================================================
SELECT
    d.doctor_id,
    d.doctor_name,
    dept.dept_name,
    COUNT(a.appointment_id) AS total_appointments,
    SUM(CASE WHEN a.status = 'Completed' THEN 1 ELSE 0 END) AS completed_count,
    SUM(CASE WHEN a.status = 'Scheduled' THEN 1 ELSE 0 END) AS scheduled_count
FROM Doctor d
INNER JOIN Department dept ON d.dept_id = dept.dept_id
LEFT JOIN Appointment a ON d.doctor_id = a.doctor_id
GROUP BY d.doctor_id, d.doctor_name, dept.dept_name
ORDER BY total_appointments DESC, d.doctor_name ASC;

-- ============================================================================
-- QUERY 4: Display doctors whose appointment count is greater than the average
--          appointment count using a subquery
-- Purpose: Uses a nested subquery in HAVING to identify high-demand doctors
--          handling above-average appointment volume.
-- ============================================================================
SELECT
    d.doctor_id,
    d.doctor_name,
    d.specialization,
    COUNT(a.appointment_id) AS appointment_count
FROM Doctor d
LEFT JOIN Appointment a ON d.doctor_id = a.doctor_id
GROUP BY d.doctor_id, d.doctor_name, d.specialization
HAVING COUNT(a.appointment_id) > (
    SELECT AVG(doc_counts.cnt)
    FROM (
        SELECT COUNT(a2.appointment_id) AS cnt
        FROM Doctor d2
        LEFT JOIN Appointment a2 ON d2.doctor_id = a2.doctor_id
        GROUP BY d2.doctor_id
    ) AS doc_counts
)
ORDER BY appointment_count DESC;

-- ============================================================================
-- QUERY 5: Find patients who have booked more than one appointment using GROUP BY and HAVING
-- Purpose: Identifies repeat or frequent patients who have visited the hospital
--          multiple times.
-- ============================================================================
SELECT
    p.patient_id,
    p.patient_name,
    p.phone,
    p.blood_group,
    COUNT(a.appointment_id) AS total_appointments
FROM Patient p
INNER JOIN Appointment a ON p.patient_id = a.patient_id
GROUP BY p.patient_id, p.patient_name, p.phone, p.blood_group
HAVING COUNT(a.appointment_id) > 1
ORDER BY total_appointments DESC, p.patient_name ASC;

-- ============================================================================
-- QUERY 6: Display prescription details along with medicine names using JOIN
-- Purpose: Joins Prescription, Appointment, Patient, Prescription_Item, and
--          Medicine to list every prescribed medicine with dosage and quantity.
-- ============================================================================
SELECT
    pr.prescription_id,
    pr.prescription_date,
    p.patient_name,
    d.doctor_name,
    m.medicine_name,
    pi.dosage,
    pi.frequency,
    pi.duration_days,
    pi.quantity,
    ROUND(m.price * pi.quantity, 2) AS estimated_medicine_cost
FROM Prescription pr
INNER JOIN Appointment a ON pr.appointment_id = a.appointment_id
INNER JOIN Patient p ON a.patient_id = p.patient_id
INNER JOIN Doctor d ON a.doctor_id = d.doctor_id
INNER JOIN Prescription_Item pi ON pr.prescription_id = pi.prescription_id
INNER JOIN Medicine m ON pi.medicine_id = m.medicine_id
ORDER BY pr.prescription_id ASC, m.medicine_name ASC;

-- ============================================================================
-- QUERY 7: Calculate the total payment collected for each appointment using JOIN
--          and aggregate functions
-- Purpose: Summarizes all payments linked to each appointment, separating total
--          paid amount from total billed amount.
-- ============================================================================
SELECT
    a.appointment_id,
    a.appointment_date,
    p.patient_name,
    d.doctor_name,
    COUNT(pay.payment_id) AS payment_transactions,
    COALESCE(SUM(CASE WHEN pay.payment_status = 'Paid' THEN pay.amount ELSE 0 END), 0.00) AS total_collected,
    COALESCE(SUM(pay.amount), 0.00) AS total_billed
FROM Appointment a
INNER JOIN Patient p ON a.patient_id = p.patient_id
INNER JOIN Doctor d ON a.doctor_id = d.doctor_id
LEFT JOIN Payment pay ON a.appointment_id = pay.appointment_id
GROUP BY a.appointment_id, a.appointment_date, p.patient_name, d.doctor_name
ORDER BY total_collected DESC, a.appointment_id ASC;

-- ============================================================================
-- QUERY 8: Find patients who have appointments with doctors from a specified
--          department using JOIN and filtering (e.g. 'Cardiology')
-- Purpose: Filters patient visits by medical department across 4 joined tables
--          (Patient -> Appointment -> Doctor -> Department).
-- ============================================================================
SELECT DISTINCT
    p.patient_id,
    p.patient_name,
    p.age,
    p.gender,
    p.phone,
    dept.dept_name,
    d.doctor_name,
    a.appointment_date,
    a.status
FROM Patient p
INNER JOIN Appointment a ON p.patient_id = a.patient_id
INNER JOIN Doctor d ON a.doctor_id = d.doctor_id
INNER JOIN Department dept ON d.dept_id = dept.dept_id
WHERE dept.dept_name = 'Cardiology'
ORDER BY a.appointment_date DESC, p.patient_name ASC;

-- ============================================================================
-- QUERY 9: Display all patients and their optional 1:1 portal account status
-- Purpose: Uses LEFT JOIN between Patient and Patient_Account to show which
--          patients have registered portal accounts and which exist without one.
-- ============================================================================
SELECT
    p.patient_id,
    p.patient_name,
    p.phone,
    pa.account_id,
    pa.username,
    CASE
        WHEN pa.account_id IS NOT NULL THEN 'Registered'
        ELSE 'No Account'
    END AS portal_status
FROM Patient p
LEFT JOIN Patient_Account pa ON p.patient_id = pa.patient_id
ORDER BY pa.account_id IS NULL ASC, p.patient_id ASC;
