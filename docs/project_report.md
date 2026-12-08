# Hospital Management System — Complete DBMS Micro Project Report

---

## 1. Title Page

- **Project Title:** Hospital Management System (MediCare HMS)
- **Course:** Database Management Systems (DBMS) — ABL-2 Micro Project
- **Academic Year:** 2026–27 (5th Semester Engineering)
- **Database Engine:** MySQL 8.0 (InnoDB)
- **Technology Stack:** React.js (Vite, Tailwind CSS, Recharts) • Node.js + Express.js • MySQL 8.0

---

## 2. Abstract

The Hospital Management System (MediCare HMS) is a full-stack database-driven web application engineered to manage hospital departments, doctors, patients, patient portal accounts, appointments, medical records, prescriptions, medicine inventory, and billing payments using a normalized **MySQL 8.0** relational database. The schema comprises ten interrelated tables implementing two `1:1`, five `1:N`, and one `M:N` cardinalities, `CHECK` and `UNIQUE` constraints, secondary indexes, ACID transactions, two automated inventory triggers, two stored procedures, and nine analytical SQL queries demonstrated live inside an integrated SQL Lab.

---

## 3. Introduction

Modern healthcare facilities handle high volumes of interconnected operational data—from patient registration and doctor scheduling to clinical diagnoses, pharmacy dispensing, and billing. A properly structured Relational Database Management System (RDBMS) eliminates data duplication, enforces clinical and financial integrity, and provides real-time operational visibility.

---

## 4. Problem Statement

Paper registers and disconnected spreadsheets cause duplicate patient profiles, scheduling conflicts, untracked medicine stock depletion, and slow reporting. There is a need for an integrated, normalized MySQL-backed web application that enforces data integrity at the database level while giving hospital staff an intuitive management interface.

---

## 5. Objectives

1. Design a 10-table relational schema normalized up to **2NF** in MySQL 8.0.
2. Implement two `1:1`, five `1:N`, and one `M:N` relationships using primary, foreign, unique, and composite keys.
3. Enforce business rules automatically at the database layer via **CHECK constraints** and **MySQL Triggers**.
4. Encapsulate reusable database queries in **Stored Procedures** invoked from Node.js via `CALL`.
5. Execute **8 complex SQL queries** (joins, subqueries, `GROUP BY`, `HAVING`, aggregates) and display live results in a web-based **SQL Lab**.
6. Build a responsive React + Express + MySQL full-stack application with full CRUD operations and ACID transactions.

---

## 6. Existing System vs. Proposed System

| Aspect | Existing Manual / Basic System | Proposed MediCare HMS |
|---|---|---|
| Storage | Paper files or unlinked spreadsheets | Centralized MySQL 8.0 (`hospital_management`) |
| Data Integrity | Prone to duplicates & invalid inputs | `PRIMARY KEY`, `FOREIGN KEY`, `UNIQUE`, `CHECK`, `ENUM` |
| Pharmacy Stock | Manually updated; risk of overselling | Automated `BEFORE`/`AFTER INSERT` MySQL triggers |
| Transactions | Partial saves on failure | ACID transactions with `COMMIT` / `ROLLBACK` |
| Reporting | Manual tallying | Real-time dashboard KPIs, Recharts & SQL Lab |

---

## 7. Technology Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router, Axios, Lucide React, Recharts
- **Backend:** Node.js, Express.js, `mysql2/promise`, `dotenv`, `cors`
- **Database:** MySQL 8.0 (InnoDB engine)

---

## 8. System Architecture

```text
┌─────────────────────────┐      HTTP / JSON       ┌──────────────────────────┐      mysql2 Pool       ┌──────────────────────────┐
│   React + Vite Client   │ ─────────────────────► │   Express.js REST API    │ ─────────────────────► │   MySQL 8.0 Database     │
│ (Dashboard + Portal UI) │ ◄───────────────────── │ (Routes / Controllers /  │ ◄───────────────────── │  (hospital_management)   │
│  Tailwind + Recharts    │                        │  Services / Middleware)  │   Rows / Triggers /    │ 10 Tables, 2 Triggers,   │
└─────────────────────────┘                        └──────────────────────────┘   Stored Procedures      │  2 Stored Procedures     │
                                                                                                          └──────────────────────────┘
```

---

## 9. Entity-Relationship (ER) Diagram

![Hospital Management System ER Diagram](./er-diagram.png)

Also available as Mermaid source in [er_diagram.md](../database/er_diagram.md).

---

## 10. Relational Schema Diagram

See [er_diagram.md](../database/er_diagram.md#2-relational-schema-diagram-foreign-key-mapping).

---

## 11. Description of All Ten Tables

See [database_schema.md](./database_schema.md) for full column-by-column definitions of:
1. `Department`
2. `Doctor`
3. `Patient`
4. `Patient_Account` — optional `1:1` portal credentials (`patient_id UNIQUE NOT NULL`, `username UNIQUE NOT NULL`, bcrypt `password_hash`)
5. `Appointment`
6. `Medical_Record` — optional `1:1` clinical examination (`appointment_id UNIQUE NOT NULL`)
7. `Prescription`
8. `Medicine`
9. `Prescription_Item`
10. `Payment`

### Why `Patient` ↔ `Patient_Account` Is a 1:1 Relationship
`Patient_Account` references `Patient(patient_id)` with a `UNIQUE NOT NULL` constraint, ensuring each patient can hold at most one login account and each account maps to exactly one patient. Because the foreign key lives in `Patient_Account`, a patient record can exist independently without creating an account (optional 1:1).

---

## 12. Primary Keys and Foreign Keys

- **Primary Keys:** `dept_id`, `doctor_id`, `patient_id`, `account_id`, `appointment_id`, `record_id`, `prescription_id`, `medicine_id`, `payment_id`, and composite PK `(prescription_id, medicine_id)` on `Prescription_Item`.
- **Foreign Keys:**
  - `Doctor.dept_id → Department.dept_id`
  - `Patient_Account.patient_id → Patient.patient_id` (`UNIQUE`)
  - `Appointment.patient_id → Patient.patient_id`
  - `Appointment.doctor_id → Doctor.doctor_id`
  - `Medical_Record.appointment_id → Appointment.appointment_id` (`UNIQUE`)
  - `Prescription.appointment_id → Appointment.appointment_id`
  - `Prescription_Item.prescription_id → Prescription.prescription_id`
  - `Prescription_Item.medicine_id → Medicine.medicine_id`
  - `Payment.appointment_id → Appointment.appointment_id`

---

## 13. Relationship Cardinalities

- **One-to-One (`1:1`)**:
  1. `Patient 1:1 Patient_Account` (optional — `Patient_Account.patient_id` is `UNIQUE`)
  2. `Appointment 1:1 Medical_Record` (optional — `Medical_Record.appointment_id` is `UNIQUE`)
- **One-to-Many (`1:N`)**:
  1. `Department 1:N Doctor`
  2. `Doctor 1:N Appointment`
  3. `Patient 1:N Appointment`
  4. `Appointment 1:N Prescription`
  5. `Appointment 1:N Payment`
- **Many-to-Many (`M:N`)**:
  1. `Prescription M:N Medicine` (through junction table `Prescription_Item`)

---

## 14. Normalization up to 2NF

See [normalization.md](./normalization.md) for full step-by-step 1NF and 2NF proof and functional dependency analysis.

---

## 15. SQL Table Creation Statements

Complete DDL is maintained in [schema.sql](../database/schema.sql).

---

## 16. Complex SQL Queries (9 Queries)

All 9 queries are stored in [complex_queries.sql](../database/complex_queries.sql) and executable live in the **SQL Lab** page. Verified execution against the seeded `hospital_management` database:

| # | Query Title | SQL Concepts Used | Observed Rows |
|---|---|---|---|
| 1 | Appointments with Patient & Doctor Names | `INNER JOIN` (3 tables) | 15 rows |
| 2 | Doctors and Their Department Names | `INNER JOIN` (2 tables) | 10 rows |
| 3 | Total Appointments Handled by Each Doctor | `LEFT JOIN`, `GROUP BY`, `COUNT`, `SUM(CASE ...)` | 10 rows |
| 4 | Doctors with Above-Average Appointment Count | Nested `AVG()` Subquery in `HAVING` | 3 rows (`Dr. Rajesh Kulkarni`, `Dr. Vikramaditya Rao`, `Dr. Deepak Malhotra` — 3 appointments each) |
| 5 | Patients with More Than One Appointment | `INNER JOIN`, `GROUP BY`, `HAVING COUNT > 1` | 4 rows (`Aarav Mehta`, `Karthik Subramanian`, `Priya Menon`, `Rohan Chatterjee` — 2 each) |
| 6 | Prescription Details with Medicine Names | 6-table `INNER JOIN` across M:N `Prescription_Item` | 19 rows |
| 7 | Total Payment Collected per Appointment | `LEFT JOIN`, `GROUP BY`, `COALESCE(SUM(...))` | 15 rows (e.g., Appt #1 collected ₹1,550.00 across 2 transactions) |
| 8 | Patients Visiting a Specified Department | 4-table `INNER JOIN` + `DISTINCT` + `WHERE` filter (`Cardiology`) | 4 rows |
| 9 | Patients and Optional Portal Accounts (1:1) | `LEFT JOIN` + `CASE` (`Patient` ↔ `Patient_Account`) | 20 rows (5 Registered, 15 No Account) |

---

## 17. Two Triggers

Defined in [triggers.sql](../database/triggers.sql) and verified live against MySQL:

1. `trg_check_medicine_stock_before_insert` (`BEFORE INSERT ON Prescription_Item`):
   - Checks `Medicine.stock_quantity >= NEW.quantity`.
   - **Observed Test Output:** Attempting to insert `quantity = 200` for `Amlodipine 5mg` (`stock_quantity = 150`) was blocked by MySQL with `SQLSTATE 45000`: `"Insufficient medicine stock available for this prescription item."` (HTTP `400` via API).
2. `trg_deduct_medicine_stock_after_insert` (`AFTER INSERT ON Prescription_Item`):
   - Automatically updates `Medicine.stock_quantity = stock_quantity - NEW.quantity`.
   - **Observed Test Output:** Inserting `quantity = 2` for `Amlodipine 5mg` reduced stock from `150` to `148` (`Azithromycin 500mg` reduced from `14` to `12` in live HTTP prescription test).

---

## 18. Two Stored Procedures

Defined in [procedures.sql](../database/procedures.sql) and invoked from Express via `CALL`:

1. `GetPatientDetails(IN p_id INT)`:
   - **Observed Output for `CALL GetPatientDetails(1)`:** `patient_id: 1`, `Aarav Mehta`, Age `45`, `Male`, `B+`, `+91-9765001101`, `12 MG Road, Pune, Maharashtra`, registered `2026-01-10`.
2. `GetDoctorAppointments(IN d_id INT)`:
   - **Observed Output for `CALL GetDoctorAppointments(1)`:** Returned 3 appointments (`#10` Harshvardhan Singh on `2026-03-20`, `#3` Rohan Chatterjee on `2026-03-16`, `#1` Aarav Mehta on `2026-03-15`).

---

## 19. Frontend Application Views

The React + Vite application is running on `http://localhost:5173` (connected to the Express API on `http://localhost:5000` and MySQL `hospital_management`) with all 10 interactive pages:
Dashboard, Departments, Doctors, Patients, Appointments, Medical Records, Prescriptions, Medicine Inventory, Billing & Payments, and SQL Lab & DBMS Demo.
*(Browser screenshot capture requires Chrome remote debugging to be enabled at `chrome://inspect/#remote-debugging`, or screenshots can be taken directly from `http://localhost:5173`.)*

---

## 20. Conclusion

The Hospital Management System successfully integrates a normalized 9-table MySQL 8.0 database with a Node.js/Express REST API and a modern React administration dashboard. Database-level constraints, triggers, stored procedures, ACID transactions, and analytical queries ensure high reliability and fulfill every academic objective of the 5th Semester DBMS ABL-2 Micro Project.
