import { useState, useEffect } from "react";

const STORAGE_KEY = "sms_students";

const initialStudents = [
  { id: 1, name: "Aria Chen", roll: "CS-001", grade: "A", email: "aria@uni.edu", course: "Computer Science", year: "3rd" },
  { id: 2, name: "Marcus Webb", roll: "MA-042", grade: "B+", email: "marcus@uni.edu", course: "Mathematics", year: "2nd" },
  { id: 3, name: "Priya Nair", roll: "PH-017", grade: "A+", email: "priya@uni.edu", course: "Physics", year: "4th" },
];

const gradeOptions = ["A+", "A", "A-", "B+", "B", "B-", "C+", "C", "C-", "D", "F"];
const yearOptions = ["1st", "2nd", "3rd", "4th", "5th"];

const emptyForm = { name: "", roll: "", grade: "A", email: "", course: "", year: "1st" };

function validate(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = "Name is required";
  if (!form.roll.trim()) errors.roll = "Roll number is required";
  if (!form.email.trim()) errors.email = "Email is required";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = "Invalid email format";
  if (!form.course.trim()) errors.course = "Course is required";
  return errors;
}

export default function App() {
  const [students, setStudents] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : initialStudents;
    } catch { return initialStudents; }
  });
  const [view, setView] = useState("list"); // list | add | edit | detail
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(students)); } catch {}
  }, [students]);

  useEffect(() => {
    if (toast) { const t = setTimeout(() => setToast(null), 2800); return () => clearTimeout(t); }
  }, [toast]);

  const showToast = (msg, type = "success") => setToast({ msg, type });

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.roll.toLowerCase().includes(search.toLowerCase()) ||
    s.course.toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => { setForm(emptyForm); setErrors({}); setView("add"); };
  const openEdit = (s) => { setForm({ ...s }); setErrors({}); setSelected(s); setView("edit"); };
  const openDetail = (s) => { setSelected(s); setView("detail"); };

  const handleSubmit = () => {
    const errs = validate(form);
    if (Object.keys(errs).length) { setErrors(errs); return; }
    if (view === "add") {
      const rollExists = students.some(s => s.roll.toLowerCase() === form.roll.toLowerCase());
      if (rollExists) { setErrors({ roll: "Roll number already exists" }); return; }
      setStudents(prev => [...prev, { ...form, id: Date.now() }]);
      showToast("Student added successfully");
    } else {
      const rollExists = students.some(s => s.roll.toLowerCase() === form.roll.toLowerCase() && s.id !== selected.id);
      if (rollExists) { setErrors({ roll: "Roll number already exists" }); return; }
      setStudents(prev => prev.map(s => s.id === selected.id ? { ...form, id: s.id } : s));
      showToast("Student updated successfully");
    }
    setView("list");
  };

  const handleDelete = (id) => {
    setStudents(prev => prev.filter(s => s.id !== id));
    setDeleteConfirm(null);
    showToast("Student removed", "error");
    if (view === "detail") setView("list");
  };

  const gradeColor = (g) => {
    if (g.startsWith("A")) return "#2d6a4f";
    if (g.startsWith("B")) return "#1d6fa4";
    if (g.startsWith("C")) return "#b5840a";
    return "#b5340a";
  };

  const Field = ({ label, id, value, onChange, error, type = "text", children }) => (
    <div style={{ marginBottom: 20 }}>
      <label style={{ display: "block", fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "#888", marginBottom: 6, fontFamily: "'DM Sans', sans-serif" }}>{label}</label>
      {children || (
        <input
          type={type}
          value={value}
          onChange={e => { onChange(e.target.value); setErrors(prev => ({ ...prev, [id]: undefined })); }}
          style={{
            width: "100%", boxSizing: "border-box", padding: "10px 14px",
            background: error ? "#fff5f5" : "#fff",
            border: `1.5px solid ${error ? "#e07070" : "#e0ddd8"}`,
            borderRadius: 8, fontSize: 14, fontFamily: "'DM Sans', sans-serif",
            color: "#2a2825", outline: "none", transition: "border 0.15s",
          }}
          onFocus={e => e.target.style.borderColor = error ? "#e07070" : "#b0a898"}
          onBlur={e => e.target.style.borderColor = error ? "#e07070" : "#e0ddd8"}
        />
      )}
      {error && <p style={{ margin: "4px 0 0", fontSize: 12, color: "#c0504d", fontFamily: "'DM Sans', sans-serif" }}>{error}</p>}
    </div>
  );

  const Select = ({ value, onChange, options }) => (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      style={{
        width: "100%", padding: "10px 14px", background: "#fff",
        border: "1.5px solid #e0ddd8", borderRadius: 8,
        fontSize: 14, fontFamily: "'DM Sans', sans-serif", color: "#2a2825",
        outline: "none", cursor: "pointer",
      }}
    >
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  );

  const Btn = ({ children, onClick, variant = "primary", small }) => {
    const styles = {
      primary: { bg: "#2a2825", color: "#f5f3ef", border: "none" },
      ghost: { bg: "transparent", color: "#666", border: "1.5px solid #e0ddd8" },
      danger: { bg: "transparent", color: "#c0504d", border: "1.5px solid #e0b8b8" },
    };
    const s = styles[variant];
    return (
      <button
        onClick={onClick}
        style={{
          background: s.bg, color: s.color, border: s.border,
          padding: small ? "7px 14px" : "10px 20px",
          borderRadius: 8, fontSize: small ? 12 : 14,
          fontFamily: "'DM Sans', sans-serif", fontWeight: 500,
          cursor: "pointer", transition: "opacity 0.15s",
        }}
        onMouseEnter={e => e.currentTarget.style.opacity = "0.8"}
        onMouseLeave={e => e.currentTarget.style.opacity = "1"}
      >{children}</button>
    );
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f5f3ef", fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=DM+Serif+Display&display=swap');*{box-sizing:border-box}input:focus,select:focus{outline:none}`}</style>

      {/* Header */}
      <header style={{ background: "#f5f3ef", borderBottom: "1px solid #e8e4de", padding: "0 40px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 32, height: 32, background: "#2a2825", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ color: "#f5f3ef", fontSize: 16 }}>✦</span>
          </div>
          <span style={{ fontFamily: "'DM Serif Display', serif", fontSize: 20, color: "#2a2825", letterSpacing: "-0.02em" }}>Academia</span>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {["list", "add"].map(v => (
            <button key={v} onClick={() => v === "list" ? setView("list") : openAdd()}
              style={{ padding: "7px 16px", borderRadius: 7, border: "none", background: (view === v || (v === "add" && view === "add")) ? "#2a2825" : "transparent", color: (view === v || (v === "add" && view === "add")) ? "#f5f3ef" : "#888", fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "'DM Sans', sans-serif" }}>
              {v === "list" ? "Students" : "+ Add Student"}
            </button>
          ))}
        </div>
      </header>

      <main style={{ maxWidth: 900, margin: "0 auto", padding: "40px 20px" }}>

        {/* LIST VIEW */}
        {view === "list" && (
          <div>
            <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 28 }}>
              <div>
                <p style={{ margin: 0, fontSize: 12, color: "#aaa", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 4 }}>Management System</p>
                <h1 style={{ margin: 0, fontFamily: "'DM Serif Display', serif", fontSize: 32, color: "#2a2825", letterSpacing: "-0.03em" }}>Students</h1>
              </div>
              <span style={{ fontSize: 13, color: "#aaa", paddingBottom: 6 }}>{students.length} enrolled</span>
            </div>

            {/* Search */}
            <div style={{ position: "relative", marginBottom: 28 }}>
              <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#bbb", fontSize: 15 }}>⌕</span>
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search by name, roll, or course..."
                style={{ width: "100%", padding: "11px 14px 11px 38px", background: "#fff", border: "1.5px solid #e0ddd8", borderRadius: 10, fontSize: 14, color: "#2a2825", fontFamily: "'DM Sans', sans-serif", outline: "none" }}
              />
              {search && <button onClick={() => setSearch("")} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#bbb", fontSize: 18, lineHeight: 1 }}>×</button>}
            </div>

            {filtered.length === 0 ? (
              <div style={{ textAlign: "center", padding: "80px 0", color: "#bbb" }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>◎</div>
                <p style={{ fontSize: 15 }}>{search ? "No students match your search" : "No students yet"}</p>
                {!search && <Btn onClick={openAdd}>Add First Student</Btn>}
              </div>
            ) : (
              <div style={{ display: "grid", gap: 10 }}>
                {/* Table Header */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 100px 120px 80px 80px", gap: 16, padding: "0 20px", marginBottom: 4 }}>
                  {["Student", "Roll No.", "Course", "Year", "Grade"].map(h => (
                    <span key={h} style={{ fontSize: 11, fontWeight: 600, color: "#aaa", letterSpacing: "0.08em", textTransform: "uppercase" }}>{h}</span>
                  ))}
                </div>
                {filtered.map(s => (
                  <div key={s.id}
                    onClick={() => openDetail(s)}
                    style={{
                      background: "#fff", borderRadius: 12, padding: "16px 20px",
                      border: "1.5px solid #ece9e3", cursor: "pointer",
                      display: "grid", gridTemplateColumns: "1fr 100px 120px 80px 80px",
                      gap: 16, alignItems: "center", transition: "border-color 0.15s, transform 0.1s",
                    }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = "#c8c0b4"; e.currentTarget.style.transform = "translateY(-1px)"; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = "#ece9e3"; e.currentTarget.style.transform = "translateY(0)"; }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{ width: 36, height: 36, borderRadius: "50%", background: "#f0ede7", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 600, color: "#2a2825", flexShrink: 0 }}>
                        {s.name.charAt(0)}
                      </div>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 500, color: "#2a2825" }}>{s.name}</div>
                        <div style={{ fontSize: 12, color: "#aaa" }}>{s.email}</div>
                      </div>
                    </div>
                    <span style={{ fontSize: 13, color: "#666", fontWeight: 500 }}>{s.roll}</span>
                    <span style={{ fontSize: 13, color: "#666" }}>{s.course}</span>
                    <span style={{ fontSize: 13, color: "#888" }}>{s.year}</span>
                    <span style={{ fontSize: 13, fontWeight: 600, color: gradeColor(s.grade) }}>{s.grade}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ADD / EDIT VIEW */}
        {(view === "add" || view === "edit") && (
          <div>
            <div style={{ marginBottom: 32 }}>
              <button onClick={() => setView("list")} style={{ background: "none", border: "none", cursor: "pointer", color: "#aaa", fontSize: 13, padding: 0, display: "flex", alignItems: "center", gap: 6, marginBottom: 16, fontFamily: "'DM Sans', sans-serif" }}>
                ← Back to students
              </button>
              <h1 style={{ margin: 0, fontFamily: "'DM Serif Display', serif", fontSize: 28, color: "#2a2825", letterSpacing: "-0.03em" }}>
                {view === "add" ? "New Student" : "Edit Student"}
              </h1>
            </div>

            <div style={{ background: "#fff", borderRadius: 16, padding: 32, border: "1.5px solid #ece9e3", maxWidth: 560 }}>
              <Field label="Full Name" id="name" value={form.name} onChange={v => setForm(p => ({ ...p, name: v }))} error={errors.name} />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <Field label="Roll Number" id="roll" value={form.roll} onChange={v => setForm(p => ({ ...p, roll: v }))} error={errors.roll} />
                <Field label="Email" id="email" value={form.email} type="email" onChange={v => setForm(p => ({ ...p, email: v }))} error={errors.email} />
              </div>
              <Field label="Course" id="course" value={form.course} onChange={v => setForm(p => ({ ...p, course: v }))} error={errors.course} />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <Field label="Year" id="year" error={errors.year}>
                  <Select value={form.year} onChange={v => setForm(p => ({ ...p, year: v }))} options={yearOptions} />
                </Field>
                <Field label="Grade" id="grade" error={errors.grade}>
                  <Select value={form.grade} onChange={v => setForm(p => ({ ...p, grade: v }))} options={gradeOptions} />
                </Field>
              </div>
              <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
                <Btn onClick={handleSubmit}>{view === "add" ? "Add Student" : "Save Changes"}</Btn>
                <Btn variant="ghost" onClick={() => setView("list")}>Cancel</Btn>
              </div>
            </div>
          </div>
        )}

        {/* DETAIL VIEW */}
        {view === "detail" && selected && (
          <div>
            <button onClick={() => setView("list")} style={{ background: "none", border: "none", cursor: "pointer", color: "#aaa", fontSize: 13, padding: 0, display: "flex", alignItems: "center", gap: 6, marginBottom: 24, fontFamily: "'DM Sans', sans-serif" }}>
              ← Back to students
            </button>
            <div style={{ background: "#fff", borderRadius: 16, border: "1.5px solid #ece9e3", overflow: "hidden" }}>
              <div style={{ padding: "32px 32px 24px", borderBottom: "1px solid #ece9e3", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                  <div style={{ width: 56, height: 56, borderRadius: "50%", background: "#f0ede7", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, fontWeight: 600, color: "#2a2825" }}>
                    {selected.name.charAt(0)}
                  </div>
                  <div>
                    <h2 style={{ margin: 0, fontFamily: "'DM Serif Display', serif", fontSize: 24, color: "#2a2825", letterSpacing: "-0.02em" }}>{selected.name}</h2>
                    <p style={{ margin: "2px 0 0", fontSize: 13, color: "#aaa" }}>{selected.email}</p>
                  </div>
                </div>
                <span style={{ fontSize: 22, fontWeight: 700, color: gradeColor(selected.grade), letterSpacing: "-0.02em" }}>{selected.grade}</span>
              </div>
              <div style={{ padding: 32, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 24 }}>
                {[["Roll Number", selected.roll], ["Course", selected.course], ["Year", selected.year]].map(([label, value]) => (
                  <div key={label}>
                    <p style={{ margin: "0 0 4px", fontSize: 11, fontWeight: 600, color: "#bbb", letterSpacing: "0.08em", textTransform: "uppercase" }}>{label}</p>
                    <p style={{ margin: 0, fontSize: 15, color: "#2a2825", fontWeight: 500 }}>{value}</p>
                  </div>
                ))}
              </div>
              <div style={{ padding: "0 32px 32px", display: "flex", gap: 10 }}>
                <Btn onClick={() => openEdit(selected)}>Edit</Btn>
                <Btn variant="danger" onClick={() => setDeleteConfirm(selected)}>Remove Student</Btn>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Delete Confirm Modal */}
      {deleteConfirm && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.2)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}>
          <div style={{ background: "#fff", borderRadius: 16, padding: 32, maxWidth: 360, width: "90%", boxShadow: "0 20px 60px rgba(0,0,0,0.12)" }}>
            <h3 style={{ margin: "0 0 8px", fontFamily: "'DM Serif Display', serif", fontSize: 20, color: "#2a2825" }}>Remove Student?</h3>
            <p style={{ margin: "0 0 24px", fontSize: 14, color: "#888", lineHeight: 1.5 }}>This will permanently remove <strong style={{ color: "#2a2825" }}>{deleteConfirm.name}</strong> from the system.</p>
            <div style={{ display: "flex", gap: 10 }}>
              <Btn variant="danger" onClick={() => handleDelete(deleteConfirm.id)}>Yes, Remove</Btn>
              <Btn variant="ghost" onClick={() => setDeleteConfirm(null)}>Cancel</Btn>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", bottom: 28, left: "50%", transform: "translateX(-50%)",
          background: toast.type === "error" ? "#2a2825" : "#2a2825",
          color: "#f5f3ef", padding: "12px 22px", borderRadius: 10,
          fontSize: 13, fontWeight: 500, boxShadow: "0 8px 30px rgba(0,0,0,0.15)",
          display: "flex", alignItems: "center", gap: 8, whiteSpace: "nowrap",
          fontFamily: "'DM Sans', sans-serif", zIndex: 200,
          animation: "fadeUp 0.3s ease",
        }}>
          <span>{toast.type === "error" ? "✕" : "✓"}</span> {toast.msg}
        </div>
      )}
      <style>{`@keyframes fadeUp{from{opacity:0;transform:translate(-50%,10px)}to{opacity:1;transform:translate(-50%,0)}}`}</style>
    </div>
  );
}
