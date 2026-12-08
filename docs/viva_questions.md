# Viva Questions & Answers — Hospital Management System (DBMS ABL-2)

Prepared in simple, clear language for 5th-semester engineering DBMS evaluation.

---

### 1. Primary Keys & Foreign Keys

**Q1. What is a Primary Key, and which keys did you use in this project?**
A Primary Key uniquely identifies each row in a table and cannot be `NULL` or duplicated.
In our 10 tables, we used auto-increment surrogate primary keys (`dept_id`, `doctor_id`, `patient_id`, `account_id`, `appointment_id`, `record_id`, `prescription_id`, `medicine_id`, `payment_id`) and a **composite primary key** `(prescription_id, medicine_id)` in `Prescription_Item`.

**Q2. What is a Foreign Key and why did you use `ON DELETE RESTRICT` vs `ON DELETE CASCADE`?**
A Foreign Key links a child table column to a parent table's primary key to maintain **referential integrity**.
- We used `ON DELETE RESTRICT` on `Doctor.dept_id`, `Appointment.doctor_id`, and `Prescription_Item.medicine_id` so a department with doctors or a medicine already prescribed cannot be accidentally deleted.
- We used `ON DELETE CASCADE` on `Appointment.patient_id`, `Medical_Record.appointment_id`, `Prescription.appointment_id`, and `Prescription_Item.prescription_id` so dependent child rows clean up cleanly when an appointment or prescription is removed.

---

### 2. Relationships & Cardinalities

**Q3. How did you implement two 1:1, five 1:N, and one M:N relationships?**
- **Two 1:1 Relationships (`Patient` ↔ `Patient_Account` and `Appointment` ↔ `Medical_Record`)**:
  - `Patient_Account.patient_id` has a `FOREIGN KEY` + `UNIQUE` constraint referencing `Patient(patient_id)`. A patient may exist without an account (optional 1:1), and each patient can have at most one account.
  - `Medical_Record.appointment_id` has a `FOREIGN KEY` + `UNIQUE` constraint referencing `Appointment(appointment_id)`. This guarantees at most one medical record per appointment.
- **1:N (`Department` → `Doctor`, `Patient` → `Appointment`, `Doctor` → `Appointment`, `Appointment` → `Prescription`, `Appointment` → `Payment`)**: Implemented by placing the parent's PK as an FK on the child ("many") side.
- **M:N (`Prescription` ↔ `Medicine`)**: Implemented using the junction table `Prescription_Item` with composite PK `(prescription_id, medicine_id)` and two foreign keys.

---

### 3. Normalization & Functional Dependencies

**Q4. Explain how your database achieves 2NF.**
First, all 10 tables are in **1NF** (atomic values, no repeating groups, primary keys defined). Second, **2NF** requires zero partial functional dependencies on a composite key.
The only composite key table is `Prescription_Item(prescription_id, medicine_id)`. Non-key attributes (`dosage`, `frequency`, `duration_days`, `quantity`) depend on the *entire* composite key. Medicine properties like `price` or `stock_quantity` depend only on `medicine_id`, so they live in `Medicine`, not `Prescription_Item`.

**Q5. Give an example of a Functional Dependency in your schema.**
- `doctor_id → {doctor_name, specialization, phone, email, experience, consultation_fee, dept_id}`
- `(prescription_id, medicine_id) → {dosage, frequency, duration_days, quantity}`

---

### 4. Joins, Subqueries & Aggregate Functions

**Q6. What is the difference between `INNER JOIN` and `LEFT JOIN` in your queries?**
- `INNER JOIN` (e.g., Query 1, Query 2) returns only matching rows across tables.
- `LEFT JOIN` (e.g., Query 3, Query 7) keeps all rows from the left table (`Doctor` or `Appointment`) even if they have 0 appointments or 0 payments yet, so `COUNT(a.appointment_id)` returns `0` instead of hiding those doctors.

**Q7. Why did you use a subquery in Query 4 instead of `WHERE COUNT(*) > AVG(...)`?**
Aggregate functions like `AVG()` cannot be used directly inside a `WHERE` clause or nested directly inside `HAVING COUNT(*) > AVG(COUNT(*))` in MySQL. Therefore, we compute each doctor's count in a derived table (`doc_counts`), calculate `AVG(doc_counts.cnt)` in a subquery, and compare it in the outer `HAVING` clause.

**Q8. What is the difference between `WHERE` and `HAVING`?**
`WHERE` filters individual rows *before* grouping (e.g., `WHERE dept.dept_name = 'Cardiology'` in Query 8).
`HAVING` filters *groups* created by `GROUP BY` (e.g., `HAVING COUNT(a.appointment_id) > 1` in Query 5).

---

### 5. Triggers

**Q9. What triggers did you create and why are there two?**
1. `trg_check_medicine_stock_before_insert` (`BEFORE INSERT` on `Prescription_Item`): Checks whether `Medicine.stock_quantity >= NEW.quantity`. If not, it executes `SIGNAL SQLSTATE '45000'` to block the insert before any bad data is stored.
2. `trg_deduct_medicine_stock_after_insert` (`AFTER INSERT` on `Prescription_Item`): Automatically subtracts `NEW.quantity` from `Medicine.stock_quantity` once insertion succeeds.

---

### 6. Stored Procedures

**Q10. Why use Stored Procedures (`GetPatientDetails`, `GetDoctorAppointments`)?**
Stored procedures encapsulate reusable SQL logic directly inside the MySQL server, reduce repeated query code in the backend, enforce consistent output columns, and are invoked cleanly with parameterized `CALL` statements (`CALL GetPatientDetails(?)`).

---

### 7. Transactions

**Q11. Where did you use ACID Transactions in this project?**
1. **Issuing Prescriptions (`prescriptionService.js`)**: Inserting a `Prescription` header and multiple `Prescription_Item` rows runs inside `beginTransaction()` ... `commit()`. If the 2nd medicine fails the `BEFORE INSERT` stock trigger, `rollback()` cancels the entire prescription so no partial prescription remains.
2. **Creating Medical Records (`medicalRecordController.js`)**: Inserting the `Medical_Record` and updating `Appointment.status` to `'Completed'` happen atomically in one transaction.

---

### 8. Indexing & Constraints

**Q12. What constraints and indexes did you use?**
- **Constraints**: `PRIMARY KEY`, `FOREIGN KEY`, `NOT NULL`, `UNIQUE` (`dept_name`, `Doctor.phone`, `Medical_Record.appointment_id`), `ENUM` (`status`, `blood_group`, `payment_method`), `CHECK` (`age >= 0 AND age <= 150`, `stock_quantity >= 0`, `amount > 0`), `DEFAULT` (`CURRENT_DATE`, `'Scheduled'`).
- **Indexes**: Created secondary B-Tree indexes on frequently searched/joined columns like `Doctor(dept_id)`, `Patient(patient_name)`, `Patient(phone)`, `Appointment(appointment_date, status)`, `Medicine(stock_quantity)`, and `Payment(payment_status)` to speed up `WHERE`, `JOIN`, and `ORDER BY` queries.
