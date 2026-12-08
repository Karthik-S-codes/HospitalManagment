# Entity-Relationship (ER) Diagram & Relational Schema Diagram

Database: `hospital_management` (MySQL 8.0 • 10 Tables)

## 1. Entity-Relationship (ER) Diagram

![Hospital Management System ER Diagram](../docs/er-diagram.png)

```mermaid
erDiagram
    DEPARTMENT ||--o{ DOCTOR : "employs (1:N)"
    PATIENT ||--o| PATIENT_ACCOUNT : "has optional account (1:1)"
    PATIENT ||--o{ APPOINTMENT : "books (1:N)"
    DOCTOR ||--o{ APPOINTMENT : "handles (1:N)"
    APPOINTMENT ||--o| MEDICAL_RECORD : "has (1:1)"
    APPOINTMENT ||--o{ PRESCRIPTION : "generates (1:N)"
    APPOINTMENT ||--o{ PAYMENT : "receives (1:N)"
    PRESCRIPTION ||--|{ PRESCRIPTION_ITEM : "contains"
    MEDICINE ||--o{ PRESCRIPTION_ITEM : "included in"
    PRESCRIPTION }o--o{ MEDICINE : "prescribes (M:N)"

    DEPARTMENT {
        int dept_id PK
        varchar dept_name UK
        varchar location
        text description
    }

    DOCTOR {
        int doctor_id PK
        varchar doctor_name
        varchar specialization
        varchar phone UK
        varchar email UK
        int experience
        decimal consultation_fee
        int dept_id FK
    }

    PATIENT {
        int patient_id PK
        varchar patient_name
        int age
        enum gender
        varchar phone UK
        varchar email UK
        varchar address
        enum blood_group
        date registration_date
    }

    PATIENT_ACCOUNT {
        int account_id PK
        int patient_id FK, UK
        varchar username UK
        varchar password_hash
    }

    APPOINTMENT {
        int appointment_id PK
        int patient_id FK
        int doctor_id FK
        date appointment_date
        time appointment_time
        varchar reason
        enum status
    }

    MEDICAL_RECORD {
        int record_id PK
        int appointment_id FK, UK
        varchar diagnosis
        text symptoms
        text treatment
        text notes
        date record_date
    }

    PRESCRIPTION {
        int prescription_id PK
        int appointment_id FK
        date prescription_date
        text instructions
    }

    MEDICINE {
        int medicine_id PK
        varchar medicine_name UK
        varchar manufacturer
        decimal price
        int stock_quantity
        date expiry_date
    }

    PRESCRIPTION_ITEM {
        int prescription_id PK, FK
        int medicine_id PK, FK
        varchar dosage
        varchar frequency
        int duration_days
        int quantity
    }

    PAYMENT {
        int payment_id PK
        int appointment_id FK
        decimal amount
        enum payment_method
        enum payment_status
        date payment_date
    }
```

## 2. Relational Schema Diagram (Foreign Key Mapping)

![Hospital Management System relational schema diagram](../docs/relational-schema.png)

```text
Department ( dept_id [PK], dept_name [UQ], location, description )
                ▲
                │ 1:N (dept_id)
Doctor     ( doctor_id [PK], doctor_name, specialization, phone [UQ], email [UQ], experience, consultation_fee, dept_id [FK] )
                ▲
                │ 1:N (doctor_id)
Appointment( appointment_id [PK], patient_id [FK], doctor_id [FK], appointment_date, appointment_time, reason, status )
   ▲            ▲   ▲   ▲
   │            │   │   └─ 1:N (appointment_id) ──► Payment ( payment_id [PK], appointment_id [FK], amount, payment_method, payment_status, payment_date )
   │            │   └───── 1:N (appointment_id) ──► Prescription ( prescription_id [PK], appointment_id [FK], prescription_date, instructions )
   │            │                                       ▲
   │            │                                       │ 1:N (prescription_id)
   │            │                                   Prescription_Item ( prescription_id [PK,FK], medicine_id [PK,FK], dosage, frequency, duration_days, quantity )
   │            │                                       │ N:1 (medicine_id)
   │            │                                       ▼
   │            │                                   Medicine ( medicine_id [PK], medicine_name [UQ], manufacturer, price, stock_quantity, expiry_date )
   │            │
   │            └───────── 1:1 (appointment_id [UQ]) ─► Medical_Record ( record_id [PK], appointment_id [FK,UQ], diagnosis, symptoms, treatment, notes, record_date )
   │
   │ 1:N (patient_id)
Patient    ( patient_id [PK], patient_name, age, gender, phone [UQ], email [UQ], address, blood_group, registration_date )
   │
   └────────────────────── 1:1 (patient_id [UQ]) ─────► Patient_Account ( account_id [PK], patient_id [FK,UQ], username [UQ], password_hash )
```

## 3. Relationship Summary (Two 1:1, Five 1:N, One M:N)

| Relationship | Cardinality | Implementation |
|---|---|---|
| **Patient → Patient_Account** | **`1:1` (Optional)** | `Patient_Account.patient_id` has `UNIQUE` + `FOREIGN KEY` referencing `Patient(patient_id)` |
| **Appointment → Medical_Record** | **`1:1` (Optional)** | `Medical_Record.appointment_id` has `UNIQUE` + `FOREIGN KEY` referencing `Appointment(appointment_id)` |
| Department → Doctor | `1:N` | `Doctor.dept_id` references `Department.dept_id` |
| Doctor → Appointment | `1:N` | `Appointment.doctor_id` references `Doctor.doctor_id` |
| Patient → Appointment | `1:N` | `Appointment.patient_id` references `Patient.patient_id` |
| Appointment → Prescription | `1:N` | `Prescription.appointment_id` references `Appointment.appointment_id` |
| Appointment → Payment | `1:N` | `Payment.appointment_id` references `Appointment.appointment_id` |
| Prescription ↔ Medicine | `M:N` | Junction table `Prescription_Item` with composite PK `(prescription_id, medicine_id)` |
