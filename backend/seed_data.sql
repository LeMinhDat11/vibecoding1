-- ============================================
-- SEED DATA — Hệ thống quản lý sinh viên
-- ============================================

-- Xóa dữ liệu cũ nếu có
DELETE FROM students;
DELETE FROM classes;

-- ============================================
-- BẢNG CLASSES
-- ============================================
INSERT INTO classes (class_id, class_name, advisor) VALUES
('C01', 'Khoa học máy tính 1',     'Nguyễn Văn An'),
('C02', 'Khoa học máy tính 2',     'Trần Thị Bình'),
('C03', 'Kỹ thuật phần mềm 1',     'Lê Văn Cường'),
('C04', 'Kỹ thuật phần mềm 2',     'Phạm Thị Dung'),
('C05', 'Hệ thống thông tin 1',    'Hoàng Văn Em'),
('C06', 'An toàn thông tin 1',     'Vũ Thị Phương');

-- ============================================
-- BẢNG STUDENTS (20 sinh viên)
-- ============================================
INSERT INTO students (student_id, name, birth_year, major, gpa, class_id) VALUES
('SV001', 'Nguyễn Minh Tuấn',    2002, 'CNTT',  3.50, 'C01'),
('SV002', 'Trần Thị Hoa',        2003, 'KTPM',  3.80, 'C03'),
('SV003', 'Lê Quốc Bảo',         2002, 'CNTT',  2.90, 'C01'),
('SV004', 'Phạm Thu Hằng',       2003, 'HTTT',  3.20, 'C05'),
('SV005', 'Hoàng Đức Anh',       2001, 'KTPM',  3.65, 'C03'),
('SV006', 'Vũ Ngọc Linh',        2002, 'ATTT',  3.40, 'C06'),
('SV007', 'Đặng Văn Hùng',       2003, 'CNTT',  2.75, 'C02'),
('SV008', 'Bùi Thị Mai',         2002, 'HTTT',  3.55, 'C05'),
('SV009', 'Ngô Thanh Tùng',      2001, 'KTPM',  3.90, 'C04'),
('SV010', 'Đinh Thị Lan',        2003, 'CNTT',  3.10, 'C01'),
('SV011', 'Trịnh Văn Khoa',      2002, 'ATTT',  3.70, 'C06'),
('SV012', 'Lương Thị Nhung',     2003, 'HTTT',  2.60, 'C05'),
('SV013', 'Phan Đình Sơn',       2001, 'CNTT',  3.85, 'C02'),
('SV014', 'Hà Thị Thu',          2002, 'KTPM',  3.30, 'C04'),
('SV015', 'Cao Văn Dũng',        2003, 'ATTT',  2.80, 'C06'),
('SV016', 'Đỗ Thị Hương',        2002, 'CNTT',  3.60, 'C02'),
('SV017', 'Lý Văn Minh',         2001, 'HTTT',  3.45, 'C05'),
('SV018', 'Trần Ngọc Ánh',       2003, 'KTPM',  3.75, 'C03'),
('SV019', 'Nguyễn Thị Kim',      2002, 'CNTT',  3.15, 'C01'),
('SV020', 'Võ Trung Hiếu',       2001, 'ATTT',  3.95, 'C06');
