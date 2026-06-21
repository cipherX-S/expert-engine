/* =========================================================
   Admin Panel logic
   Gate -> Shell. All data flows through DB (js/db.js).
   ========================================================= */

(function () {
  // ---------- Helpers ----------
  function esc(str) {
    return String(str ?? "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));
  }
  function fmtDate(iso) {
    if (!iso) return "—";
    try { return new Date(iso + "T00:00:00").toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }); }
    catch { return iso; }
  }
  function fmtDateTime(iso) {
    if (!iso) return "—";
    try { return new Date(iso).toLocaleString(undefined, { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }); }
    catch { return iso; }
  }
  function miniToast(msg, danger) {
    let el = document.getElementById("mini-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "mini-toast";
      el.className = "mini-toast";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.className = "mini-toast show" + (danger ? " danger" : "");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove("show"), 2600);
  }
  function pillClass(status) {
    const s = (status || "").toLowerCase();
    if (s === "pending") return "pill-pending";
    if (s === "confirmed" || s === "approved") return "pill-confirmed";
    if (s === "rejected" || s === "cancelled") return "pill-rejected";
    return "pill-pending";
  }

  // ---------- Login Gate ----------
  const gate = document.getElementById("gate");
  const shell = document.getElementById("shell");
  const gateForm = document.getElementById("gate-form");
  const gateError = document.getElementById("gate-error");
  const gatePassword = document.getElementById("gate-password");

  function showShell() {
    gate.style.display = "none";
    shell.classList.add("show");
    renderAll();
  }

  // Guard: if no active admin session, force login every load (per spec: protected by password)
  if (DB.isAdminLoggedIn()) {
    showShell();
  }

  gateForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const pw = gatePassword.value;
    if (DB.checkPassword(pw)) {
      DB.setAdminSession();
      gateError.classList.remove("show");
      showShell();
    } else {
      gateError.classList.add("show");
      gatePassword.value = "";
      gatePassword.focus();
    }
  });

  document.getElementById("logout-btn").addEventListener("click", () => {
    DB.logoutAdmin();
    shell.classList.remove("show");
    gate.style.display = "flex";
    gatePassword.value = "";
  });

  // Re-check session if tab regains focus / storage changes elsewhere (basic guard)
  window.addEventListener("storage", () => {
    if (!DB.isAdminLoggedIn() && shell.classList.contains("show")) {
      shell.classList.remove("show");
      gate.style.display = "flex";
    }
  });

  // ---------- Sidebar navigation ----------
  const sideNav = document.getElementById("side-nav");
  const panels = document.querySelectorAll(".panel");
  sideNav.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-panel]");
    if (!btn) return;
    sideNav.querySelectorAll("button").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    panels.forEach((p) => p.classList.toggle("active", p.id === btn.dataset.panel));
    document.getElementById("sidebar").classList.remove("open");
    if (btn.dataset.panel === "panel-dashboard") renderDashboard();
  });

  document.getElementById("open-sidebar").addEventListener("click", () => {
    document.getElementById("sidebar").classList.add("open");
  });

  // ---------- Render: Dashboard ----------
  function renderDashboard() {
    const stats = DB.getStats();
    document.getElementById("stat-admissions").textContent = stats.admissions;
    document.getElementById("stat-appointments").textContent = stats.appointments;
    document.getElementById("stat-students").textContent = stats.students;
    document.getElementById("stat-notices").textContent = stats.notices;

    document.getElementById("stat-admissions-pending").textContent =
      stats.pendingAdmissions > 0 ? `${stats.pendingAdmissions} pending review` : "All reviewed";
    document.getElementById("stat-appointments-pending").textContent =
      stats.pendingAppointments > 0 ? `${stats.pendingAppointments} awaiting response` : "All handled";

    const admBadge = document.getElementById("badge-admissions");
    const apptBadge = document.getElementById("badge-appointments");
    admBadge.textContent = stats.pendingAdmissions;
    admBadge.style.display = stats.pendingAdmissions > 0 ? "inline-block" : "none";
    apptBadge.textContent = stats.pendingAppointments;
    apptBadge.style.display = stats.pendingAppointments > 0 ? "inline-block" : "none";

    const admissions = DB.getAdmissions().slice(0, 5);
    document.getElementById("dash-admissions").innerHTML = admissions.length
      ? admissions.map(a => `
          <tr>
            <td><strong>${esc(a.studentName)}</strong><br><span style="color:var(--slate-400);font-size:.78rem;">Class ${esc(a.classApplying)}</span></td>
            <td>${esc(a.parentName)}</td>
            <td>${esc(a.phone)}</td>
            <td>${fmtDateTime(a.submittedAt)}</td>
            <td><span class="pill ${pillClass(a.status)}">${esc(a.status)}</span></td>
          </tr>`).join("")
      : `<tr class="empty-row"><td colspan="5">No admissions submitted yet.</td></tr>`;

    const appts = DB.getAppointments().slice(0, 5);
    document.getElementById("dash-appointments").innerHTML = appts.length
      ? appts.map(a => `
          <tr>
            <td><strong>${esc(a.visitorName)}</strong></td>
            <td>${esc(a.withWhom)}</td>
            <td>${fmtDate(a.date)} · ${esc(a.time)}</td>
            <td><span class="pill ${pillClass(a.status)}">${esc(a.status)}</span></td>
          </tr>`).join("")
      : `<tr class="empty-row"><td colspan="4">No appointments requested yet.</td></tr>`;
  }

  // ---------- Render: Settings ----------
  function renderSettings() {
    const s = DB.getSettings();
    document.getElementById("set-name").value = s.schoolName;
    document.getElementById("set-established").value = s.established;
    document.getElementById("set-tagline").value = s.tagline;
    document.getElementById("set-description").value = s.description;
    document.getElementById("set-mission").value = s.mission;
    document.getElementById("set-facilities").value = (s.facilities || []).join("\n");
    document.getElementById("set-principal").value = s.principalName;
    document.getElementById("set-phone").value = s.phone;
    document.getElementById("set-email").value = s.email;
    document.getElementById("set-address").value = s.address;
    document.getElementById("set-hours").value = s.officeHours;

    const classTeachers = s.classTeachers || {};
    const rowsWrap = document.getElementById("class-teacher-rows");
    rowsWrap.innerHTML = Object.keys(classTeachers).map(cls => `
      <div class="admin-row" data-class-row="${esc(cls)}" style="align-items:end;">
        <div class="admin-field" style="margin-bottom:12px;"><label>Class ${esc(cls)}</label>
          <input value="${esc(cls)}" disabled style="opacity:.6;">
        </div>
        <div class="admin-field" style="margin-bottom:12px;"><label>Teacher name</label>
          <input class="class-teacher-input" data-class="${esc(cls)}" value="${esc(classTeachers[cls])}">
        </div>
      </div>
    `).join("");
  }
  document.getElementById("save-settings").addEventListener("click", () => {
    const classTeachers = {};
    document.querySelectorAll(".class-teacher-input").forEach(input => {
      classTeachers[input.dataset.class] = input.value.trim();
    });
    DB.saveSettings({
      schoolName: document.getElementById("set-name").value.trim(),
      established: Number(document.getElementById("set-established").value) || new Date().getFullYear(),
      tagline: document.getElementById("set-tagline").value.trim(),
      description: document.getElementById("set-description").value.trim(),
      mission: document.getElementById("set-mission").value.trim(),
      facilities: document.getElementById("set-facilities").value.split("\n").map(s => s.trim()).filter(Boolean),
      principalName: document.getElementById("set-principal").value.trim(),
      classTeachers,
      phone: document.getElementById("set-phone").value.trim(),
      email: document.getElementById("set-email").value.trim(),
      address: document.getElementById("set-address").value.trim(),
      officeHours: document.getElementById("set-hours").value.trim(),
    });
    miniToast("School details saved.");
  });

  // ---------- Render: Notices ----------
  function renderNotices() {
    const notices = DB.getNotices();
    document.getElementById("notice-list").innerHTML = notices.length
      ? notices.map(n => `
          <tr>
            <td>${fmtDate(n.date)}</td>
            <td><strong>${esc(n.title)}</strong></td>
            <td>${esc(n.body)}</td>
            <td class="row-actions">
              <button class="icon-btn danger" data-del-notice="${n.id}">🗑 Delete</button>
            </td>
          </tr>`).join("")
      : `<tr class="empty-row"><td colspan="4">No announcements posted yet.</td></tr>`;
  }
  document.getElementById("add-notice").addEventListener("click", () => {
    const title = document.getElementById("notice-title").value.trim();
    const body = document.getElementById("notice-body").value.trim();
    const date = document.getElementById("notice-date").value || new Date().toISOString().slice(0,10);
    if (!title || !body) { miniToast("Add a title and details first.", true); return; }
    DB.addNotice({ title, body, date });
    document.getElementById("notice-title").value = "";
    document.getElementById("notice-body").value = "";
    document.getElementById("notice-date").value = "";
    renderNotices();
    renderDashboard();
    miniToast("Announcement posted.");
  });
  document.getElementById("notice-list").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-del-notice]");
    if (!btn) return;
    if (!confirm("Delete this announcement?")) return;
    DB.deleteNotice(btn.dataset.delNotice);
    renderNotices();
    renderDashboard();
    miniToast("Announcement deleted.", true);
  });

  // ---------- Render: Results ----------
  const resultFormCard = document.getElementById("result-form-card");
  const subjectRows = document.getElementById("subject-rows");

  function addSubjectRow(name = "", marks = "", total = 100) {
    const row = document.createElement("div");
    row.className = "subject-row";
    row.innerHTML = `
      <div class="admin-field" style="margin-bottom:0;"><label>Subject</label><input class="subj-name" value="${esc(name)}" placeholder="e.g. Mathematics"></div>
      <div class="admin-field" style="margin-bottom:0;"><label>Marks obtained</label><input class="subj-marks" type="number" min="0" value="${esc(marks)}"></div>
      <div class="admin-field" style="margin-bottom:0;"><label>Out of</label><input class="subj-total" type="number" min="1" value="${esc(total)}"></div>
      <button type="button" class="icon-btn danger" data-remove-row>🗑</button>
    `;
    row.querySelector("[data-remove-row]").addEventListener("click", () => row.remove());
    subjectRows.appendChild(row);
  }
  document.getElementById("add-subject-row").addEventListener("click", () => addSubjectRow());

  function resetResultForm() {
    document.getElementById("result-edit-id").value = "";
    document.getElementById("result-name").value = "";
    document.getElementById("result-roll").value = "";
    document.getElementById("result-class").value = "Six";
    document.getElementById("result-exam").value = "";
    subjectRows.innerHTML = "";
    addSubjectRow(); addSubjectRow(); addSubjectRow();
    document.getElementById("result-form-title").textContent = "Add Student Result";
  }

  document.getElementById("open-result-form").addEventListener("click", () => {
    resetResultForm();
    resultFormCard.style.display = "block";
    resultFormCard.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  document.getElementById("cancel-result").addEventListener("click", () => {
    resultFormCard.style.display = "none";
  });

  document.getElementById("save-result").addEventListener("click", () => {
    const name = document.getElementById("result-name").value.trim();
    const roll = document.getElementById("result-roll").value.trim();
    const cls = document.getElementById("result-class").value;
    const examTitle = document.getElementById("result-exam").value.trim();
    const editId = document.getElementById("result-edit-id").value;

    if (!name || !roll) { miniToast("Student name and roll number are required.", true); return; }

    const subjects = [...subjectRows.querySelectorAll(".subject-row")].map(row => ({
      name: row.querySelector(".subj-name").value.trim(),
      marks: Number(row.querySelector(".subj-marks").value) || 0,
      total: Number(row.querySelector(".subj-total").value) || 100,
    })).filter(s => s.name);

    if (subjects.length === 0) { miniToast("Add at least one subject.", true); return; }

    const payload = { name, roll, class: cls, examTitle, subjects };

    if (editId) {
      DB.updateResult(editId, payload);
      miniToast("Result updated.");
    } else {
      DB.addResult(payload);
      miniToast("Result added.");
    }
    resultFormCard.style.display = "none";
    renderResults();
    renderDashboard();
  });

  function renderResults() {
    const results = DB.getResults();
    document.getElementById("result-list").innerHTML = results.length
      ? results.map(r => {
          const sum = DB.summarizeResult(r);
          return `
            <tr>
              <td><strong>${esc(r.name)}</strong></td>
              <td>${esc(r.roll)}</td>
              <td>${esc(r.class)}</td>
              <td>${esc(r.examTitle || "—")}</td>
              <td><span class="pill ${sum.overall.pass ? "pill-confirmed" : "pill-rejected"}">${sum.overall.pass ? "Pass" : "Fail"} · ${sum.overall.letter}</span></td>
              <td class="row-actions">
                <button class="icon-btn" data-edit-result="${r.id}">✏️ Edit</button>
                <button class="icon-btn danger" data-del-result="${r.id}">🗑 Delete</button>
              </td>
            </tr>`;
        }).join("")
      : `<tr class="empty-row"><td colspan="6">No student results yet. Click "Add Student Result" to begin.</td></tr>`;
  }

  document.getElementById("result-list").addEventListener("click", (e) => {
    const editBtn = e.target.closest("[data-edit-result]");
    const delBtn = e.target.closest("[data-del-result]");
    if (editBtn) {
      const r = DB.getResults().find(x => x.id === editBtn.dataset.editResult);
      if (!r) return;
      document.getElementById("result-edit-id").value = r.id;
      document.getElementById("result-name").value = r.name;
      document.getElementById("result-roll").value = r.roll;
      document.getElementById("result-class").value = r.class;
      document.getElementById("result-exam").value = r.examTitle || "";
      subjectRows.innerHTML = "";
      r.subjects.forEach(s => addSubjectRow(s.name, s.marks, s.total));
      document.getElementById("result-form-title").textContent = "Edit Student Result";
      resultFormCard.style.display = "block";
      resultFormCard.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    if (delBtn) {
      if (!confirm("Delete this student's result?")) return;
      DB.deleteResult(delBtn.dataset.delResult);
      renderResults();
      renderDashboard();
      miniToast("Result deleted.", true);
    }
  });

  // ---------- Render: Admissions ----------
  function renderAdmissions() {
    const all = DB.getAdmissions();
    document.getElementById("admission-list").innerHTML = all.length
      ? all.map(a => `
          <tr>
            <td><strong>${esc(a.studentName)}</strong></td>
            <td>${fmtDate(a.dob)}</td>
            <td>${esc(a.classApplying)}</td>
            <td>${esc(a.parentName)}</td>
            <td>${esc(a.phone)}</td>
            <td>${esc(a.address)}</td>
            <td>${fmtDateTime(a.submittedAt)}</td>
            <td><span class="pill ${pillClass(a.status)}">${esc(a.status)}</span></td>
            <td class="row-actions">
              <button class="icon-btn" data-status-adm="${a.id}" data-value="Approved">✅ Approve</button>
              <button class="icon-btn danger" data-status-adm="${a.id}" data-value="Rejected">✖ Reject</button>
              <button class="icon-btn danger" data-del-adm="${a.id}">🗑</button>
            </td>
          </tr>`).join("")
      : `<tr class="empty-row"><td colspan="9">No admission applications submitted yet.</td></tr>`;
  }
  document.getElementById("admission-list").addEventListener("click", (e) => {
    const statusBtn = e.target.closest("[data-status-adm]");
    const delBtn = e.target.closest("[data-del-adm]");
    if (statusBtn) {
      DB.updateAdmission(statusBtn.dataset.statusAdm, { status: statusBtn.dataset.value });
      renderAdmissions(); renderDashboard();
      miniToast(`Application marked ${statusBtn.dataset.value}.`);
    }
    if (delBtn) {
      if (!confirm("Delete this application?")) return;
      DB.deleteAdmission(delBtn.dataset.delAdm);
      renderAdmissions(); renderDashboard();
      miniToast("Application deleted.", true);
    }
  });

  // ---------- Render: Appointments ----------
  function renderAppointments() {
    const all = DB.getAppointments();
    document.getElementById("appointment-list").innerHTML = all.length
      ? all.map(a => `
          <tr>
            <td><strong>${esc(a.visitorName)}</strong></td>
            <td>${esc(a.phone)}</td>
            <td>${esc(a.withWhom)}<br><span style="color:var(--slate-400);font-size:.78rem;">${esc(a.withName)}</span></td>
            <td>${fmtDate(a.date)}</td>
            <td>${esc(a.time)}</td>
            <td>${esc(a.reason)}</td>
            <td><span class="pill ${pillClass(a.status)}">${esc(a.status)}</span></td>
            <td class="row-actions">
              <button class="icon-btn" data-status-appt="${a.id}" data-value="Confirmed">✅ Confirm</button>
              <button class="icon-btn danger" data-status-appt="${a.id}" data-value="Cancelled">✖ Cancel</button>
              <button class="icon-btn danger" data-del-appt="${a.id}">🗑</button>
            </td>
          </tr>`).join("")
      : `<tr class="empty-row"><td colspan="8">No appointment requests yet.</td></tr>`;
  }
  document.getElementById("appointment-list").addEventListener("click", (e) => {
    const statusBtn = e.target.closest("[data-status-appt]");
    const delBtn = e.target.closest("[data-del-appt]");
    if (statusBtn) {
      DB.updateAppointment(statusBtn.dataset.statusAppt, { status: statusBtn.dataset.value });
      renderAppointments(); renderDashboard();
      miniToast(`Appointment marked ${statusBtn.dataset.value}.`);
    }
    if (delBtn) {
      if (!confirm("Delete this appointment request?")) return;
      DB.deleteAppointment(delBtn.dataset.delAppt);
      renderAppointments(); renderDashboard();
      miniToast("Appointment deleted.", true);
    }
  });

  // ---------- Initial render ----------
  function renderAll() {
    renderDashboard();
    renderSettings();
    renderNotices();
    renderResults();
    renderAdmissions();
    renderAppointments();
  }
})();
