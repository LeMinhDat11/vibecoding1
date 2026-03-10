# 🎓 Hệ Thống Quản Lý Sinh Viên

## Thông Tin Cá Nhân

| Mục | Thông tin |
|-----|-----------|
| **Họ và tên** | [Họ Tên Của Bạn] |
| **MSSV** | [Mã số sinh viên] |
| **Lớp** | [Tên lớp] |
| **Email** | [email@example.com] |

---

## 📦 Tech Stack

| Layer | Công nghệ |
|-------|-----------|
| **Frontend** | React JS (Vite) |
| **Backend** | FastAPI (Python) |
| **Database** | SQLite |
| **ORM** | SQLAlchemy |
| **Styling** | CSS-in-JS / Tailwind |

---

## 🛠 Tools Sử Dụng

| Tool | Mục đích |
|------|----------|
| **Claude AI (claude.ai)** | Vibe Coding — sinh toàn bộ source code qua prompt |
| **Cursor** | IDE AI-powered, hỗ trợ chỉnh sửa code |
| **GitHub** | Quản lý phiên bản (version control) |
| **Postman** | Test API |
| **VS Code** | Xem và chỉnh sửa nhỏ |

---

## 📁 Cấu Trúc Project

```
student-management/
├── backend/
│   ├── main.py              # FastAPI app, routes
│   ├── models.py            # SQLAlchemy models
│   ├── database.py          # DB connection & session
│   ├── schemas.py           # Pydantic schemas
│   └── requirements.txt     # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── App.jsx          # Main app component
│   │   ├── pages/
│   │   │   ├── StudentList.jsx
│   │   │   ├── StudentForm.jsx
│   │   │   ├── ClassList.jsx
│   │   │   └── Statistics.jsx
│   │   └── api/
│   │       └── client.js    # API calls
│   └── package.json
├── data/
│   ├── seed_data.sql        # SQL seed data
│   └── seed_data.csv        # CSV seed data
└── README.md
```

---

## 🚀 Hướng Dẫn Chạy

### Backend (FastAPI)
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
# API chạy tại: http://localhost:8000
# Docs tại: http://localhost:8000/docs
```

### Frontend (React)
```bash
cd frontend
npm install
npm run dev
# Web chạy tại: http://localhost:5173
```

---

## 📋 Tính Năng

### Phần 1 — MVP
- [x] Xem danh sách sinh viên
- [x] Thêm sinh viên mới
- [x] Sửa thông tin sinh viên
- [x] Xóa sinh viên

### Phần 2 — Mở Rộng
- [x] Quản lý lớp học (Class table)
- [x] Sinh viên gắn với lớp (class_id)
- [x] Tìm kiếm sinh viên theo tên
- [x] Thống kê: tổng SV, GPA TB, SV theo ngành
- [x] Xuất dữ liệu ra file CSV

---

## 📝 Log Quá Trình Thực Hiện

### ✅ Phiên 1 — Xây dựng MVP (Phần 1)

**Ngày:** [DD/MM/YYYY]

**Prompt sử dụng:**
```
Create a simple student management web app.
Features: Add student, Edit student, Delete student, List students
Student fields: student_id, name, birth_year, major, gpa
Use SQLite database.
Create a clean UI with a table and a form.
Tech stack: React + FastAPI
```

**Kết quả:**
- AI tạo backend FastAPI với SQLite
- API endpoints: GET/POST/PUT/DELETE `/students`
- Frontend React với 2 trang: danh sách và form thêm mới
- CRUD hoạt động đầy đủ

**Vấn đề gặp phải:**
- CORS chưa được cấu hình → thêm `CORSMiddleware` vào FastAPI
- Form validation phía frontend chưa đủ → bổ sung thêm

---

### ✅ Phiên 2 — Mở Rộng Chức Năng (Phần 2)

**Ngày:** [DD/MM/YYYY]

**Prompt sử dụng:**
```
Modify the existing student management system.
New requirements:
1. Add a Class table: class_id, class_name, advisor
2. Each student belongs to a class (add class_id foreign key)
3. Add search by student name
4. Add statistics: total students, average GPA, students by major
5. Add export to CSV feature
```

**Kết quả:**
- Thêm bảng `classes` vào database
- Cập nhật bảng `students` với cột `class_id` (FK)
- Thêm API `/classes` CRUD
- Thêm endpoint tìm kiếm `GET /students?search=name`
- Thêm endpoint thống kê `GET /students/stats`
- Thêm nút Export CSV trên frontend

**Vấn đề gặp phải:**
- Migration SQLite không tự động → tạo lại DB với schema mới
- Dropdown lớp học trong form cần fetch từ API trước khi render

---

## 🗄 Database Schema

```sql
CREATE TABLE classes (
    class_id   TEXT PRIMARY KEY,
    class_name TEXT NOT NULL,
    advisor    TEXT NOT NULL
);

CREATE TABLE students (
    student_id TEXT PRIMARY KEY,
    name       TEXT NOT NULL,
    birth_year INTEGER NOT NULL,
    major      TEXT NOT NULL,
    gpa        REAL NOT NULL,
    class_id   TEXT,
    FOREIGN KEY (class_id) REFERENCES classes(class_id)
);
```

---

## 📸 Screenshots

> *(Thêm ảnh chụp màn hình vào đây sau khi chạy ứng dụng)*

| Trang | Mô tả |
|-------|-------|
| Danh sách sinh viên | Bảng với filter, search, export |
| Form thêm/sửa | Validation đầy đủ |
| Thống kê | Biểu đồ GPA, ngành học |
| Quản lý lớp | Danh sách lớp với số sinh viên |
