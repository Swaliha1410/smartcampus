// ============================================================
// modules/router.js
// PURPOSE: Matches incoming HTTP requests to the correct handler
// CORE MODULE USED: url (to parse request URL)
// ============================================================

const url          = require('url');          // Built-in Node.js URL module
const os           = require('os');           // Built-in Node.js OS module
const fs           = require('fs');           // For static file serving
const path         = require('path');         // For static file paths
const fileHandler  = require('./fileHandler');
const validator    = require('./validator');
const response     = require('./responseHelper');
const logger       = require('./logger');

// MIME types for static file serving
const MIME = {
  '.html': 'text/html',
  '.css' : 'text/css',
  '.js'  : 'application/javascript',
  '.json': 'application/json',
  '.png' : 'image/png',
  '.ico' : 'image/x-icon'
};

const PUBLIC_DIR = path.join(__dirname, '..', 'public');

// ─────────────────────────────────────────────
// getBody(req)
// Reads POST request body data (JSON string)
// Returns a Promise that resolves with parsed JSON
// ─────────────────────────────────────────────
function getBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';

    // Data comes in chunks, collect them
    req.on('data', chunk => { body += chunk.toString(); });

    // All chunks received, parse JSON
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (e) {
        reject(new Error('Invalid JSON in request body'));
      }
    });
  });
}

// ─────────────────────────────────────────────
// calculateGrade(marks)
// Auto calculates grade from marks
// ─────────────────────────────────────────────
function calculateGrade(marks) {
  if (marks >= 90) return 'A+';
  if (marks >= 80) return 'A';
  if (marks >= 70) return 'B+';
  if (marks >= 60) return 'B';
  if (marks >= 50) return 'C';
  if (marks >= 40) return 'D';
  return 'F';
}

// ═══════════════════════════════════════════════════════════
// MAIN ROUTER FUNCTION
// Called for every incoming HTTP request
// ═══════════════════════════════════════════════════════════
async function handleRequest(req, res) {
  // Parse the URL to get pathname and query params
  // e.g. /students?semester=3 → pathname: '/students', query: {semester: '3'}
  const parsedUrl = url.parse(req.url, true);
  const pathname  = parsedUrl.pathname;
  const method    = req.method;

  // Log every incoming request
  logger.logRequest(method, pathname, 'processing...');

  try {

    // ─────────────────────────────────────────────
    // Static file serving from /public folder
    // Handles requests for HTML, CSS, JS files
    // ─────────────────────────────────────────────
    if (method === 'GET' && (pathname.startsWith('/css/') || pathname.startsWith('/js/') || pathname.endsWith('.html'))) {
      const filePath = path.join(PUBLIC_DIR, pathname);
      const ext      = path.extname(filePath);
      if (fs.existsSync(filePath)) {
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'text/plain' });
        res.end(fs.readFileSync(filePath));
        return;
      }
    }

    // Serve index.html for root /ui path
    if (pathname === '/ui' && method === 'GET') {
      const filePath = path.join(PUBLIC_DIR, 'index.html');
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(fs.readFileSync(filePath));
      return;
    }

    // ─────────────────────────────────────────────
    // ROUTE: GET /
    // Welcome message - Home route
    // ─────────────────────────────────────────────
    if (pathname === '/' && method === 'GET') {
      response.sendSuccess(res, {
        message  : '🎓 Welcome to SmartCampus API',
        version  : '1.0.0',
        routes   : [
          'GET    /students',
          'GET    /students/:id',
          'POST   /students',
          'DELETE /students/:id',
          'GET    /courses',
          'POST   /courses',
          'GET    /results',
          'GET    /results/:id',
          'POST   /results',
          'GET    /attendance',
          'POST   /attendance',
          'GET    /notices',
          'POST   /notices',
          'GET    /os-info',
          'GET    /logs'
        ]
      });
    }

    // ─────────────────────────────────────────────
    // ROUTES: /students
    // ─────────────────────────────────────────────

    // GET /students → return all students
    else if (pathname === '/students' && method === 'GET') {
      const students = fileHandler.readJSON('students.json');
      response.sendSuccess(res, { count: students.length, students });
    }

    // POST /students → add a new student
    else if (pathname === '/students' && method === 'POST') {
      const body       = await getBody(req);
      const validation = validator.validateStudent(body);

      if (!validation.isValid) {
        return response.sendError(res, validation.errors.join(', '));
      }

      const students = fileHandler.readJSON('students.json');
      const newStudent = {
        id       : validator.generateId('S', students),
        name     : body.name,
        email    : body.email,
        branch   : body.branch,
        semester : body.semester,
        phone    : body.phone || 'N/A'
      };

      students.push(newStudent);
      fileHandler.writeJSON('students.json', students);
      response.sendCreated(res, { message: 'Student added successfully', student: newStudent });
    }

    // GET /students/:id → return single student by ID
    else if (pathname.startsWith('/students/') && method === 'GET') {
      const id       = pathname.split('/')[2]; // Extract ID from URL
      const students = fileHandler.readJSON('students.json');
      const student  = students.find(s => s.id === id);

      if (!student) return response.sendNotFound(res, `Student with ID ${id} not found`);
      response.sendSuccess(res, student);
    }

    // DELETE /students/:id → delete a student by ID
    else if (pathname.startsWith('/students/') && method === 'DELETE') {
      const id       = pathname.split('/')[2];
      const students = fileHandler.readJSON('students.json');
      const index    = students.findIndex(s => s.id === id);

      if (index === -1) return response.sendNotFound(res, `Student with ID ${id} not found`);

      const deleted = students.splice(index, 1); // Remove from array
      fileHandler.writeJSON('students.json', students);
      response.sendSuccess(res, { message: 'Student deleted', student: deleted[0] });
    }

    // ─────────────────────────────────────────────
    // ROUTES: /courses
    // ─────────────────────────────────────────────

    // GET /courses → return all courses
    else if (pathname === '/courses' && method === 'GET') {
      const courses = fileHandler.readJSON('courses.json');
      response.sendSuccess(res, { count: courses.length, courses });
    }

    // POST /courses → add new course
    else if (pathname === '/courses' && method === 'POST') {
      const body       = await getBody(req);
      const validation = validator.validateCourse(body);

      if (!validation.isValid) return response.sendError(res, validation.errors.join(', '));

      const courses   = fileHandler.readJSON('courses.json');
      const newCourse = {
        id      : validator.generateId('C', courses),
        name    : body.name,
        code    : body.code,
        credits : body.credits,
        semester: body.semester || 1,
        teacher : body.teacher
      };

      courses.push(newCourse);
      fileHandler.writeJSON('courses.json', courses);
      response.sendCreated(res, { message: 'Course added successfully', course: newCourse });
    }

    // ─────────────────────────────────────────────
    // ROUTES: /results
    // ─────────────────────────────────────────────

    // GET /results → return all results
    else if (pathname === '/results' && method === 'GET') {
      const results = fileHandler.readJSON('results.json');
      response.sendSuccess(res, { count: results.length, results });
    }

    // GET /results/:id → get results for a specific student (with grade)
    else if (pathname.startsWith('/results/') && method === 'GET') {
      const studentId = pathname.split('/')[2];
      const results   = fileHandler.readJSON('results.json');
      const students  = fileHandler.readJSON('students.json');
      const courses   = fileHandler.readJSON('courses.json');

      // Find student
      const student = students.find(s => s.id === studentId);
      if (!student) return response.sendNotFound(res, `Student ${studentId} not found`);

      // Get all results for this student
      const studentResults = results.filter(r => r.studentId === studentId);
      if (studentResults.length === 0) {
        return response.sendNotFound(res, `No results found for student ${studentId}`);
      }

      // Enrich results with course name and grade
      const enrichedResults = studentResults.map(r => {
        const course = courses.find(c => c.id === r.courseId);
        return {
          ...r,
          courseName : course ? course.name : 'Unknown',
          grade      : calculateGrade(r.marks) // Auto calculate grade
        };
      });

      // Calculate average marks
      const totalMarks   = studentResults.reduce((sum, r) => sum + r.marks, 0);
      const averageMarks = (totalMarks / studentResults.length).toFixed(2);

      response.sendSuccess(res, {
        student      : student.name,
        branch       : student.branch,
        semester     : student.semester,
        averageMarks : parseFloat(averageMarks),
        overallGrade : calculateGrade(parseFloat(averageMarks)),
        results      : enrichedResults
      });
    }

    // POST /results → add a new result
    else if (pathname === '/results' && method === 'POST') {
      const body       = await getBody(req);
      const validation = validator.validateResult(body);

      if (!validation.isValid) return response.sendError(res, validation.errors.join(', '));

      const results   = fileHandler.readJSON('results.json');
      const newResult = {
        id        : validator.generateId('R', results),
        studentId : body.studentId,
        courseId  : body.courseId,
        marks     : body.marks,
        grade     : calculateGrade(body.marks), // Auto calculate grade
        semester  : body.semester || 1
      };

      results.push(newResult);
      fileHandler.writeJSON('results.json', results);
      response.sendCreated(res, { message: 'Result added', result: newResult });
    }

    // ─────────────────────────────────────────────
    // ROUTES: /attendance
    // ─────────────────────────────────────────────

    // GET /attendance → return all attendance records
    else if (pathname === '/attendance' && method === 'GET') {
      const attendance = fileHandler.readJSON('attendance.json');
      response.sendSuccess(res, { count: attendance.length, attendance });
    }

    // POST /attendance → mark attendance
    else if (pathname === '/attendance' && method === 'POST') {
      const body       = await getBody(req);
      const validation = validator.validateAttendance(body);

      if (!validation.isValid) return response.sendError(res, validation.errors.join(', '));

      const attendance    = fileHandler.readJSON('attendance.json');
      const newAttendance = {
        id        : validator.generateId('A', attendance),
        studentId : body.studentId,
        courseId  : body.courseId,
        date      : body.date,
        status    : body.status.toLowerCase()
      };

      attendance.push(newAttendance);
      fileHandler.writeJSON('attendance.json', attendance);
      response.sendCreated(res, { message: 'Attendance marked', attendance: newAttendance });
    }

    // ─────────────────────────────────────────────
    // ROUTES: /notices
    // ─────────────────────────────────────────────

    // GET /notices → return all notices
    else if (pathname === '/notices' && method === 'GET') {
      const notices = fileHandler.readJSON('notices.json');
      response.sendSuccess(res, { count: notices.length, notices });
    }

    // POST /notices → post a new notice
    else if (pathname === '/notices' && method === 'POST') {
      const body       = await getBody(req);
      const validation = validator.validateNotice(body);

      if (!validation.isValid) return response.sendError(res, validation.errors.join(', '));

      const notices   = fileHandler.readJSON('notices.json');
      const newNotice = {
        id       : validator.generateId('N', notices),
        title    : body.title,
        message  : body.message,
        date     : new Date().toISOString().split('T')[0], // Today's date
        postedBy : body.postedBy
      };

      notices.push(newNotice);
      fileHandler.writeJSON('notices.json', notices);
      response.sendCreated(res, { message: 'Notice posted', notice: newNotice });
    }

    // ─────────────────────────────────────────────
    // ROUTE: GET /os-info
    // Returns server OS information using os module
    // ─────────────────────────────────────────────
    else if (pathname === '/os-info' && method === 'GET') {
      response.sendSuccess(res, {
        platform     : os.platform(),       // e.g. linux, win32, darwin
        architecture : os.arch(),           // e.g. x64, arm
        hostname     : os.hostname(),       // Computer name
        totalMemory  : `${(os.totalmem() / 1024 / 1024 / 1024).toFixed(2)} GB`,
        freeMemory   : `${(os.freemem()  / 1024 / 1024 / 1024).toFixed(2)} GB`,
        cpus         : os.cpus().length,    // Number of CPU cores
        cpuModel     : os.cpus()[0].model,  // CPU model name
        uptime       : `${(os.uptime() / 3600).toFixed(2)} hours`,
        nodeVersion  : process.version,     // Node.js version
        serverTime   : new Date().toISOString()
      });
    }

    // ─────────────────────────────────────────────
    // ROUTE: GET /logs
    // Returns all activity logs from log file
    // ─────────────────────────────────────────────
    else if (pathname === '/logs' && method === 'GET') {
      const logs = logger.getLogs();
      response.sendText(res, `=== SmartCampus Activity Logs ===\n\n${logs}`);
    }

    // ─────────────────────────────────────────────
    // 404 - Route not found
    // ─────────────────────────────────────────────
    else {
      response.sendNotFound(res, `Route ${method} ${pathname} does not exist`);
    }

    // Log completed request
    logger.logRequest(method, pathname, res.statusCode);

  } catch (error) {
    // Handle unexpected errors
    logger.logError(error.message);
    response.sendError(res, `Server Error: ${error.message}`, 500);
  }
}

// Export the main router function
module.exports = { handleRequest };
