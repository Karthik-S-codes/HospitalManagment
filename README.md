# Hospital Management System (DBMS ABL-2 Micro Project, 2026–27)

A full-stack Hospital Management System built with **React.js (Vite + Tailwind CSS)**, **Node.js + Express.js**, and **MySQL 8.0** for the 5th Semester Database Management System (DBMS) ABL-2 Micro Project.

## Project Structure

```text
dbmsABL/
├── frontend/               # React + Vite + Tailwind CSS + Recharts UI (10 Pages)
├── backend/                # Node.js + Express + mysql2 REST API
├── database/               # MySQL 8.0 DDL, sample data, queries, triggers, procedures, ER diagram
├── docs/                   # Complete DBMS project report, schema docs, normalization, viva Q&A
├── .gitignore
└── README.md
```

## Features

- **10 Normalized MySQL Tables**: `Department`, `Doctor`, `Patient`, `Patient_Account` (optional `1:1`), `Appointment`, `Medical_Record` (optional `1:1`), `Prescription` (`1:N`), `Medicine`, `Prescription_Item` (`M:N` composite PK), `Payment`.
- **Patient Portal (`1:1` with `Patient`)**: Secure patient registration, `bcryptjs` password hashing, JWT login, and patient profile view.
- **MySQL Triggers**:
  - `trg_check_medicine_stock_before_insert`: Blocks prescription items with insufficient stock (`SQLSTATE 45000`).
  - `trg_deduct_medicine_stock_after_insert`: Automatically deducts `Medicine.stock_quantity`.
- **MySQL Stored Procedures**:
  - `GetPatientDetails(patient_id)`
  - `GetDoctorAppointments(doctor_id)`
- **8 Complex SQL Queries** with live execution in the **SQL Lab & DBMS Demo** page.
- **Full CRUD + Transactions**: Atomic medical record creation and multi-item prescription issuance.

## Setup & Installation

### 1. Import MySQL 8.0 Database

Run the SQL scripts in exact order in MySQL Workbench or MySQL CLI:

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/triggers.sql
mysql -u root -p < database/procedures.sql
mysql -u root -p < database/sample_data.sql
```

### 2. Configure & Run Backend

```bash
cd backend
npm install
# Edit backend/.env with your MySQL username and password
npm run dev
```

Default Backend URL: `http://localhost:5000`

### 3. Run Frontend

```bash
cd frontend
npm install
npm run dev
```

Default Frontend URL: `http://localhost:5173`
