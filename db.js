/* =========================================================
   Nadia Govt. Modal Madrasa — Data Layer (localStorage "DB")
   Every page includes this file. It owns all reads/writes to
   localStorage so the storage shape only has to be right once.
   ========================================================= */

const DB = (() => {
  const KEYS = {
    SETTINGS: "ngmm_settings",
    NOTICES: "ngmm_notices",
    RESULTS: "ngmm_results",
    ADMISSIONS: "ngmm_admissions",
    APPOINTMENTS: "ngmm_appointments",
    AUTH: "ngmm_admin_session",
  };

  const ADMIN_PASSWORD = "admin1234"; // change in admin.html login if needed

  const DEFAULT_SETTINGS = {
    schoolName: "Nadia Govt. Modal Madrasa (English Medium)",
    established: 2014,
    tagline: "Faith, knowledge, and character — since 2014.",
    description:
      "Nadia Govt. Modal Madrasa (English Medium) has served students and families since 2014, " +
      "blending a modern English-medium curriculum with strong Islamic studies and moral education. " +
      "Our mission is to raise confident, capable, and principled young people who are equally at home " +
      "with a textbook and with their faith. The campus includes furnished classrooms, a science lab, " +
      "a library, a prayer hall, and a playing field, staffed by teachers who know every student by name.",
    mission:
      "To deliver a balanced English-medium education rooted in Islamic values, preparing students " +
      "for higher study and for life with equal seriousness.",
    facilities: [
      "Smart, furnished classrooms for every grade",
      "Science and computer laboratory",
      "Library with reading corner",
      "On-campus mosque and prayer hall",
      "Playground and indoor games room",
      "Free health check-up camp every term",
    ],
    phone: "+880 1XXX-XXXXXX",
    email: "info@nadiamodelmadrasa.edu.bd",
    address: "Nadia Govt. Modal Madrasa Road, Nadia, Bangladesh",
    officeHours: "Sunday–Thursday, 9:00 AM – 4:00 PM",
    principalName: "Md. Abdul Karim",
    classTeachers: {
      "Play": "Mst. Farida Yasmin",
      "Nursery": "Mst. Rehana Akter",
      "One": "Md. Jahangir Alam",
      "Two": "Mst. Salma Begum",
      "Three": "Md. Nurul Islam",
      "Four": "Mst. Rashida Khatun",
      "Five": "Md. Shahidul Haque",
      "Six": "Mst. Farida Yasmin",
      "Seven": "Md. Aminul Islam",
      "Eight": "Mst. Nasrin Sultana",
      "Nine": "Md. Kamrul Hasan",
      "Ten": "Mst. Ruma Akter",
    },
  };

  const DEFAULT_NOTICES = [
    {
      id: "n1",
      date: "2026-06-10",
      title: "Half-Yearly Exam Routine Published",
      body: "The routine for half-yearly examinations (Class 1–10) is now available at the office notice board.",
    },
    {
      id: "n2",
      date: "2026-06-05",
      title: "Admission Open for 2026–27",
      body: "Online admission for the upcoming academic year is now open. Apply through the Admission page.",
    },
    {
      id: "n3",
      date: "2026-05-28",
      title: "Annual Sports Day — July 2",
      body: "All students are invited to take part in our Annual Sports Day. Events begin at 9:00 AM sharp.",
    },
  ];

  const DEFAULT_RESULTS = [
    {
      id: "r1",
      name: "Rahim Ahmed",
      roll: "101",
      class: "Six",
      examTitle: "Half-Yearly Examination 2026",
      subjects: [
        { name: "Bangla", marks: 78, total: 100 },
        { name: "English", marks: 82, total: 100 },
        { name: "Mathematics", marks: 91, total: 100 },
        { name: "Science", marks: 85, total: 100 },
        { name: "Islamic Studies", marks: 95, total: 100 },
      ],
    },
    {
      id: "r2",
      name: "Karim Hossain",
      roll: "102",
      class: "Six",
      examTitle: "Half-Yearly Examination 2026",
      subjects: [
        { name: "Bangla", marks: 55, total: 100 },
        { name: "English", marks: 30, total: 100 },
        { name: "Mathematics", marks: 48, total: 100 },
        { name: "Science", marks: 60, total: 100 },
        { name: "Islamic Studies", marks: 70, total: 100 },
      ],
    },
    {
      id: "r3",
      name: "Ayesha Siddiqua",
      roll: "205",
      class: "Eight",
      examTitle: "Half-Yearly Examination 2026",
      subjects: [
        { name: "Bangla", marks: 88, total: 100 },
        { name: "English", marks: 92, total: 100 },
        { name: "Mathematics", marks: 95, total: 100 },
        { name: "Science", marks: 89, total: 100 },
        { name: "Islamic Studies", marks: 97, total: 100 },
      ],
    },
  ];

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      console.error("DB read error for", key, e);
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.error("DB write error for", key, e);
      return false;
    }
  }

  function seed() {
    if (localStorage.getItem(KEYS.SETTINGS) === null) write(KEYS.SETTINGS, DEFAULT_SETTINGS);
    if (localStorage.getItem(KEYS.NOTICES) === null) write(KEYS.NOTICES, DEFAULT_NOTICES);
    if (localStorage.getItem(KEYS.RESULTS) === null) write(KEYS.RESULTS, DEFAULT_RESULTS);
    if (localStorage.getItem(KEYS.ADMISSIONS) === null) write(KEYS.ADMISSIONS, []);
    if (localStorage.getItem(KEYS.APPOINTMENTS) === null) write(KEYS.APPOINTMENTS, []);
  }

  function uid(prefix = "id") {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }

  // ---- Settings ----
  function getSettings() {
    return { ...DEFAULT_SETTINGS, ...read(KEYS.SETTINGS, DEFAULT_SETTINGS) };
  }
  function saveSettings(partial) {
    const merged = { ...getSettings(), ...partial };
    write(KEYS.SETTINGS, merged);
    return merged;
  }

  // ---- Notices ----
  function getNotices() {
    return read(KEYS.NOTICES, []).slice().sort((a, b) => (a.date < b.date ? 1 : -1));
  }
  function addNotice({ title, body, date }) {
    const notices = read(KEYS.NOTICES, []);
    notices.push({ id: uid("notice"), title, body, date: date || new Date().toISOString().slice(0, 10) });
    write(KEYS.NOTICES, notices);
  }
  function updateNotice(id, patch) {
    const notices = read(KEYS.NOTICES, []).map((n) => (n.id === id ? { ...n, ...patch } : n));
    write(KEYS.NOTICES, notices);
  }
  function deleteNotice(id) {
    write(KEYS.NOTICES, read(KEYS.NOTICES, []).filter((n) => n.id !== id));
  }

  // ---- Results ----
  function getResults() {
    return read(KEYS.RESULTS, []);
  }
  function findResults({ name, roll, cls }) {
    const all = getResults();
    return all.filter((r) => {
      const nameMatch = name ? r.name.toLowerCase().includes(name.trim().toLowerCase()) : true;
      const rollMatch = roll ? r.roll.toLowerCase() === roll.trim().toLowerCase() : true;
      const clsMatch = cls ? r.class === cls : true;
      return nameMatch && rollMatch && clsMatch;
    });
  }
  function addResult(result) {
    const all = read(KEYS.RESULTS, []);
    all.push({ id: uid("res"), ...result });
    write(KEYS.RESULTS, all);
  }
  function updateResult(id, patch) {
    const all = read(KEYS.RESULTS, []).map((r) => (r.id === id ? { ...r, ...patch } : r));
    write(KEYS.RESULTS, all);
  }
  function deleteResult(id) {
    write(KEYS.RESULTS, read(KEYS.RESULTS, []).filter((r) => r.id !== id));
  }
  function gradeFor(percent) {
    if (percent >= 80) return { letter: "A+", pass: true };
    if (percent >= 70) return { letter: "A", pass: true };
    if (percent >= 60) return { letter: "A-", pass: true };
    if (percent >= 50) return { letter: "B", pass: true };
    if (percent >= 40) return { letter: "C", pass: true };
    if (percent >= 33) return { letter: "D", pass: true };
    return { letter: "F", pass: false };
  }
  function summarizeResult(result) {
    const totalMarks = result.subjects.reduce((s, sub) => s + Number(sub.marks), 0);
    const totalFull = result.subjects.reduce((s, sub) => s + Number(sub.total), 0);
    const percent = totalFull > 0 ? (totalMarks / totalFull) * 100 : 0;
    const failedSubject = result.subjects.some((sub) => (sub.marks / sub.total) * 100 < 33);
    const overall = failedSubject ? { letter: "F", pass: false } : gradeFor(percent);
    return { totalMarks, totalFull, percent, overall };
  }

  // ---- Admissions ----
  function getAdmissions() {
    return read(KEYS.ADMISSIONS, []).slice().sort((a, b) => (a.submittedAt < b.submittedAt ? 1 : -1));
  }
  function addAdmission(data) {
    const all = read(KEYS.ADMISSIONS, []);
    const record = { id: uid("adm"), status: "Pending", submittedAt: new Date().toISOString(), ...data };
    all.push(record);
    write(KEYS.ADMISSIONS, all);
    return record;
  }
  function updateAdmission(id, patch) {
    const all = read(KEYS.ADMISSIONS, []).map((a) => (a.id === id ? { ...a, ...patch } : a));
    write(KEYS.ADMISSIONS, all);
  }
  function deleteAdmission(id) {
    write(KEYS.ADMISSIONS, read(KEYS.ADMISSIONS, []).filter((a) => a.id !== id));
  }

  // ---- Appointments ----
  function getAppointments() {
    return read(KEYS.APPOINTMENTS, []).slice().sort((a, b) => (a.date + a.time < b.date + b.time ? 1 : -1));
  }
  function addAppointment(data) {
    const all = read(KEYS.APPOINTMENTS, []);
    const record = { id: uid("appt"), status: "Pending", submittedAt: new Date().toISOString(), ...data };
    all.push(record);
    write(KEYS.APPOINTMENTS, all);
    return record;
  }
  function updateAppointment(id, patch) {
    const all = read(KEYS.APPOINTMENTS, []).map((a) => (a.id === id ? { ...a, ...patch } : a));
    write(KEYS.APPOINTMENTS, all);
  }
  function deleteAppointment(id) {
    write(KEYS.APPOINTMENTS, read(KEYS.APPOINTMENTS, []).filter((a) => a.id !== id));
  }

  // ---- Admin auth ----
  function checkPassword(pw) {
    return pw === ADMIN_PASSWORD;
  }
  function setAdminSession() {
    sessionStorage.setItem(KEYS.AUTH, "1");
  }
  function isAdminLoggedIn() {
    return sessionStorage.getItem(KEYS.AUTH) === "1";
  }
  function logoutAdmin() {
    sessionStorage.removeItem(KEYS.AUTH);
  }

  // ---- Stats ----
  function getStats() {
    return {
      admissions: getAdmissions().length,
      appointments: getAppointments().length,
      students: getResults().length,
      notices: getNotices().length,
      pendingAdmissions: getAdmissions().filter((a) => a.status === "Pending").length,
      pendingAppointments: getAppointments().filter((a) => a.status === "Pending").length,
    };
  }

  seed();

  return {
    getSettings, saveSettings,
    getNotices, addNotice, updateNotice, deleteNotice,
    getResults, findResults, addResult, updateResult, deleteResult, summarizeResult, gradeFor,
    getAdmissions, addAdmission, updateAdmission, deleteAdmission,
    getAppointments, addAppointment, updateAppointment, deleteAppointment,
    checkPassword, setAdminSession, isAdminLoggedIn, logoutAdmin,
    getStats,
  };
})();
