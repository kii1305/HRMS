# REST API Specification & Contract — HRMS Enterprise

**Version:** 1.0.0  
**Base Path:** `/api/v1`  
**Protocol:** HTTPS / HTTP (Dev)  
**Content-Type:** `application/json`  
**Authentication:** HTTP-Only Session Cookie (`connect.sid`)

---

## 1. Global Response Envelope

All REST API responses adhere to a predictable, standardized JSON envelope.

### 1.1 Success Envelope
```json
{
  "success": true,
  "data": { ... },
  "message": "Operasi berhasil dilaksanakan",
  "meta": {
    "page": 1,
    "limit": 10,
    "totalRecords": 45,
    "totalPages": 5
  }
}
```
*Note: `meta` is present on paginated list endpoints.*

### 1.2 Error Envelope
```json
{
  "success": false,
  "data": null,
  "message": "Pesan kesalahan deskriptif",
  "errors": [
    {
      "field": "email",
      "message": "Email sudah terdaftar dalam sistem"
    }
  ]
}
```

---

## 2. HTTP Status Codes Mapping

| HTTP Code | Name | Usage Scenario |
|---|---|---|
| `200 OK` | Success | Successful GET, PUT, or DELETE request |
| `201 Created` | Created | Successful POST entity creation |
| `400 Bad Request` | Validation Error | Invalid payload, missing required fields, syntax error |
| `401 Unauthorized` | Unauthenticated | Missing or expired session cookie |
| `403 Forbidden` | Access Denied | Authenticated user lacks required role (RBAC) |
| `404 Not Found` | Resource Missing | Employee ID or endpoint does not exist |
| `409 Conflict` | Data Conflict | Duplicate email or NIP constraint violation |
| `500 Internal Error` | Server Failure | Database error or unexpected server exception |

---

## 3. Authentication Endpoints

### 3.1 POST `/api/v1/auth/login`
Authenticates user credentials and establishes a server-side session.

- **Access**: Public
- **Request Body**:
```json
{
  "email": "employee008@example.invalid",
  "password": "password123"
}
```

- **Response `200 OK`**:
Sets `Set-Cookie: connect.sid=s%3A...; Path=/; HttpOnly; SameSite=Lax`
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "e7b8f10a-3c21-4f9e-a123-56789abcdef0",
      "nip": "EMP-008",
      "name": "Demo Employee 008",
      "email": "employee008@example.invalid",
      "role": "admin",
      "title": "HR Manager",
      "department": "Human Resources & GA"
    }
  },
  "message": "Login berhasil"
}
```

- **Response `401 Unauthorized`**:
```json
{
  "success": false,
  "data": null,
  "message": "Email atau kata sandi tidak valid",
  "errors": null
}
```

---

### 3.2 POST `/api/v1/auth/logout`
Destroys current server session and clears session cookie.

- **Access**: Authenticated (`admin`, `hr`, `employee`)
- **Response `200 OK`**:
Clears `connect.sid` cookie.
```json
{
  "success": true,
  "data": null,
  "message": "Berhasil keluar dari sistem"
}
```

---

### 3.3 GET `/api/v1/auth/me`
Retrieves currently authenticated user session details.

- **Access**: Authenticated (`admin`, `hr`, `employee`)
- **Response `200 OK`**:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "e7b8f10a-3c21-4f9e-a123-56789abcdef0",
      "nip": "EMP-008",
      "name": "Demo Employee 008",
      "email": "employee008@example.invalid",
      "role": "admin",
      "title": "HR Manager",
      "department": "Human Resources & GA"
    }
  }
}
```

- **Response `401 Unauthorized`**:
```json
{
  "success": false,
  "data": null,
  "message": "Sesi telah berakhir, silakan login kembali"
}
```

---

## 4. Employee Management Endpoints

### 4.1 GET `/api/v1/employees`
Retrieves paginated list of employees with optional search and filtering.

- **Access**: `admin`, `hr`
- **Query Parameters**:
  - `page` (integer, default: 1)
  - `limit` (integer, default: 10)
  - `search` (string, searches name/email/nip)
  - `department_id` (string)
  - `status` (string: `Tetap`, `Kontrak`, `Probation`)

- **Response `200 OK`**:
```json
{
  "success": true,
  "data": [
    {
      "id": "c1a2b3c4-d5e6-7f8a-9b0c-1d2e3f4a5b6c",
      "nip": "EMP-001",
      "name": "Demo Employee 001",
      "email": "employee001@example.invalid",
      "phone": "0000000000",
      "department": "Information Technology",
      "departmentId": "DEP-006",
      "position": "Fullstack Developer",
      "positionId": "POS-004",
      "joinDate": "2022-03-01",
      "status": "Tetap",
      "role": "employee",
      "avatar": "AP"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "totalRecords": 25,
    "totalPages": 3
  }
}
```

---

### 4.2 GET `/api/v1/employees/:id`
Retrieves comprehensive detail of a specific employee.

- **Access**: `admin`, `hr` (or self employee ID)
- **Response `200 OK`**:
```json
{
  "success": true,
  "data": {
    "id": "c1a2b3c4-d5e6-7f8a-9b0c-1d2e3f4a5b6c",
    "nip": "EMP-001",
    "name": "Demo Employee 001",
    "email": "employee001@example.invalid",
    "phone": "0000000000",
    "gender": "Laki-laki",
    "birthDate": "1990-01-01",
    "address": "Jl. Surya Kencana No. 45, Cikarang",
    "departmentId": "DEP-006",
    "department": "Information Technology",
    "positionId": "POS-004",
    "position": "Fullstack Developer",
    "joinDate": "2022-03-01",
    "status": "Tetap",
    "role": "employee",
    "managerName": "Demo Manager E",
    "emergencyContact": {
      "name": "Demo Contact A",
      "relation": "Istri",
      "phone": "0000000000"
    },
    "leaveQuota": {
      "annual": 8,
      "sick": 11,
      "special": 3
    }
  }
}
```

---

### 4.3 POST `/api/v1/employees`
Creates a new employee record.

- **Access**: `admin`, `hr`
- **Request Body**:
```json
{
  "name": "Demo Employee 005",
  "email": "employee005@example.invalid",
  "phone": "0000000000",
  "gender": "Laki-laki",
  "birthDate": "1990-01-01",
  "address": "Alamat contoh",
  "departmentId": "DEP-006",
  "positionId": "POS-004",
  "joinDate": "2026-01-10",
  "status": "Probation",
  "role": "employee",
  "emergencyContact": {
    "name": "Siti Hidayat",
    "relation": "Ibu",
    "phone": "0000000000"
  }
}
```

- **Response `201 Created`**:
```json
{
  "success": true,
  "data": {
    "id": "f9e8d7c6-b5a4-3f2e-1d0c-9b8a7f6e5d4c",
    "nip": "EMP-009",
    "name": "Demo Employee 005",
    "email": "employee005@example.invalid",
    "status": "Probation"
  },
  "message": "Data karyawan berhasil ditambahkan"
}
```

- **Response `400 Bad Request`**:
```json
{
  "success": false,
  "data": null,
  "message": "Validasi input gagal",
  "errors": [
    { "field": "email", "message": "Email wajib diisi dengan format valid" },
    { "field": "departmentId", "message": "Departemen tidak ditemukan" }
  ]
}
```

---

### 4.4 PUT `/api/v1/employees/:id`
Updates an existing employee record.

- **Access**: `admin`, `hr`
- **Request Body**: Partial or full fields to update.
- **Response `200 OK`**: Returns updated record.

---

### 4.5 DELETE `/api/v1/employees/:id`
Deletes or deactivates an employee.

- **Access**: `admin` only
- **Response `200 OK`**:
```json
{
  "success": true,
  "data": { "id": "f9e8d7c6-b5a4-3f2e-1d0c-9b8a7f6e5d4c" },
  "message": "Data karyawan berhasil dihapus"
}
```

---

## 5. Reference Data Endpoints

### 5.1 GET `/api/v1/departments`
- **Access**: Authenticated (`admin`, `hr`, `employee`)
- **Response `200 OK`**: Returns list of departments.

### 5.2 GET `/api/v1/positions`
- **Access**: Authenticated (`admin`, `hr`, `employee`)
- **Response `200 OK`**: Returns list of positions with base salaries.
