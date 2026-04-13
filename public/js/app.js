/* ============================================================
   app.js — SmartCampus Frontend Logic
   All API calls use Fetch API to http://localhost:3000
   ============================================================ */

const API = 'http://localhost:3000';

/* ── Utility: Show alert message ── */
function showAlert(elId, message, type = 'success') {
  const el = document.getElementById(elId);
  if (!el) return;
  el.textContent = message;
  el.className = `alert show alert-${type}`;
  setTimeout(() => { el.className = 'alert'; }, 4000);
}

/* ── Utility: Render empty state inside a tbody ── */
function emptyRow(tbody, cols, message = 'No records found.') {
  tbody.innerHTML = `<tr><td colspan="${cols}">
    <div class="empty-state">
      <div class="empty-icon">📭</div>
      <p>${message}</p>
    </div></td></tr>`;
}

/* ── Sidebar toggle (mobile) ── */
function initSidebar() {
  const hamburger = document.getElementById('hamburger');
  const sidebar   = document.getElementById('sidebar');
  const overlay   = document.getElementById('overlay');
  if (!hamburger) return;

  hamburger.addEventListener('click', () => {
    sidebar.classList.toggle('open');
    overlay.classList.toggle('show');
  });

  overlay.addEventListener('click', () => {
    sidebar.classList.remove('open');
    overlay.classList.remove('show');
  });
}

/* ── Mark active nav link ── */
function markActiveNav() {
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.sidebar-nav a').forEach(a => {
    if (a.getAttribute('href') === page) a.classList.add('active');
  });
}

/* ============================================================
   DASHBOARD
   ============================================================ */
async function loadDashboard() {
  const endpoints = [
    { url: '/students',   id: 'count-students' },
    { url: '/courses',    id: 'count-courses'  },
    { url: '/results',    id: 'count-results'  },
    { url: '/attendance', id: 'count-attendance' }
  ];

  for (const ep of endpoints) {
    try {
      const res  = await fetch(API + ep.url);
      const json = await res.json();
      // API wraps response in { success, data: { count, ... } }
      const el = document.getElementById(ep.id);
      if (el) el.textContent = json.data?.count ?? 0;
    } catch {
      const el = document.getElementById(ep.id);
      if (el) el.textContent = '—';
    }
  }
}

/* ============================================================
   STUDENTS
   ============================================================ */
async function loadStudents() {
  const tbody = document.getElementById('students-tbody');
  if (!tbody) return;

  tbody.innerHTML = '<tr><td colspan="7"><span class="spinner"></span> Loading...</td></tr>';

  try {
    const res  = await fetch(`${API}/students`);
    const json = await res.json();
    const data = json.data; // unwrap { success, data }

    if (!data.students || data.students.length === 0) {
      return emptyRow(tbody, 7);
    }

    tbody.innerHTML = data.students.map(s => `
      <tr>
        <td>${s.id}</td>
        <td>${s.name}</td>
        <td>${s.email}</td>
        <td>${s.branch}</td>
        <td>${s.semester}</td>
        <td>${s.phone}</td>
        <td>
          <button class="btn btn-danger btn-sm" onclick="deleteStudent('${s.id}')">
            🗑 Delete
          </button>
        </td>
      </tr>`).join('');
  } catch (err) {
    emptyRow(tbody, 7, 'Failed to load students. Is the server running?');
  }
}

async function addStudent(e) {
  e.preventDefault();
  const form = e.target;
  const body = {
    name    : form.name.value.trim(),
    email   : form.email.value.trim(),
    branch  : form.branch.value.trim(),
    semester: parseInt(form.semester.value),
    phone   : form.phone.value.trim()
  };

  try {
    const res  = await fetch(`${API}/students`, {
      method : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body   : JSON.stringify(body)
    });
    const json = await res.json();
    const data = json.data ?? json;

    if (!res.ok) return showAlert('student-alert', json.error || 'Failed to add student.', 'error');

    showAlert('student-alert', `Student "${data.student.name}" added successfully!`, 'success');
    form.reset();
    loadStudents();
  } catch {
    showAlert('student-alert', 'Network error. Check if server is running.', 'error');
  }
}

async function deleteStudent(id) {
  if (!confirm(`Delete student ${id}? This cannot be undone.`)) return;

  try {
    const res  = await fetch(`${API}/students/${id}`, { method: 'DELETE' });
    const json = await res.json();

    if (!res.ok) return showAlert('student-alert', json.error || 'Delete failed.', 'error');

    showAlert('student-alert', `Student ${id} deleted.`, 'success');
    loadStudents();
  } catch {
    showAlert('student-alert', 'Network error.', 'error');
  }
}

/* ============================================================
   COURSES
   ============================================================ */
async function loadCourses() {
  const tbody = document.getElementById('courses-tbody');
  if (!tbody) return;

  tbody.innerHTML = '<tr><td colspan="6"><span class="spinner"></span> Loading...</td></tr>';

  try {
    const res  = await fetch(`${API}/courses`);
    const json = await res.json();
    const data = json.data;

    if (!data.courses || data.courses.length === 0) return emptyRow(tbody, 6);

    tbody.innerHTML = data.courses.map(c => `
      <tr>
        <td>${c.id}</td>
        <td>${c.name}</td>
        <td>${c.code}</td>
        <td>${c.credits}</td>
        <td>${c.semester}</td>
        <td>${c.teacher}</td>
      </tr>`).join('');
  } catch {
    emptyRow(tbody, 6, 'Failed to load courses.');
  }
}

async function addCourse(e) {
  e.preventDefault();
  const form = e.target;
  const body = {
    name    : form.name.value.trim(),
    code    : form.code.value.trim(),
    credits : parseInt(form.credits.value),
    semester: parseInt(form.semester.value),
    teacher : form.teacher.value.trim()
  };

  try {
    const res  = await fetch(`${API}/courses`, {
      method : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body   : JSON.stringify(body)
    });
    const json = await res.json();
    const data = json.data ?? json;

    if (!res.ok) return showAlert('course-alert', json.error || 'Failed to add course.', 'error');

    showAlert('course-alert', `Course "${data.course.name}" added!`, 'success');
    form.reset();
    loadCourses();
  } catch {
    showAlert('course-alert', 'Network error.', 'error');
  }
}

/* ============================================================
   RESULTS
   ============================================================ */
async function loadResults() {
  const tbody = document.getElementById('results-tbody');
  if (!tbody) return;

  tbody.innerHTML = '<tr><td colspan="5"><span class="spinner"></span> Loading...</td></tr>';

  try {
    const res  = await fetch(`${API}/results`);
    const json = await res.json();
    const data = json.data;

    if (!data.results || data.results.length === 0) return emptyRow(tbody, 5);

    tbody.innerHTML = data.results.map(r => `
      <tr>
        <td>${r.id}</td>
        <td>${r.studentId}</td>
        <td>${r.courseId}</td>
        <td>${r.marks}</td>
        <td><span class="badge badge-grade">${r.grade}</span></td>
      </tr>`).join('');
  } catch {
    emptyRow(tbody, 5, 'Failed to load results.');
  }
}

async function searchResult() {
  const id    = document.getElementById('search-id').value.trim();
  const panel = document.getElementById('result-detail');
  if (!id) return;

  panel.innerHTML = '<span class="spinner"></span> Searching...';

  try {
    const res  = await fetch(`${API}/results/${id}`);
    const json = await res.json();
    const data = json.data ?? json;

    if (!res.ok) {
      panel.innerHTML = `<div class="alert alert-error show">${json.error || 'Not found.'}</div>`;
      return;
    }

    // Build a detail card
    const rows = data.results.map(r => `
      <tr>
        <td>${r.courseId}</td>
        <td>${r.courseName}</td>
        <td>${r.marks}</td>
        <td><span class="badge badge-grade">${r.grade}</span></td>
      </tr>`).join('');

    panel.innerHTML = `
      <div class="card" style="margin-top:16px">
        <p style="margin-bottom:12px">
          <strong>${data.student}</strong> &nbsp;|&nbsp; ${data.branch} &nbsp;|&nbsp; Semester ${data.semester}
          &nbsp;|&nbsp; Avg: <strong>${data.averageMarks}</strong>
          &nbsp;|&nbsp; Overall: <span class="badge badge-grade">${data.overallGrade}</span>
        </p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Course ID</th><th>Course</th><th>Marks</th><th>Grade</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>`;
  } catch {
    panel.innerHTML = `<div class="alert alert-error show">Network error.</div>`;
  }
}

/* ============================================================
   ATTENDANCE
   ============================================================ */
async function loadAttendance() {
  const tbody = document.getElementById('attendance-tbody');
  if (!tbody) return;

  tbody.innerHTML = '<tr><td colspan="5"><span class="spinner"></span> Loading...</td></tr>';

  try {
    const res  = await fetch(`${API}/attendance`);
    const json = await res.json();
    const data = json.data;

    if (!data.attendance || data.attendance.length === 0) return emptyRow(tbody, 5);

    tbody.innerHTML = data.attendance.map(a => `
      <tr>
        <td>${a.id}</td>
        <td>${a.studentId}</td>
        <td>${a.courseId}</td>
        <td>${a.date}</td>
        <td><span class="badge badge-${a.status}">${a.status}</span></td>
      </tr>`).join('');
  } catch {
    emptyRow(tbody, 5, 'Failed to load attendance.');
  }
}

async function addAttendance(e) {
  e.preventDefault();
  const form = e.target;
  const body = {
    studentId: form.studentId.value.trim(),
    courseId : form.courseId.value.trim(),
    date     : form.date.value,
    status   : form.status.value
  };

  try {
    const res  = await fetch(`${API}/attendance`, {
      method : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body   : JSON.stringify(body)
    });
    const json = await res.json();

    if (!res.ok) return showAlert('attendance-alert', json.error || 'Failed.', 'error');

    showAlert('attendance-alert', 'Attendance marked successfully!', 'success');
    form.reset();
    loadAttendance();
  } catch {
    showAlert('attendance-alert', 'Network error.', 'error');
  }
}

/* ============================================================
   NOTICES
   ============================================================ */
async function loadNotices() {
  const container = document.getElementById('notices-list');
  if (!container) return;

  container.innerHTML = '<span class="spinner"></span> Loading...';

  try {
    const res  = await fetch(`${API}/notices`);
    const json = await res.json();
    const data = json.data;

    if (!data.notices || data.notices.length === 0) {
      container.innerHTML = '<div class="empty-state"><div class="empty-icon">📭</div><p>No notices yet.</p></div>';
      return;
    }

    // Show newest first
    container.innerHTML = [...data.notices].reverse().map(n => `
      <div class="card" style="margin-bottom:14px">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:8px">
          <h4 style="font-size:0.95rem;color:var(--primary)">${n.title}</h4>
          <span style="font-size:0.75rem;color:var(--text-muted)">${n.date} &nbsp;|&nbsp; ${n.postedBy}</span>
        </div>
        <p style="margin-top:8px;font-size:0.875rem;color:var(--text)">${n.message}</p>
      </div>`).join('');
  } catch {
    container.innerHTML = '<div class="alert alert-error show">Failed to load notices.</div>';
  }
}

async function addNotice(e) {
  e.preventDefault();
  const form = e.target;
  const body = {
    title   : form.title.value.trim(),
    message : form.message.value.trim(),
    postedBy: form.postedBy.value.trim()
  };

  try {
    const res  = await fetch(`${API}/notices`, {
      method : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body   : JSON.stringify(body)
    });
    const json = await res.json();

    if (!res.ok) return showAlert('notice-alert', json.error || 'Failed.', 'error');

    showAlert('notice-alert', 'Notice posted!', 'success');
    form.reset();
    loadNotices();
  } catch {
    showAlert('notice-alert', 'Network error.', 'error');
  }
}

/* ── Init on page load ── */
document.addEventListener('DOMContentLoaded', () => {
  initSidebar();
  markActiveNav();

  // Run page-specific loaders
  loadDashboard();
  loadStudents();
  loadCourses();
  loadResults();
  loadAttendance();
  loadNotices();

  // Bind forms
  const sf = document.getElementById('student-form');
  const cf = document.getElementById('course-form');
  const af = document.getElementById('attendance-form');
  const nf = document.getElementById('notice-form');

  if (sf) sf.addEventListener('submit', addStudent);
  if (cf) cf.addEventListener('submit', addCourse);
  if (af) af.addEventListener('submit', addAttendance);
  if (nf) nf.addEventListener('submit', addNotice);
});
