# 🎓 SmartCampus — Student Management System

A lightweight Student Management System built with **pure Node.js** (no frameworks) and a clean **Vanilla JS frontend**. Manages students, courses, results, attendance, and notices through a REST API backed by JSON file storage.

---

## 🚀 Getting Started

**Requirements:** Node.js installed on your machine.

```bash
# Go into the project folder
cd smartcampus

# Start the server
node server.js
```

Server runs at → `http://localhost:3000`  
Frontend runs at → `http://localhost:3000/index.html`

---

## 📁 Project Structure

```
smartcampus/
├── server.js               # Entry point — starts HTTP server
├── modules/
│   ├── router.js           # Routes all incoming requests
│   ├── fileHandler.js      # Reads & writes JSON data files
│   ├── validator.js        # Validates request data
│   ├── responseHelper.js   # Formats all API responses
│   └── logger.js           # Logs all activity
├── data/
│   ├── students.json
│   ├── courses.json
│   ├── results.json
│   ├── attendance.json
│   └── notices.json
├── logs/
│   └── activity.log
└── public/                 # Frontend
    ├── index.html          # Dashboard
    ├── students.html
    ├── courses.html
    ├── results.html
    ├── attendance.html
    ├── notices.html
    ├── css/style.css
    └── js/app.js
```

---

## 🌐 API Routes

### Students
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/students` | Get all students |
| GET | `/students/:id` | Get student by ID |
| POST | `/students` | Add new student |
| DELETE | `/students/:id` | Delete student |

### Courses
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/courses` | Get all courses |
| POST | `/courses` | Add new course |

### Results
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/results` | Get all results |
| GET | `/results/:id` | Get results by student ID |
| POST | `/results` | Add result |

### Attendance
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/attendance` | Get all records |
| POST | `/attendance` | Mark attendance |

### Notices
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/notices` | Get all notices |
| POST | `/notices` | Post a notice |

### System
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/os-info` | Server system info |
| GET | `/logs` | View activity logs |

---

## 📦 API Response Format

Every response follows this structure:

```json
{
  "success": true,
  "timestamp": "2026-04-13T10:00:00.000Z",
  "data": { ... }
}
```

Errors return:

```json
{
  "success": false,
  "timestamp": "2026-04-13T10:00:00.000Z",
  "error": "Error message here"
}
```

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|------------|
| Backend | Node.js (core modules only — `http`, `fs`, `path`, `url`, `os`) |
| Frontend | HTML, CSS, Vanilla JavaScript |
| Storage | JSON files |
| Styling | Pure CSS (Inter font, card layout) |
| API calls | Fetch API |

---

## ✨ Features

- Dashboard with live summary counts
- Add, view, and delete students
- Manage courses
- Record and search exam results with auto grade calculation
- Mark and track attendance
- Post and view campus notices
- Activity logging on every request
- Fully responsive (mobile + desktop)
- No external dependencies — zero `npm install` needed
