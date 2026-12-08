# Database Normalization (Up to 2NF & 3NF Notes)

## 1. Why Normalization Matters

Normalization eliminates redundant storage, prevents **insertion, update, and deletion anomalies**, and guarantees data consistency across hospital operations.

## 2. First Normal Form (1NF)

**Rule:** Every column must hold atomic (indivisible) values, there must be no repeating groups, and every table must have a primary key.

**How our schema satisfies 1NF:**
- Instead of storing a comma-separated list of medicines inside `Prescription` (which would violate atomicity and prevent stock tracking), prescribed drugs are decomposed into `Prescription_Item` with one row per `(prescription_id, medicine_id)`.
- Each table defines an explicit Primary Key (`dept_id`, `doctor_id`, `patient_id`, `account_id`, `appointment_id`, `record_id`, `prescription_id`, `medicine_id`, `payment_id`, and composite `(prescription_id, medicine_id)`).
- Every attribute (`patient_name`, `phone`, `diagnosis`, `dosage`, `amount`) holds a single atomic value.

## 3. Second Normal Form (2NF)

**Rule:** The relation must already be in **1NF**, and **every non-key attribute must be fully functionally dependent on the entire primary key** (no **partial functional dependencies**).

**Verification across all 10 tables:**
- **Single-attribute PK tables** (`Department`, `Doctor`, `Patient`, `Patient_Account`, `Appointment`, `Medical_Record`, `Prescription`, `Medicine`, `Payment`):
  Because their primary key has only one attribute, partial dependency is impossible; every non-key attribute depends on the full single-column PK.
- **Composite PK table** (`Prescription_Item` with PK `(prescription_id, medicine_id)`):
  Let us check the functional dependencies:
  - `(prescription_id, medicine_id) → {dosage, frequency, duration_days, quantity}`
  - Attributes that depend *only* on `prescription_id` (such as `appointment_id`, `prescription_date`, `instructions`) are stored in `Prescription`, **not** in `Prescription_Item`.
  - Attributes that depend *only* on `medicine_id` (such as `medicine_name`, `manufacturer`, `price`, `stock_quantity`, `expiry_date`) are stored in `Medicine`, **not** in `Prescription_Item`.
  - Only attributes that depend on the combination of a specific prescription AND a specific medicine (`dosage`, `frequency`, `duration_days`, `quantity`) live in `Prescription_Item`.

Therefore, **all 10 tables strictly satisfy Second Normal Form (2NF)**.

## 4. Absence of Transitive Dependencies (3NF Readiness)

- `Doctor` references `Department(dept_id)` rather than repeating `dept_name` and `location` on every doctor row (`doctor_id → dept_id → {dept_name, location}` is avoided).
- `Appointment` references `patient_id` and `doctor_id` rather than duplicating `patient_name`, `phone`, or `doctor_name`.
- `Medical_Record` and `Payment` reference `appointment_id` rather than duplicating patient or doctor fields.
