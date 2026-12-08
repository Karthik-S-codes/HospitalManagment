-- ============================================================================
-- Hospital Management System - Realistic Sample Data
-- Database: hospital_management
-- Note: Run schema.sql and triggers.sql BEFORE running this file so that
--       triggers validate and deduct stock on Prescription_Item inserts.
-- ============================================================================

USE hospital_management;

-- ============================================================================
-- 1. Departments (5)
-- ============================================================================
INSERT INTO Department (dept_name, location, description) VALUES
('Cardiology', 'Block A - 2nd Floor', 'Diagnosis and treatment of heart disorders, hypertension, and vascular diseases.'),
('Neurology', 'Block B - 3rd Floor', 'Specialized care for brain, spinal cord, stroke, and peripheral nerve conditions.'),
('Orthopedics', 'Block A - 1st Floor', 'Treatment of bone fractures, joint replacements, sports injuries, and spine care.'),
('Pediatrics', 'Block C - 1st Floor', 'Comprehensive medical care for infants, children, and adolescents.'),
('General Medicine', 'Block A - Ground Floor', 'Primary consultation, preventive care, fever clinics, and chronic disease management.');

-- ============================================================================
-- 2. Doctors (10)
-- ============================================================================
INSERT INTO Doctor (doctor_name, specialization, phone, email, experience, consultation_fee, dept_id) VALUES
('Dr. Rajesh Kulkarni', 'Interventional Cardiologist', '+91-9820112233', 'rajesh.kulkarni@medicarehospital.in', 16, 1200.00, 1),
('Dr. Ananya Deshmukh', 'Clinical Cardiologist', '+91-9820112244', 'ananya.deshmukh@medicarehospital.in', 10, 900.00, 1),
('Dr. Vikramaditya Rao', 'Senior Neurologist', '+91-9845223344', 'vikram.rao@medicarehospital.in', 14, 1100.00, 2),
('Dr. Meera Iyer', 'Pediatric & Adult Neurologist', '+91-9845223355', 'meera.iyer@medicarehospital.in', 9, 950.00, 2),
('Dr. Suresh Nair', 'Joint Replacement Surgeon', '+91-9847334455', 'suresh.nair@medicarehospital.in', 18, 1000.00, 3),
('Dr. Kavita Joshi', 'Sports Medicine & Ortho', '+91-9847334466', 'kavita.joshi@medicarehospital.in', 8, 800.00, 3),
('Dr. Arvind Sharma', 'Senior Pediatrician', '+91-9811445566', 'arvind.sharma@medicarehospital.in', 15, 700.00, 4),
('Dr. Sneha Verma', 'Neonatologist & Pediatrician', '+91-9811445577', 'sneha.verma@medicarehospital.in', 7, 650.00, 4),
('Dr. Deepak Malhotra', 'Internal Medicine Specialist', '+91-9810556677', 'deepak.malhotra@medicarehospital.in', 12, 600.00, 5),
('Dr. Pooja Bansal', 'General Physician', '+91-9810556688', 'pooja.bansal@medicarehospital.in', 6, 500.00, 5);

-- ============================================================================
-- 3. Patients (20)
-- ============================================================================
INSERT INTO Patient (patient_name, age, gender, phone, email, address, blood_group, registration_date) VALUES
('Aarav Mehta', 45, 'Male', '+91-9765001101', 'aarav.mehta@gmail.com', '12 MG Road, Pune, Maharashtra', 'B+', '2026-01-10'),
('Priya Menon', 32, 'Female', '+91-9765001102', 'priya.menon@gmail.com', '44 Indiranagar, Bengaluru, Karnataka', 'O+', '2026-01-14'),
('Rohan Chatterjee', 58, 'Male', '+91-9765001103', 'rohan.chatterjee@gmail.com', '78 Salt Lake, Kolkata, West Bengal', 'A+', '2026-01-18'),
('Sunita Deshpande', 62, 'Female', '+91-9765001104', 'sunita.deshpande@gmail.com', '23 Kothrud, Pune, Maharashtra', 'AB+', '2026-01-22'),
('Karthik Subramanian', 29, 'Male', '+91-9765001105', 'karthik.sub@gmail.com', '19 Adyar, Chennai, Tamil Nadu', 'O-', '2026-01-25'),
('Neha Kapoor', 36, 'Female', '+91-9765001106', 'neha.kapoor@gmail.com', '55 Saket, New Delhi', 'A-', '2026-02-01'),
('Vikas Agarwal', 50, 'Male', '+91-9765001107', 'vikas.agarwal@gmail.com', '8 Civil Lines, Jaipur, Rajasthan', 'B-', '2026-02-03'),
('Anjali Patel', 27, 'Female', '+91-9765001108', 'anjali.patel@gmail.com', '31 Navrangpura, Ahmedabad, Gujarat', 'O+', '2026-02-07'),
('Siddharth Hegde', 41, 'Male', '+91-9765001109', 'siddharth.hegde@gmail.com', '62 Malleshwaram, Bengaluru, Karnataka', 'B+', '2026-02-11'),
('Ritu Sengupta', 34, 'Female', '+91-9765001110', 'ritu.sengupta@gmail.com', '14 Ballygunge, Kolkata, West Bengal', 'A+', '2026-02-14'),
('Manoj Tiwari', 49, 'Male', '+91-9765001111', 'manoj.tiwari@gmail.com', '90 Gomti Nagar, Lucknow, Uttar Pradesh', 'AB-', '2026-02-18'),
('Divya Krishnan', 8, 'Female', '+91-9765001112', 'krishnan.family@gmail.com', '5 Velachery, Chennai, Tamil Nadu', 'O+', '2026-02-20'),
('Harshvardhan Singh', 67, 'Male', '+91-9765001113', 'harsh.singh@gmail.com', '17 Arera Colony, Bhopal, Madhya Pradesh', 'A+', '2026-02-23'),
('Pooja Kulkarni', 39, 'Female', '+91-9765001114', 'pooja.kulkarni@gmail.com', '29 Shivaji Nagar, Nagpur, Maharashtra', 'B+', '2026-02-26'),
('Nikhil Bansal', 24, 'Male', '+91-9765001115', 'nikhil.bansal@gmail.com', '104 Sector 17, Chandigarh', 'O+', '2026-03-01'),
('Shruti Saxena', 31, 'Female', '+91-9765001116', 'shruti.saxena@gmail.com', '36 Koregaon Park, Pune, Maharashtra', 'AB+', '2026-03-04'),
('Gaurav Mishra', 54, 'Male', '+91-9765001117', 'gaurav.mishra@gmail.com', '41 Hazratganj, Lucknow, Uttar Pradesh', 'B+', '2026-03-07'),
('Meenakshi Pillai', 11, 'Female', '+91-9765001118', 'pillai.home@gmail.com', '22 Panampilly Nagar, Kochi, Kerala', 'A+', '2026-03-09'),
('Tarun Khanna', 43, 'Male', '+91-9765001119', 'tarun.khanna@gmail.com', '68 Jubilee Hills, Hyderabad, Telangana', 'O-', '2026-03-11'),
('Lakshmi Narayanan', 60, 'Female', '+91-9765001120', 'lakshmi.n@gmail.com', '15 Mylapore, Chennai, Tamil Nadu', 'B+', '2026-03-14');

-- ============================================================================
-- 4. Appointments (15)
-- Patients 1, 2, 3, 5 have multiple appointments (demonstrates HAVING COUNT > 1).
-- Doctors 1, 3, 9 handle more appointments than average (demonstrates subquery).
-- ============================================================================
INSERT INTO Appointment (patient_id, doctor_id, appointment_date, appointment_time, reason, status) VALUES
(1, 1, '2026-03-15', '09:30:00', 'Chest discomfort and elevated blood pressure', 'Completed'),
(2, 3, '2026-03-15', '10:30:00', 'Frequent migraine headaches and dizziness', 'Completed'),
(3, 1, '2026-03-16', '11:00:00', 'Routine cardiac checkup and ECG review', 'Completed'),
(4, 5, '2026-03-16', '12:00:00', 'Chronic right knee pain while walking', 'Completed'),
(5, 9, '2026-03-17', '09:45:00', 'High fever and persistent cough for 4 days', 'Completed'),
(6, 2, '2026-03-17', '14:00:00', 'Palpitations and shortness of breath', 'Completed'),
(7, 3, '2026-03-18', '15:30:00', 'Tingling numbness in left arm and neck stiffness', 'Completed'),
(1, 9, '2026-03-19', '10:00:00', 'Follow-up for blood sugar and lipid profile', 'Completed'),
(12, 7, '2026-03-19', '11:30:00', 'Seasonal viral fever and throat infection', 'Completed'),
(13, 1, '2026-03-20', '16:00:00', 'Post-angioplasty medication review', 'Completed'),
(2, 9, '2026-03-22', '09:15:00', 'General fatigue and vitamin deficiency screening', 'Scheduled'),
(3, 3, '2026-03-22', '10:45:00', 'Sleep disturbance and mild vertigo', 'Scheduled'),
(5, 6, '2026-03-23', '11:15:00', 'Ankle sprain during badminton practice', 'Scheduled'),
(8, 4, '2026-03-23', '15:00:00', 'Tension headache assessment', 'Cancelled'),
(10, 10, '2026-03-24', '17:00:00', 'Annual preventive health checkup', 'Scheduled');

-- ============================================================================
-- 5. Medical Records (10 - 1:1 with the 10 Completed appointments)
-- ============================================================================
INSERT INTO Medical_Record (appointment_id, diagnosis, symptoms, treatment, notes, record_date) VALUES
(1, 'Stage 1 Essential Hypertension', 'Mild chest tightness, BP 150/95 mmHg, fatigue', 'Low-sodium diet, daily brisk walk, antihypertensive therapy', 'Review BP log after 2 weeks.', '2026-03-15'),
(2, 'Chronic Migraine without Aura', 'Unilateral throbbing headache, photophobia, mild nausea', 'Sumatriptan PRN and prophylactic beta-blocker', 'Maintain headache diary and avoid triggers.', '2026-03-15'),
(3, 'Stable Coronary Artery Disease', 'Mild exertional dyspnea, normal resting ECG', 'Continue antiplatelet and statin therapy', 'Lipid profile advised after 1 month.', '2026-03-16'),
(4, 'Moderate Knee Osteoarthritis', 'Joint stiffness, crepitus, pain on stairs', 'Physiotherapy, topical NSAID gel, calcium supplementation', 'Avoid squatting; review in 3 weeks.', '2026-03-16'),
(5, 'Acute Upper Respiratory Tract Infection', 'Fever 101.4 F, dry cough, nasal congestion', 'Antipyretic, antihistamine, warm saline gargles', 'Hydration and rest for 3 days.', '2026-03-17'),
(6, 'Sinus Tachycardia (Benign)', 'Occasional palpitations, normal echocardiogram', 'Stress reduction, limit caffeine, mild beta-blocker', 'Thyroid profile normal.', '2026-03-17'),
(7, 'Cervical Radiculopathy (C5-C6)', 'Radiating neck pain, mild paresthesia in left forearm', 'Neck collar support, neuropathic pain medication, physiotherapy', 'Cervical spine MRI if symptoms persist.', '2026-03-18'),
(8, 'Prediabetes & Mild Dyslipidemia', 'Fasting glucose 114 mg/dL, elevated LDL cholesterol', 'Dietary modification, regular exercise, low-dose statin', 'Repeat HbA1c in 3 months.', '2026-03-19'),
(9, 'Acute Viral Pharyngitis', 'Fever 100.8 F, sore throat, reduced appetite', 'Paracetamol syrup, warm fluids, throat lozenges', 'Monitor temperature; no antibiotics needed.', '2026-03-19'),
(10, 'Post-PCI Follow-up (Stable)', 'Asymptomatic, normal vitals, good exercise tolerance', 'Continue dual antiplatelet therapy and high-intensity statin', 'Next cardiology follow-up in 6 weeks.', '2026-03-20');

-- ============================================================================
-- 6. Prescriptions (10 - linked to Completed appointments)
-- ============================================================================
INSERT INTO Prescription (appointment_id, prescription_date, instructions) VALUES
(1, '2026-03-15', 'Take blood pressure medication every morning after breakfast.'),
(2, '2026-03-15', 'Take migraine relief tablet at onset of headache; take preventive tablet at night.'),
(3, '2026-03-16', 'Take aspirin after lunch and statin after dinner.'),
(4, '2026-03-16', 'Take pain reliever after meals only if required; continue calcium daily.'),
(5, '2026-03-17', 'Take fever medication every 8 hours if temperature exceeds 100 F.'),
(6, '2026-03-17', 'Take morning dose regularly; avoid excessive tea or coffee.'),
(7, '2026-03-18', 'Take nerve support tablet at bedtime; apply topical analgesic twice daily.'),
(8, '2026-03-19', 'Take lipid-lowering tablet at night and vitamin supplement after breakfast.'),
(9, '2026-03-19', 'Administer weight-appropriate dose after food with plenty of fluids.'),
(10, '2026-03-20', 'Do not skip antiplatelet doses; report any unusual bruising immediately.');

-- ============================================================================
-- 7. Medicines (15 - includes items that will remain low-stock after trigger deduction)
-- ============================================================================
INSERT INTO Medicine (medicine_name, manufacturer, price, stock_quantity, expiry_date) VALUES
('Amlodipine 5mg', 'Cipla Ltd', 45.00, 180, '2027-08-31'),
('Telmisartan 40mg', 'Sun Pharma', 85.00, 140, '2027-11-30'),
('Sumatriptan 50mg', 'Dr. Reddy''s Labs', 120.00, 32, '2027-05-31'),
('Propranolol 40mg', 'Abbott India', 55.00, 110, '2027-09-30'),
('Atorvastatin 20mg', 'Cipla Ltd', 95.00, 200, '2028-01-31'),
('Aspirin 75mg', 'USV Pvt Ltd', 25.00, 250, '2027-12-31'),
('Aceclofenac 100mg', 'Ipca Labs', 65.00, 95, '2027-06-30'),
('Calcium + Vitamin D3', 'Torrent Pharma', 140.00, 120, '2027-10-31'),
('Paracetamol 650mg', 'GSK India', 30.00, 300, '2028-03-31'),
('Cetirizine 10mg', 'Dr. Reddy''s Labs', 28.00, 150, '2027-07-31'),
('Pregabalin 75mg', 'Alkem Labs', 165.00, 24, '2027-04-30'),
('Methylcobalamin 1500mcg', 'Mankind Pharma', 135.00, 90, '2027-09-15'),
('Clopidogrel 75mg', 'Sun Pharma', 110.00, 42, '2027-08-15'),
('Pantoprazole 40mg', 'Alkem Labs', 75.00, 18, '2027-03-31'),
('Azithromycin 500mg', 'Cipla Ltd', 115.00, 14, '2026-12-31');

-- ============================================================================
-- 8. Prescription Items (Triggers check stock before insert & deduct stock after insert)
-- ============================================================================
INSERT INTO Prescription_Item (prescription_id, medicine_id, dosage, frequency, duration_days, quantity) VALUES
(1, 1, '5 mg', 'Once daily', 30, 30),
(1, 2, '40 mg', 'Once daily', 30, 30),
(2, 3, '50 mg', 'As needed', 10, 10),
(2, 4, '40 mg', 'Once at night', 20, 20),
(3, 6, '75 mg', 'Once daily', 30, 30),
(3, 5, '20 mg', 'Once at night', 30, 30),
(4, 7, '100 mg', 'Twice daily', 7, 14),
(4, 8, '500 mg', 'Once daily', 30, 30),
(5, 9, '650 mg', 'Three times daily', 5, 15),
(5, 10, '10 mg', 'Once at night', 5, 5),
(6, 4, '40 mg', 'Once daily', 15, 15),
(7, 11, '75 mg', 'Once at night', 15, 15),
(7, 12, '1500 mcg', 'Once daily', 15, 15),
(8, 5, '20 mg', 'Once at night', 30, 30),
(8, 12, '1500 mcg', 'Once daily', 30, 30),
(9, 9, '250 mg', 'Three times daily', 4, 12),
(10, 6, '75 mg', 'Once daily', 30, 30),
(10, 13, '75 mg', 'Once daily', 30, 30),
(10, 14, '40 mg', 'Before breakfast', 10, 10);

-- ============================================================================
-- 9. Payments (15 - covering Paid, Pending, Failed; Cash, UPI, Card)
-- ============================================================================
INSERT INTO Payment (appointment_id, amount, payment_method, payment_status, payment_date) VALUES
(1, 1200.00, 'UPI', 'Paid', '2026-03-15'),
(1, 350.00, 'UPI', 'Paid', '2026-03-15'),
(2, 1100.00, 'Card', 'Paid', '2026-03-15'),
(3, 1200.00, 'Cash', 'Paid', '2026-03-16'),
(4, 1000.00, 'UPI', 'Paid', '2026-03-16'),
(5, 600.00, 'Cash', 'Paid', '2026-03-17'),
(6, 900.00, 'Card', 'Paid', '2026-03-17'),
(7, 1100.00, 'UPI', 'Paid', '2026-03-18'),
(8, 600.00, 'UPI', 'Paid', '2026-03-19'),
(9, 700.00, 'Cash', 'Paid', '2026-03-19'),
(10, 1200.00, 'Card', 'Paid', '2026-03-20'),
(11, 600.00, 'UPI', 'Pending', '2026-03-22'),
(12, 1100.00, 'Card', 'Pending', '2026-03-22'),
(13, 800.00, 'UPI', 'Pending', '2026-03-23'),
(14, 950.00, 'Card', 'Failed', '2026-03-23');

-- ============================================================================
-- 10. Patient_Account (5 optional 1:1 accounts; demo password: Patient@123)
-- ============================================================================
INSERT INTO Patient_Account (patient_id, username, password_hash) VALUES
(1, 'aarav.mehta', '$2b$10$5AUcGue3aI3ilf7PAui/yewIi6S7BeVQElFhLJDeU.Is9ClRhEKiO'),
(2, 'priya.menon', '$2b$10$5AUcGue3aI3ilf7PAui/yewIi6S7BeVQElFhLJDeU.Is9ClRhEKiO'),
(3, 'rohan.chatterjee', '$2b$10$5AUcGue3aI3ilf7PAui/yewIi6S7BeVQElFhLJDeU.Is9ClRhEKiO'),
(4, 'sunita.deshpande', '$2b$10$5AUcGue3aI3ilf7PAui/yewIi6S7BeVQElFhLJDeU.Is9ClRhEKiO'),
(5, 'karthik.sub', '$2b$10$5AUcGue3aI3ilf7PAui/yewIi6S7BeVQElFhLJDeU.Is9ClRhEKiO');
