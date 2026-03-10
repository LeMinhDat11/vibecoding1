import { useState, useEffect, useMemo } from "react";

const API = "http://localhost:8000";

const MAJORS = ["CNTT", "KTPM", "HTTT", "ATTT", "KHMT"];

function api(path, opts = {}) {
  return fetch(API + path, { headers: { "Content-Type": "application/json" }, ...opts })
    .then(r => { if (!r.ok) return r.json().then(e => Promise.reject(e.detail || "Lỗi")); return r.status === 204 ? null : r.json(); });
}

const emptyStudent = { student_id: "", name: "", birth_year: "", major: "", gpa: "", class_id: "" };

function GPABadge({ gpa }) {
  const v = parseFloat(gpa);
  const color = v >= 3.6 ? "#00e5a0" : v >= 3.0 ? "#f5c842" : v >= 2.0 ? "#ff9444" : "#ff4d6d";
  return <span style={{ background: color + "22", color, border: `1px solid ${color}44`, borderRadius: 6, padding: "2px 10px", fontWeight: 700, fontSize: 13 }}>{v.toFixed(1)}</span>;
}

function Toast({ toast }) {
  if (!toast) return null;
  return <div style={{ position: "fixed", top: 76, right: 24, zIndex: 9999, background: toast.type === "error" ? "#2a0f16" : "#0f2a1e", border: `1px solid ${toast.type === "error" ? "#ff4d6d44" : "#00e5a044"}`, color: toast.type === "error" ? "#ff4d6d" : "#00e5a0", padding: "12px 22px", borderRadius: 10, fontWeight: 600, fontSize: 14 }}>{toast.msg}</div>;
}

export default function App() {
  const [page, setPage] = useState("list");
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [stats, setStats] = useState(null);
  const [form, setForm] = useState(emptyStudent);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");
  const [errors, setErrors] = useState({});
  const [toast, setToast] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [loading, setLoading] = useState(false);

  const showToast = (msg, type = "success") => { setToast({ msg, type }); setTimeout(() => setToast(null), 2500); };

  const loadStudents = (q = "") => api(`/students${q ? `?search=${encodeURIComponent(q)}` : ""}`).then(setStudents);
  const loadClasses = () => api("/classes").then(setClasses);
  const loadStats = () => api("/students/stats").then(setStats);

  useEffect(() => { loadStudents(); loadClasses(); }, []);
  useEffect(() => { if (page === "stats") loadStats(); }, [page]);

  const validate = (f) => {
    const e = {};
    if (!f.student_id.trim()) e.student_id = "Bắt buộc";
    if (!f.name.trim()) e.name = "Bắt buộc";
    if (!f.birth_year || +f.birth_year < 1990 || +f.birth_year > 2010) e.birth_year = "Năm 1990–2010";
    if (!f.major) e.major = "Bắt buộc";
    if (f.gpa === "" || +f.gpa < 0 || +f.gpa > 4) e.gpa = "GPA: 0.0–4.0";
    if (!f.class_id) e.class_id = "Bắt buộc";
    return e;
  };

  const handleAdd = async () => {
    const e = validate(form); if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true);
    try {
      await api("/students", { method: "POST", body: JSON.stringify({ ...form, birth_year: +form.birth_year, gpa: +form.gpa }) });
      await loadStudents(); setForm(emptyStudent); setErrors({}); setPage("list");
      showToast("Thêm sinh viên thành công!");
    } catch (err) { showToast(err, "error"); } finally { setLoading(false); }
  };

  const handleUpdate = async () => {
    const e = validate(form); if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true);
    try {
      await api(`/students/${editId}`, { method: "PUT", body: JSON.stringify({ ...form, birth_year: +form.birth_year, gpa: +form.gpa }) });
      await loadStudents(); setForm(emptyStudent); setErrors({}); setEditId(null); setPage("list");
      showToast("Cập nhật thành công!");
    } catch (err) { showToast(err, "error"); } finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    await api(`/students/${id}`, { method: "DELETE" });
    await loadStudents(); setDeleteConfirm(null); showToast("Đã xóa sinh viên.", "error");
  };

  const handleEdit = (s) => { setForm({ ...s, birth_year: String(s.birth_year), gpa: String(s.gpa) }); setEditId(s.student_id); setPage("edit"); };

  const handleSearch = (v) => { setSearch(v); loadStudents(v); };

  const exportCSV = () => window.open(`${API}/students/export`, "_blank");

  const getClassName = (cid) => classes.find(c => c.class_id === cid)?.class_name || cid;

  const navItems = [
    { id: "list", label: "📋 Sinh viên" },
    { id: "add", label: "➕ Thêm mới" },
    { id: "classes", label: "🏫 Lớp học" },
    { id: "stats", label: "📊 Thống kê" },
  ];

  const Field = ({ label, name, type = "text", options }) => (
    <div style={{ marginBottom: 18 }}>
      <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#8b9bb4", marginBottom: 6, letterSpacing: 1, textTransform: "uppercase" }}>{label}</label>
      {options ? (
        <select value={form[name]} onChange={e => setForm({ ...form, [name]: e.target.value })}
          style={{ width: "100%", padding: "10px 14px", background: "#151f2e", border: `1.5px solid ${errors[name] ? "#ff4d6d" : "#1e2d42"}`, borderRadius: 8, color: "#e8eef7", fontSize: 14, outline: "none" }}>
          <option value="">-- Chọn --</option>
          {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      ) : (
        <input type={type} value={form[name]} onChange={e => setForm({ ...form, [name]: e.target.value })}
          style={{ width: "100%", padding: "10px 14px", background: "#151f2e", border: `1.5px solid ${errors[name] ? "#ff4d6d" : "#1e2d42"}`, borderRadius: 8, color: "#e8eef7", fontSize: 14, outline: "none", boxSizing: "border-box" }} />
      )}
      {errors[name] && <div style={{ color: "#ff4d6d", fontSize: 11, marginTop: 4 }}>{errors[name]}</div>}
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: "#0b1220", color: "#e8eef7", fontFamily: "'DM Sans','Segoe UI',sans-serif" }}>
      {/* Header */}
      <div style={{ background: "#0f1f36", borderBottom: "1px solid #1a2a40", padding: "0 32px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", alignItems: "center", gap: 32, height: 64 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 22 }}>🎓</span>
            <span style={{ fontWeight: 800, fontSize: 17 }}>StudentMS</span>
          </div>
          <nav style={{ display: "flex", gap: 4 }}>
            {navItems.map(n => (
              <button key={n.id} onClick={() => { setPage(n.id); setErrors({}); setForm(emptyStudent); }}
                style={{ padding: "8px 16px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 600, background: page === n.id ? "#1a3050" : "transparent", color: page === n.id ? "#4da6ff" : "#7a8fa8" }}>
                {n.label}
              </button>
            ))}
          </nav>
          <div style={{ marginLeft: "auto" }}>
            <button onClick={exportCSV} style={{ padding: "8px 18px", background: "#00e5a022", color: "#00e5a0", border: "1px solid #00e5a044", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 700 }}>⬇ Export CSV</button>
          </div>
        </div>
      </div>

      <Toast toast={toast} />

      {/* Delete Modal */}
      {deleteConfirm && (
        <div style={{ position: "fixed", inset: 0, background: "#000000bb", zIndex: 9998, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ background: "#0f1f36", border: "1px solid #1a2a40", borderRadius: 16, padding: 32, maxWidth: 360, textAlign: "center" }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>⚠️</div>
            <div style={{ fontWeight: 700, marginBottom: 8 }}>Xác nhận xóa</div>
            <div style={{ color: "#7a8fa8", fontSize: 14, marginBottom: 24 }}>Xóa sinh viên <strong style={{ color: "#e8eef7" }}>{deleteConfirm.name}</strong>?</div>
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button onClick={() => setDeleteConfirm(null)} style={{ padding: "10px 22px", background: "#1a2a40", color: "#e8eef7", border: "none", borderRadius: 8, cursor: "pointer", fontWeight: 600 }}>Hủy</button>
              <button onClick={() => handleDelete(deleteConfirm.student_id)} style={{ padding: "10px 22px", background: "#ff4d6d22", color: "#ff4d6d", border: "1px solid #ff4d6d44", borderRadius: 8, cursor: "pointer", fontWeight: 700 }}>Xóa</button>
            </div>
          </div>
        </div>
      )}

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: 32 }}>
        {/* LIST */}
        {page === "list" && (
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
              <div>
                <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>Danh sách sinh viên</h1>
                <div style={{ color: "#4da6ff", fontSize: 13, marginTop: 4 }}>{students.length} sinh viên</div>
              </div>
              <div style={{ position: "relative" }}>
                <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#4a5f78" }}>🔍</span>
                <input placeholder="Tìm theo tên..." value={search} onChange={e => handleSearch(e.target.value)}
                  style={{ padding: "10px 14px 10px 36px", background: "#0f1f36", border: "1.5px solid #1a2a40", borderRadius: 10, color: "#e8eef7", fontSize: 14, outline: "none", width: 260 }} />
              </div>
            </div>
            <div style={{ background: "#0f1f36", borderRadius: 14, border: "1px solid #1a2a40", overflow: "hidden" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#0b1727", borderBottom: "1px solid #1a2a40" }}>
                    {["Mã SV", "Họ tên", "Năm sinh", "Ngành", "Lớp", "GPA", "Thao tác"].map(h => (
                      <th key={h} style={{ padding: "13px 16px", textAlign: "left", fontSize: 11, fontWeight: 700, color: "#4a5f78", letterSpacing: 1, textTransform: "uppercase" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {students.length === 0 ? (
                    <tr><td colSpan={7} style={{ textAlign: "center", padding: 48, color: "#4a5f78" }}>Không có sinh viên nào</td></tr>
                  ) : students.map(s => (
                    <tr key={s.student_id} style={{ borderBottom: "1px solid #1a2a3055" }}
                      onMouseEnter={e => e.currentTarget.style.background = "#131f30"}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                      <td style={{ padding: "13px 16px", fontWeight: 700, color: "#4da6ff", fontSize: 13 }}>{s.student_id}</td>
                      <td style={{ padding: "13px 16px", fontWeight: 600 }}>{s.name}</td>
                      <td style={{ padding: "13px 16px", color: "#7a8fa8" }}>{s.birth_year}</td>
                      <td style={{ padding: "13px 16px" }}><span style={{ background: "#1a2a4055", color: "#8bb8ff", borderRadius: 6, padding: "2px 10px", fontSize: 12, fontWeight: 600 }}>{s.major}</span></td>
                      <td style={{ padding: "13px 16px", color: "#7a8fa8", fontSize: 13 }}>{getClassName(s.class_id)}</td>
                      <td style={{ padding: "13px 16px" }}><GPABadge gpa={s.gpa} /></td>
                      <td style={{ padding: "13px 16px" }}>
                        <div style={{ display: "flex", gap: 8 }}>
                          <button onClick={() => handleEdit(s)} style={{ padding: "6px 14px", background: "#1a3050", color: "#4da6ff", border: "1px solid #1e3a5f", borderRadius: 7, cursor: "pointer", fontSize: 12, fontWeight: 700 }}>✏️ Sửa</button>
                          <button onClick={() => setDeleteConfirm(s)} style={{ padding: "6px 14px", background: "#2a0f16", color: "#ff4d6d", border: "1px solid #3a1520", borderRadius: 7, cursor: "pointer", fontSize: 12, fontWeight: 700 }}>🗑 Xóa</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ADD / EDIT */}
        {(page === "add" || page === "edit") && (
          <div style={{ maxWidth: 540 }}>
            <h1 style={{ margin: "0 0 24px", fontSize: 22, fontWeight: 800 }}>{page === "add" ? "➕ Thêm sinh viên" : "✏️ Chỉnh sửa sinh viên"}</h1>
            <div style={{ background: "#0f1f36", borderRadius: 16, border: "1px solid #1a2a40", padding: 32 }}>
              <Field label="Mã sinh viên" name="student_id" />
              <Field label="Họ tên" name="name" />
              <Field label="Năm sinh" name="birth_year" type="number" />
              <Field label="Ngành học" name="major" options={MAJORS.map(m => ({ value: m, label: m }))} />
              <Field label="Lớp" name="class_id" options={classes.map(c => ({ value: c.class_id, label: `${c.class_id} — ${c.class_name}` }))} />
              <Field label="GPA (0.0–4.0)" name="gpa" type="number" />
              <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
                <button onClick={page === "add" ? handleAdd : handleUpdate} disabled={loading}
                  style={{ flex: 1, padding: 13, background: "linear-gradient(135deg,#2563eb,#4da6ff)", color: "#fff", border: "none", borderRadius: 10, cursor: "pointer", fontWeight: 800, fontSize: 15, opacity: loading ? 0.7 : 1 }}>
                  {loading ? "Đang lưu..." : page === "add" ? "Add Student" : "Cập nhật"}
                </button>
                <button onClick={() => { setPage("list"); setErrors({}); setForm(emptyStudent); }}
                  style={{ padding: "13px 20px", background: "#1a2a40", color: "#7a8fa8", border: "none", borderRadius: 10, cursor: "pointer", fontWeight: 600 }}>Hủy</button>
              </div>
            </div>
          </div>
        )}

        {/* CLASSES */}
        {page === "classes" && (
          <div>
            <h1 style={{ margin: "0 0 24px", fontSize: 22, fontWeight: 800 }}>🏫 Danh sách lớp học</h1>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: 16 }}>
              {classes.map(c => {
                const count = students.filter(s => s.class_id === c.class_id).length;
                return (
                  <div key={c.class_id} style={{ background: "#0f1f36", border: "1px solid #1a2a40", borderRadius: 14, padding: 24 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                      <span style={{ background: "#1a3050", color: "#4da6ff", borderRadius: 8, padding: "4px 12px", fontWeight: 800, fontSize: 13 }}>{c.class_id}</span>
                      <span style={{ background: "#00e5a022", color: "#00e5a0", borderRadius: 8, padding: "4px 12px", fontWeight: 700, fontSize: 13 }}>{count} SV</span>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>{c.class_name}</div>
                    <div style={{ color: "#4a5f78", fontSize: 13 }}>👤 Cố vấn: <span style={{ color: "#8bb8ff" }}>{c.advisor}</span></div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* STATS */}
        {page === "stats" && stats && (
          <div>
            <h1 style={{ margin: "0 0 24px", fontSize: 22, fontWeight: 800 }}>📊 Thống kê</h1>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16, marginBottom: 32 }}>
              {[
                { label: "Tổng sinh viên", value: stats.total, color: "#4da6ff", icon: "👨‍🎓" },
                { label: "GPA trung bình", value: stats.avg_gpa, color: "#00e5a0", icon: "📈" },
                { label: "Số ngành học", value: Object.keys(stats.by_major).length, color: "#f5c842", icon: "🏛" },
              ].map(s => (
                <div key={s.label} style={{ background: "#0f1f36", border: `1px solid ${s.color}33`, borderRadius: 14, padding: 28 }}>
                  <div style={{ fontSize: 28, marginBottom: 8 }}>{s.icon}</div>
                  <div style={{ fontSize: 32, fontWeight: 900, color: s.color }}>{s.value}</div>
                  <div style={{ color: "#4a5f78", fontSize: 14, marginTop: 4 }}>{s.label}</div>
                </div>
              ))}
            </div>
            <h2 style={{ fontWeight: 800, fontSize: 15, marginBottom: 16, color: "#7a8fa8" }}>SINH VIÊN THEO NGÀNH</h2>
            <div style={{ background: "#0f1f36", borderRadius: 14, border: "1px solid #1a2a40", padding: 24 }}>
              {Object.entries(stats.by_major).sort((a, b) => b[1] - a[1]).map(([major, count]) => {
                const pct = Math.round((count / stats.total) * 100);
                return (
                  <div key={major} style={{ marginBottom: 18 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 7 }}>
                      <span style={{ fontWeight: 700 }}>{major}</span>
                      <span style={{ color: "#4da6ff", fontWeight: 700 }}>{count} SV ({pct}%)</span>
                    </div>
                    <div style={{ background: "#1a2a40", borderRadius: 999, height: 8 }}>
                      <div style={{ width: `${pct}%`, height: "100%", background: "linear-gradient(90deg,#2563eb,#4da6ff)", borderRadius: 999 }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
