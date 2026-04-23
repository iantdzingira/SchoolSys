# Multi‑School Management System (MSMS)

## Technical Documentation

**Developed by Ian Dzingira and Aaron Hove**

---

## 1. System Overview

The Multi‑School Management System (MSMS) is a centralized digital platform designed to manage operations for up to 30 schools in Zimbabwe, each with over 400 students. The system replaces manual records, spreadsheets, and fragmented systems with a single, secure, and scalable platform.

The platform supports multiple user roles including:

- **Super Admin** (Platform Owner)
- **School Head** (School Administrator)
- **Clerks / Office Staff**
- **Teachers**
- **Students**
- **Parents**
- **Accountant** (School Finance)
- **Librarian** (Library Management)
- **Transport Coordinator** (optional)

The system is designed with a multi‑tenant architecture where each school operates independently but is managed centrally by the Super Admin. Every tenant (school) has its own isolated data within a shared database, enforced by a `school_id` foreign key on all core tables.

**Key Goals:**

- Digitise all paper‑based records
- Real‑time access to academic and administrative data
- Role‑based dashboards
- Extensive reporting and export capabilities (PDF, Excel, CSV)

---

## 2. Technology Stack

| Layer          | Technology                            |
|----------------|---------------------------------------|
| **Frontend**   | React.js (with Redux Toolkit), Responsive UI (Web & Mobile) |
| **Backend**    | C# .NET 8 Web API, RESTful services   |
| **Database**   | Microsoft SQL Server 2022              |
| **Authentication** | JWT (JSON Web Tokens) + Refresh Tokens |
| **PDF Generation** | Backend: iTextSharp / QuestPDF; Frontend: jsPDF |
| **Reporting**  | SQL Server Reporting Services (optional) |
| **Hosting**    | Azure / AWS / On‑premise with IIS      |
| **Caching**    | Redis (for session and frequent queries) |
| **File Storage** | Azure Blob / AWS S3 (for documents, student photos) |

---

## 3. Multi‑School Architecture (Multi‑Tenancy)

The system supports up to 30 schools on one platform using a **shared database, shared schema** approach with strict data isolation via `school_id`.

Each school's data is logically separated, and all queries enforce a filter by `school_id` (using middleware or repository pattern). The Super Admin operates across all schools, while School Heads and below are confined to their own school.

### Tenant Management

- **Add new school** – Super Admin fills school details; system generates a unique school code.
- **Disable school** – Sets `status = 'Inactive'`; all users from that school are locked out.
- **Remove school** – Soft delete (flag) or full purge after archiving.
- **Monitor usage** – Dashboard with counts of students, teachers, storage used.

---

## 4. Unique ID System

Every record in the system has a globally unique identifier that is human‑readable and reflects the school and record type.

**Format:** `[SCHOOLCODE]-[ROLE-PREFIX]-[NUMBER]`  
**Examples:**

- Student: `NCH-STU-0001` (NCH = School Code, STU = Student)
- Teacher: `NCH-TCH-0042`
- Admin: `NCH-ADM-0007`
- Book: `NCH-BOK-0123`
- Parent: `NCH-PAR-0099`
- Vehicle: `NCH-VEH-0001`
- Fee Invoice: `NCH-INV-2024-0001`

The numeric part is auto‑incremented per school and role. This ensures uniqueness across all 30 schools and simplifies manual identification.

---

## 5. User Roles & Permissions (RBAC)

| Role              | Scope      | Key Permissions                                                                 |
|-------------------|------------|---------------------------------------------------------------------------------|
| **Super Admin**   | Global     | Create/disable schools, view all logs, system configuration, manage admins     |
| **School Head**   | School     | Manage staff, view all reports, configure school settings, approve leave       |
| **Clerk**         | School     | Student registration, document upload, update student records, print reports   |
| **Teacher**       | Class/Subject | Mark attendance, enter grades, manage class list, view own timetable         |
| **Student**       | Self       | View grades, timetable, announcements, library loans, download report cards    |
| **Parent**        | Children   | Monitor attendance, grades, fee balances, communicate with teachers            |
| **Accountant**    | School     | Manage fees, invoices, payments, generate financial reports, export to PDF     |
| **Librarian**     | School     | Manage book catalog, check in/out, track loans, send overdue notices           |
| **Transport Coordinator** | School | Manage vehicles, routes, trips, track student boarding                         |

Each role is implemented via ASP.NET Identity with claims‑based authorization.

---

## 6. MVP Features (Core + Enhanced)

The MVP includes the following modules. Each module supports **export to PDF** and often CSV/Excel.

### 6.1 Student Management

- Student registration with photo, documents (birth certificate, etc.)
- Student profile with academic history
- Class assignment (and reassignment)
- **Export**: Student list PDF, individual student profile PDF

### 6.2 Attendance System

- Daily attendance marking (by teacher or clerk)
- Absence tracking with reason codes
- Attendance reports per class, student, date range (exportable)
- SMS/Email notifications for absentee parents (optional)

### 6.3 Grade Management

- Grade submission per subject, term, year
- Report cards (downloadable as PDF with school logo, signature lines)
- Performance analytics: class average, subject trends
- Transcripts (cumulative)

### 6.4 School Calendar

- Academic calendar with terms, holidays
- School events (sports days, parent meetings)
- Public holidays pre‑loaded (Zimbabwe)
- Calendar export (PDF, iCal)

### 6.5 Library System

- Book catalog with ISBN, author, publisher, copies
- Checkout / check‑in with barcode support
- Overdue tracking and fines (optional)
- **Export**: Catalog PDF, borrower history

### 6.6 Fee Management (Extended MVP)

- Fee structure definition (tuition, sports, etc.)
- Invoice generation per term
- Payment recording (cash, receipt)
- Balance tracking, statements (PDF)
- **Export**: Fee summary, receipts

### 6.7 Communication

- Announcements (school-wide, class-wide)
- Parent‑teacher messaging (internal)
- Email/SMS integration (Twilio, SMS Zimbabwe providers)

### 6.8 Reporting & PDF Export

Every list and detail view has an **Export to PDF** button. The backend generates PDFs using a template engine (QuestPDF) that supports:

- School letterhead
- Custom fonts
- Tables, charts
- Digital signatures (for report cards)

---

## 7. Database Design (Detailed Data Dictionary)

All tables include `created_at`, `updated_at` (datetime), and `is_deleted` (bit) for soft deletes unless otherwise noted. `school_id` is a foreign key to `Schools` and is part of clustered indexes for multi‑tenant partitioning.

### 7.1 Schools

| Column          | Type          | Description                             |
|-----------------|---------------|-----------------------------------------|
| school_id       | int (PK)      | Identity                                |
| school_name     | nvarchar(200) | Full school name                        |
| school_code     | nvarchar(10)  | Unique code (e.g., NCH, HAR)            |
| registration_number | nvarchar(50) | Government registration number        |
| address         | nvarchar(500) | Physical address                        |
| phone           | nvarchar(20)  |                                         |
| email           | nvarchar(100) |                                         |
| website         | nvarchar(100) |                                         |
| logo_url        | nvarchar(500) | Path to logo in blob storage            |
| status          | nvarchar(20)  | Active / Inactive / Suspended           |
| created_at      | datetime      |                                         |
| updated_at      | datetime      |                                         |

### 7.2 Users

| Column          | Type          | Description                             |
|-----------------|---------------|-----------------------------------------|
| user_id         | int (PK)      | Identity                                |
| school_id       | int (FK)      | NULL for Super Admin                    |
| username        | nvarchar(100) | Unique per school (or globally?)        |
| email           | nvarchar(100) |                                         |
| password_hash   | nvarchar(255) | BCrypt / PBKDF2                         |
| role            | nvarchar(50)  | SuperAdmin, SchoolHead, Clerk, etc.     |
| first_name      | nvarchar(100) |                                         |
| last_name       | nvarchar(100) |                                         |
| phone           | nvarchar(20)  |                                         |
| profile_pic_url | nvarchar(500) |                                         |
| last_login      | datetime      |                                         |
| is_active       | bit           |                                         |
| created_at      | datetime      |                                         |

### 7.3 Students

| Column          | Type          | Description                             |
|-----------------|---------------|-----------------------------------------|
| student_id      | int (PK)      | Identity                                |
| school_id       | int (FK)      |                                         |
| student_code    | nvarchar(20)  | e.g., NCH-STU-0001                      |
| first_name      | nvarchar(100) |                                         |
| last_name       | nvarchar(100) |                                         |
| date_of_birth   | date          |                                         |
| gender          | nvarchar(10)  |                                         |
| national_id     | nvarchar(20)  | (Optional)                              |
| birth_certificate_number | nvarchar(20) |                                    |
| address         | nvarchar(500) |                                         |
| phone (student) | nvarchar(20)  |                                         |
| email (student) | nvarchar(100) |                                         |
| enrollment_date | date          |                                         |
| class_id        | int (FK)      | Current class (can be null if graduated)|
| status          | nvarchar(20)  | Active, Graduated, Transferred, etc.    |
| parent_id       | int (FK)      | Link to parent (one parent per student for MVP, later many-to-many) |
| profile_pic_url | nvarchar(500) |                                         |
| created_at      | datetime      |                                         |

### 7.4 Teachers

| Column          | Type          | Description                             |
|-----------------|---------------|-----------------------------------------|
| teacher_id      | int (PK)      | Identity                                |
| school_id       | int (FK)      |                                         |
| teacher_code    | nvarchar(20)  | e.g., NCH-TCH-0042                      |
| first_name      | nvarchar(100) |                                         |
| last_name       | nvarchar(100) |                                         |
| date_of_birth   | date          |                                         |
| gender          | nvarchar(10)  |                                         |
| national_id     | nvarchar(20)  |                                         |
| phone           | nvarchar(20)  |                                         |
| email           | nvarchar(100) |                                         |
| address         | nvarchar(500) |                                         |
| qualification   | nvarchar(200) |                                         |
| subject_specialty | nvarchar(200) | comma‑separated subject IDs             |
| hire_date       | date          |                                         |
| employment_status | nvarchar(20) | FullTime, PartTime, Contract            |
| created_at      | datetime      |                                         |

### 7.5 Parents / Guardians

| Column          | Type          | Description                             |
|-----------------|---------------|-----------------------------------------|
| parent_id       | int (PK)      | Identity                                |
| school_id       | int (FK)      |                                         |
| parent_code     | nvarchar(20)  | e.g., NCH-PAR-0099                      |
| first_name      | nvarchar(100) |                                         |
| last_name       | nvarchar(100) |                                         |
| relationship    | nvarchar(50)  | Father, Mother, Guardian                |
| phone           | nvarchar(20)  |                                         |
| email           | nvarchar(100) |                                         |
| address         | nvarchar(500) |                                         |
| occupation      | nvarchar(100) |                                         |
| created_at      | datetime      |                                         |

**Student‑Parent relationship** is many‑to‑many via a junction table `StudentParents`.

### 7.6 Classes

| Column          | Type          | Description                             |
|-----------------|---------------|-----------------------------------------|
| class_id        | int (PK)      | Identity                                |
| school_id       | int (FK)      |                                         |
| class_name      | nvarchar(50)  | e.g., Form 1A, Grade 3B                 |
| grade_level     | int           | 1–7 for primary, 1–6 for secondary      |
| academic_year   | nvarchar(9)   | e.g., 2025                              |
| class_teacher_id| int (FK)      | References teacher_id (form teacher)    |
| capacity        | int           |                                         |
| room_number     | nvarchar(20)  |                                         |
| is_active       | bit           |                                         |
| created_at      | datetime      |                                         |

### 7.7 Subjects

| Column          | Type          | Description                             |
|-----------------|---------------|-----------------------------------------|
| subject_id      | int (PK)      | Identity                                |
| school_id       | int (FK)      |                                         |
| subject_name    | nvarchar(100) |                                         |
| subject_code    | nvarchar(20)  | e.g., MATH, ENG                         |
| grade_level     | int           | Typical grade for this subject (optional)|
| is_core         | bit           | Core or elective                        |
| created_at      | datetime      |                                         |

### 7.8 Enrollments (Class Assignments)

| Column          | Type          | Description                             |
|-----------------|---------------|-----------------------------------------|
| enrollment_id   | int (PK)      | Identity                                |
| student_id      | int (FK)      |                                         |
| class_id        | int (FK)      |                                         |
| academic_year   | nvarchar(9)   |                                         |
| term            | int           | 1,2,3                                   |
| enrollment_date | date          |                                         |
| exit_date       | date          | (if withdrawn)                          |
| status          | nvarchar(20)  | Enrolled, Withdrawn, Completed          |
| created_at      | datetime      |                                         |

### 7.9 Attendance

| Column          | Type          | Description                             |
|-----------------|---------------|-----------------------------------------|
| attendance_id   | int (PK)      | Identity                                |
| student_id      | int (FK)      |                                         |
| class_id        | int (FK)      | The class they attended that day        |
| date            | date          |                                         |
| status          | nvarchar(20)  | Present, Absent, Late, Excused          |
| remarks         | nvarchar(255) |                                         |
| marked_by       | int (FK)      | user_id of teacher/clerk                |
| created_at      | datetime      |                                         |

### 7.10 Grades

| Column          | Type          | Description                             |
|-----------------|---------------|-----------------------------------------|
| grade_id        | int (PK)      | Identity                                |
| student_id      | int (FK)      |                                         |
| subject_id      | int (FK)      |                                         |
| teacher_id      | int (FK)      |                                         |
| term            | int           | 1,2,3                                   |
| academic_year   | nvarchar(9)   |                                         |
| score           | decimal(5,2)  | Percentage (0–100)                      |
| grade_letter    | nvarchar(2)   | A, B, C, etc. (computed)                |
| remarks         | nvarchar(255) |                                         |
| submitted_at    | datetime      |                                         |
| approved_by     | int (FK)      | School Head approval (optional)         |
| created_at      | datetime      |                                         |

### 7.11 LibraryBooks

| Column          | Type          | Description                             |
|-----------------|---------------|-----------------------------------------|
| book_id         | int (PK)      | Identity                                |
| school_id       | int (FK)      |                                         |
| book_code       | nvarchar(20)  | e.g., NCH-BOK-0123                      |
| title           | nvarchar(500) |                                         |
| author          | nvarchar(200) |                                         |
| isbn            | nvarchar(20)  |                                         |
| publisher       | nvarchar(200) |                                         |
| publication_year| int           |                                         |
| category        | nvarchar(100) | Fiction, Textbook, Reference            |
| shelf_location  | nvarchar(50)  |                                         |
| total_copies    | int           |                                         |
| available_copies| int           |                                         |
| created_at      | datetime      |                                         |

### 7.12 BookLoans

| Column          | Type          | Description                             |
|-----------------|---------------|-----------------------------------------|
| loan_id         | int (PK)      | Identity                                |
| book_id         | int (FK)      |                                         |
| student_id      | int (FK)      | (or teacher_id? For now student only)   |
| checkout_date   | date          |                                         |
| due_date        | date          |                                         |
| return_date     | date          | NULL if not returned                    |
| status          | nvarchar(20)  | Borrowed, Returned, Overdue             |
| fine_amount     | decimal(8,2)  | (if applicable)                         |
| issued_by       | int (FK)      | user_id of librarian                    |
| created_at      | datetime      |                                         |

### 7.13 CalendarEvents

| Column          | Type          | Description                             |
|-----------------|---------------|-----------------------------------------|
| event_id        | int (PK)      | Identity                                |
| school_id       | int (FK)      |                                         |
| title           | nvarchar(200) |                                         |
| description     | nvarchar(MAX) |                                         |
| event_date      | date          |                                         |
| start_time      | time          | (optional)                              |
| end_time        | time          | (optional)                              |
| event_type      | nvarchar(50)  | Holiday, Exam, Sports, Meeting          |
| is_public_holiday| bit          | Pre‑loaded for Zimbabwe                 |
| for_whom        | nvarchar(50)  | All, Students, Teachers, etc.           |
| created_by      | int (FK)      | user_id                                 |
| created_at      | datetime      |                                         |

### 7.14 Fees (Structure)

| Column          | Type          | Description                             |
|-----------------|---------------|-----------------------------------------|
| fee_id          | int (PK)      | Identity                                |
| school_id       | int (FK)      |                                         |
| fee_name        | nvarchar(100) | e.g., Tuition, Sports Levy              |
| amount          | decimal(10,2) |                                         |
| frequency       | nvarchar(20)  | Term, Annual, One‑time                  |
| grade_level     | int           | (if applicable, NULL for all)           |
| is_mandatory    | bit           |                                         |
| created_at      | datetime      |                                         |

### 7.15 Invoices

| Column          | Type          | Description                             |
|-----------------|---------------|-----------------------------------------|
| invoice_id      | int (PK)      | Identity                                |
| school_id       | int (FK)      |                                         |
| student_id      | int (FK)      |                                         |
| invoice_number  | nvarchar(50)  | e.g., NCH-INV-2024-0001                 |
| issue_date      | date          |                                         |
| due_date        | date          |                                         |
| term            | int           |                                         |
| academic_year   | nvarchar(9)   |                                         |
| total_amount    | decimal(10,2) | Sum of line items                       |
| paid_amount     | decimal(10,2) |                                         |
| status          | nvarchar(20)  | Paid, Partial, Unpaid, Overdue          |
| created_at      | datetime      |                                         |

**InvoiceLineItems** table links to `fee_id` and amount.

### 7.16 Payments

| Column          | Type          | Description                             |
|-----------------|---------------|-----------------------------------------|
| payment_id      | int (PK)      | Identity                                |
| invoice_id      | int (FK)      |                                         |
| amount          | decimal(10,2) |                                         |
| payment_date    | date          |                                         |
| payment_method  | nvarchar(50)  | Cash, Mobile Money, Bank Transfer       |
| reference       | nvarchar(100) | Transaction ID                          |
| received_by     | int (FK)      | user_id (accountant)                    |
| receipt_number  | nvarchar(50)  |                                         |
| created_at      | datetime      |                                         |

### 7.17 AuditLogs

| Column          | Type          | Description                             |
|-----------------|---------------|-----------------------------------------|
| log_id          | int (PK)      | Identity                                |
| user_id         | int (FK)      |                                         |
| school_id       | int (FK)      | (derived from user, for filtering)      |
| action          | nvarchar(255) | e.g., "Updated student profile"         |
| entity_type     | nvarchar(50)  | Student, User, Invoice, etc.            |
| entity_id       | int           | ID of the record affected               |
| old_values      | nvarchar(MAX) | JSON diff (optional)                    |
| new_values      | nvarchar(MAX) | JSON                                    |
| ip_address      | nvarchar(50)  |                                         |
| timestamp       | datetime      |                                         |

### 7.18 Notifications

| Column          | Type          | Description                             |
|-----------------|---------------|-----------------------------------------|
| notification_id | int (PK)      | Identity                                |
| user_id         | int (FK)      | Recipient                               |
| title           | nvarchar(200) |                                         |
| message         | nvarchar(MAX) |                                         |
| type            | nvarchar(50)  | Info, Alert, Reminder                   |
| is_read         | bit           |                                         |
| created_at      | datetime      |                                         |

---

## 8. Security Model

### 8.1 Authentication

- JWT (access token + refresh token) stored in HTTP‑only cookies or secure local storage.
- Token includes claims: `userId`, `schoolId`, `role`, `permissions`.
- Refresh token rotation with reuse detection.

### 8.2 Authorization (RBAC)

- Policy‑based checks in API: `[Authorize(Roles = "SchoolHead")]`
- Fine‑grained permissions via claims (e.g., `can_edit_grades`).
- All queries enforce `school_id` filter automatically via a global query filter in Entity Framework.

### 8.3 Data Protection

- Passwords hashed with BCrypt (work factor 12).
- Sensitive data like national ID encrypted at rest using Always Encrypted (if needed).
- HTTPS only, HSTS enabled.

### 8.4 Audit Trail

All critical actions (create, update, delete) are logged in `AuditLogs` with before/after snapshots. Logs are immutable and can be viewed only by Super Admin and School Head.

### 8.5 Backup & Recovery

- Daily full backups, hourly transaction log backups.
- Point‑in‑time recovery capability.
- Backups stored off‑site encrypted.

---

## 9. API Overview (RESTful)

Base URL: `/api/v1/{schoolCode}` (school code in path for tenant identification)

| Endpoint                  | Method | Description                          |
|---------------------------|--------|--------------------------------------|
| `/auth/login`             | POST   | Authenticate user                    |
| `/auth/refresh`           | POST   | Refresh access token                 |
| `/students`               | GET    | List students (with filters)         |
| `/students/{id}`          | GET    | Student details                      |
| `/students`               | POST   | Create student (Clerk)               |
| `/students/{id}/report`   | GET    | Generate report card PDF             |
| `/attendance`             | POST   | Mark attendance (batch)              |
| `/attendance/report`      | GET    | Attendance report (PDF)              |
| `/grades`                 | POST   | Submit grades                        |
| `/grades/reportcard/{studentId}` | GET | Download report card PDF         |
| `/library/books`          | GET    | List books                           |
| `/library/loans`          | POST   | Check out book                       |
| `/fees/invoices`          | GET    | List invoices                        |
| `/fees/invoices/{id}/pdf` | GET    | Download invoice as PDF              |
| `/calendar/events`        | GET    | List events                          |
| `/reports/class/{classId}`| GET    | Class performance summary (PDF/Excel)|

All endpoints return JSON; PDF endpoints return `application/pdf`.

---

## 10. Reporting & PDF Generation

### 10.1 Design Principles

- **Templates**: Each report type (report card, invoice, attendance sheet) uses a predefined template designed with QuestPDF (C#) or jsPDF on frontend.
- **Dynamic data**: Templates are populated with data from the API.
- **School branding**: School logo, name, and address from the `Schools` table.
- **Multi‑language**: English and Shona/Ndebele (optional).

### 10.2 Supported Exports

- **Student lists** – PDF, Excel
- **Attendance registers** – PDF (daily or monthly)
- **Report cards** – PDF (per student, per term)
- **Invoices & receipts** – PDF
- **Library catalog** – PDF
- **Calendar** – PDF, iCal
- **Transcripts** – PDF (cumulative)

### 10.3 Generation Flow

1. User clicks "Export PDF" on frontend.
2. Frontend calls backend API with parameters.
3. Backend fetches data, generates PDF using a template engine, and returns file stream.
4. Browser downloads the PDF.

Alternative: Frontend generates PDF using client‑side library (e.g., jsPDF) for simple lists, but complex reports (like report cards) are server‑generated to ensure consistency.

---

## 11. Scalability Considerations

- **Database**: Indexes on foreign keys and frequently queried columns (`school_id`, `date`, `student_id`). Partitioning by `school_id` for large tables.
- **Caching**: Redis caches frequent queries (e.g., active students, class lists) with cache invalidation on updates.
- **API Rate Limiting**: To prevent abuse, especially for public endpoints.
- **Background Jobs**: PDF generation for large reports (e.g., whole‑school report cards) queued via Hangfire.
- **File Storage**: Student photos, documents stored in blob storage, not database.

---

## 12. Development Roadmap

| Phase   | Features                                                                 | Timeline |
|---------|--------------------------------------------------------------------------|----------|
| **1**   | Core: Schools, Users, Authentication, Student Registration               | 2 months |
| **2**   | Academic: Classes, Subjects, Attendance, Grade Management, Report Cards  | 2 months |
| **3**   | Operations: Library, Calendar, Basic Communication                       | 2 months |
| **4**   | Finance: Fees, Invoices, Payments                                        | 2 months |
| **5**   | Advanced: Transport, SMS/Email, Mobile App (React Native)                | 3 months |

---

## 13. Expected Impact

- **Reduced paperwork** – Digitisation of all records, accessible anytime.
- **Faster administration** – Student enrolment, attendance, grading done in minutes.
- **Real‑time access** – Parents can monitor performance via portal.
- **Better academic monitoring** – Analytics identify at‑risk students early.
- **Centralised control** – Super Admin oversees all schools from one dashboard.
- **Compliance** – Easier government reporting with exportable data.

---

## 14. Deployment & Environment

- **Development**: Local IIS / Docker
- **Staging**: Azure App Service with SQL Azure
- **Production**: On‑premise server or cloud (Azure) with failover.

**Minimum Requirements (Server):**

- 8 vCPU, 16 GB RAM, 500 GB SSD
- Windows Server 2022 / Ubuntu 20.04 (with .NET 8)
- SQL Server 2022 Standard

---

## 15. Conclusion

The Multi‑School Management System (MSMS) provides a robust, scalable, and secure solution for managing multiple schools in Zimbabwe. With its comprehensive feature set, role‑based access, and extensive reporting (including PDF exports), it empowers school administrators, teachers, parents, and students to collaborate effectively and move towards a paperless environment.

---

**Document Version:** 2.0  
**Last Updated:** March 2026
