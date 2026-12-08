# Database Schema Documentation (`hospital_management`)

## 1. Overview

The `hospital_management` database uses the **InnoDB** storage engine in **MySQL 8.0** with `utf8mb4` character encoding to guarantee ACID transactions, row-level locking, and foreign key referential integrity across 10 tables.

## 2. Table Specifications

### 1. `Department`
| Column | Type | Constraints | Purpose |
|---|---|---|---|
| `dept_id` | `INT` | `PRIMARY KEY AUTO_INCREMENT` | Unique department identifier |
| `dept_name` | `VARCHAR(100)` | `NOT NULL UNIQUE` | Name of department |
| `location` | `VARCHAR(150)` | `NOT NULL` | Block & floor location |
| `description` | `TEXT` | Nullable | Overview of medical unit |

### 2. `Doctor`
| Column | Type | Constraints | Purpose |
|---|---|---|---|
| `doctor_id` | `INT` | `PRIMARY KEY AUTO_INCREMENT` | Unique doctor identifier |
| `doctor_name` | `VARCHAR(120)` | `NOT NULL` | Doctor's full name |
| `specialization` | `VARCHAR(120)` | `NOT NULL` | Clinical specialty |
| `phone` | `VARCHAR(20)` | `NOT NULL UNIQUE` | Contact number |
| `email` | `VARCHAR(120)` | `NOT NULL UNIQUE` | Hospital email |
| `experience` | `INT` | `NOT NULL DEFAULT 0 CHECK (experience >= 0)` | Years of practice |
| `consultation_fee` | `DECIMAL(10,2)` | `NOT NULL CHECK (consultation_fee >= 0)` | Fee in INR |
| `dept_id` | `INT` | `NOT NULL FK -> Department(dept_id)` | Assigned department (`1:N`) |

### 3. `Patient`
| Column | Type | Constraints | Purpose |
|---|---|---|---|
| `patient_id` | `INT` | `PRIMARY KEY AUTO_INCREMENT` | Unique patient ID |
| `patient_name` | `VARCHAR(120)` | `NOT NULL` | Patient full name |
| `age` | `INT` | `NOT NULL CHECK (age >= 0 AND age <= 150)` | Age in years |
| `gender` | `ENUM('Male','Female','Other')` | `NOT NULL` | Patient gender |
| `phone` | `VARCHAR(20)` | `NOT NULL UNIQUE` | Primary mobile number |
| `email` | `VARCHAR(120)` | `UNIQUE` | Optional email |
| `address` | `VARCHAR(255)` | `NOT NULL` | Residential address |
| `blood_group` | `ENUM('A+','A-','B+','B-','AB+','AB-','O+','O-')` | `NOT NULL` | Blood group |
| `registration_date` | `DATE` | `NOT NULL DEFAULT (CURRENT_DATE)` | Date registered |

### 4. `Patient_Account` (Optional `1:1` with `Patient`)
| Column | Type | Constraints | Purpose |
|---|---|---|---|
| `account_id` | `INT` | `PRIMARY KEY AUTO_INCREMENT` | Unique portal account ID |
| `patient_id` | `INT` | `NOT NULL UNIQUE FK -> Patient(patient_id)` | Enforces `1:1` link to `Patient` |
| `username` | `VARCHAR(50)` | `NOT NULL UNIQUE` | Unique portal login username |
| `password_hash` | `VARCHAR(255)` | `NOT NULL` | Secure bcrypt password hash |

**Why `Patient` ↔ `Patient_Account` is an Optional `1:1` Relationship:**
- `Patient_Account.patient_id` has both a `FOREIGN KEY` referencing `Patient(patient_id)` and a `UNIQUE` constraint.
- Therefore, **one patient can have at most one portal account**, and **one portal account belongs to exactly one patient**.
- Because `Patient` does not hold `account_id`, a patient record can exist cleanly without a portal account (optional `1:1`), while walk-in patients can later register portal access.

### 5. `Appointment`
| Column | Type | Constraints | Purpose |
|---|---|---|---|
| `appointment_id` | `INT` | `PRIMARY KEY AUTO_INCREMENT` | Unique appointment ID |
| `patient_id` | `INT` | `NOT NULL FK -> Patient(patient_id)` | Booking patient |
| `doctor_id` | `INT` | `NOT NULL FK -> Doctor(doctor_id)` | Consulting doctor |
| `appointment_date` | `DATE` | `NOT NULL` | Scheduled date |
| `appointment_time` | `TIME` | `NOT NULL` | Scheduled time |
| `reason` | `VARCHAR(255)` | `NOT NULL` | Chief complaint / reason |
| `status` | `ENUM('Scheduled','Completed','Cancelled')` | `NOT NULL DEFAULT 'Scheduled'` | Current visit state |

### 6. `Medical_Record` (`1:1` with `Appointment`)
| Column | Type | Constraints | Purpose |
|---|---|---|---|
| `record_id` | `INT` | `PRIMARY KEY AUTO_INCREMENT` | Unique record ID |
| `appointment_id` | `INT` | `NOT NULL UNIQUE FK -> Appointment(appointment_id)` | Enforces `1:1` visit record |
| `diagnosis` | `VARCHAR(255)` | `NOT NULL` | Final diagnosis |
| `symptoms` | `TEXT` | `NOT NULL` | Observed symptoms |
| `treatment` | `TEXT` | `NOT NULL` | Treatment plan |
| `notes` | `TEXT` | Nullable | Additional remarks |
| `record_date` | `DATE` | `NOT NULL DEFAULT (CURRENT_DATE)` | Examination date |

### 7. `Prescription` (`1:N` with `Appointment`)
| Column | Type | Constraints | Purpose |
|---|---|---|---|
| `prescription_id` | `INT` | `PRIMARY KEY AUTO_INCREMENT` | Unique prescription ID |
| `appointment_id` | `INT` | `NOT NULL FK -> Appointment(appointment_id)` | Related appointment |
| `prescription_date` | `DATE` | `NOT NULL DEFAULT (CURRENT_DATE)` | Issue date |
| `instructions` | `TEXT` | Nullable | Dosage instructions |

### 8. `Medicine`
| Column | Type | Constraints | Purpose |
|---|---|---|---|
| `medicine_id` | `INT` | `PRIMARY KEY AUTO_INCREMENT` | Unique medicine ID |
| `medicine_name` | `VARCHAR(120)` | `NOT NULL UNIQUE` | Drug name & strength |
| `manufacturer` | `VARCHAR(120)` | `NOT NULL` | Pharmaceutical company |
| `price` | `DECIMAL(10,2)` | `NOT NULL CHECK (price >= 0)` | Unit price (INR) |
| `stock_quantity` | `INT` | `NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0)` | Available stock |
| `expiry_date` | `DATE` | `NOT NULL` | Expiration date |

### 9. `Prescription_Item` (`M:N` Junction Table)
| Column | Type | Constraints | Purpose |
|---|---|---|---|
| `prescription_id` | `INT` | `PK (part 1), FK -> Prescription(prescription_id)` | Parent prescription |
| `medicine_id` | `INT` | `PK (part 2), FK -> Medicine(medicine_id)` | Prescribed medicine |
| `dosage` | `VARCHAR(50)` | `NOT NULL` | Dose per intake |
| `frequency` | `VARCHAR(50)` | `NOT NULL` | Daily schedule |
| `duration_days` | `INT` | `NOT NULL CHECK (duration_days > 0)` | Treatment duration |
| `quantity` | `INT` | `NOT NULL CHECK (quantity > 0)` | Total units dispensed |

### 10. `Payment` (`1:N` with `Appointment`)
| Column | Type | Constraints | Purpose |
|---|---|---|---|
| `payment_id` | `INT` | `PRIMARY KEY AUTO_INCREMENT` | Unique payment ID |
| `appointment_id` | `INT` | `NOT NULL FK -> Appointment(appointment_id)` | Billed appointment |
| `amount` | `DECIMAL(10,2)` | `NOT NULL CHECK (amount > 0)` | Transaction amount |
| `payment_method` | `ENUM('Cash','UPI','Card')` | `NOT NULL` | Payment mode |
| `payment_status` | `ENUM('Pending','Paid','Failed')` | `NOT NULL DEFAULT 'Pending'` | Settlement status |
| `payment_date` | `DATE` | `NOT NULL DEFAULT (CURRENT_DATE)` | Payment date |

## 3. Indexes Created

- `idx_doctor_dept`, `idx_doctor_name`, `idx_doctor_specialization` on `Doctor`
- `idx_patient_name`, `idx_patient_phone`, `idx_patient_blood_group` on `Patient`
- `idx_account_username` on `Patient_Account`
- `idx_appointment_patient`, `idx_appointment_doctor`, `idx_appointment_date_status` on `Appointment`
- `idx_record_date` on `Medical_Record`
- `idx_prescription_appointment`, `idx_prescription_date` on `Prescription`
- `idx_medicine_name`, `idx_medicine_stock`, `idx_medicine_expiry` on `Medicine`
- `idx_payment_appointment`, `idx_payment_status`, `idx_payment_date` on `Payment`
