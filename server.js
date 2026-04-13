// ============================================================
// server.js
// PURPOSE: Main entry point — creates and starts the HTTP server
// CORE MODULE USED: http (HTTP Server)
// ============================================================

const http   = require('http'); // Built-in Node.js HTTP module
const router = require('./modules/router');
const logger = require('./modules/logger');

// ─────────────────────────────────────────────
// Server Configuration
// ─────────────────────────────────────────────
const PORT     = 3000;
const HOSTNAME = 'localhost';

// ─────────────────────────────────────────────
// Create HTTP Server
// http.createServer() takes a callback function
// This callback runs for EVERY incoming request
// req = incoming request, res = outgoing response
// ─────────────────────────────────────────────
const server = http.createServer((req, res) => {
  // Pass every request to our custom router
  // Router decides what to do based on URL and method
  router.handleRequest(req, res);
});

// ─────────────────────────────────────────────
// Start the Server
// server.listen() makes the server start listening
// for incoming connections on PORT 3000
// ─────────────────────────────────────────────
server.listen(PORT, HOSTNAME, () => {
  // This callback runs once when server is ready
  console.log('\x1b[32m%s\x1b[0m', '╔══════════════════════════════════════════╗');
  console.log('\x1b[32m%s\x1b[0m', '║     🎓 SmartCampus API is Running!       ║');
  console.log('\x1b[32m%s\x1b[0m', '╚══════════════════════════════════════════╝');
  console.log(`\n🌐 Server URL  : http://${HOSTNAME}:${PORT}`);
  console.log(`📂 Data Folder : ./data/`);
  console.log(`📋 Logs Folder : ./logs/`);
  console.log('\n📌 Available Routes:');
  console.log('   GET    http://localhost:3000/');
  console.log('   GET    http://localhost:3000/students');
  console.log('   GET    http://localhost:3000/students/S001');
  console.log('   POST   http://localhost:3000/students');
  console.log('   DELETE http://localhost:3000/students/S001');
  console.log('   GET    http://localhost:3000/courses');
  console.log('   POST   http://localhost:3000/courses');
  console.log('   GET    http://localhost:3000/results');
  console.log('   GET    http://localhost:3000/results/S001');
  console.log('   POST   http://localhost:3000/results');
  console.log('   GET    http://localhost:3000/attendance');
  console.log('   POST   http://localhost:3000/attendance');
  console.log('   GET    http://localhost:3000/notices');
  console.log('   POST   http://localhost:3000/notices');
  console.log('   GET    http://localhost:3000/os-info');
  console.log('   GET    http://localhost:3000/logs');
  console.log('\n✅ Server started successfully. Press Ctrl+C to stop.\n');

  // Log server start event
  logger.logRequest('SYSTEM', '/server-start', '200');
});

// ─────────────────────────────────────────────
// Handle server errors
// ─────────────────────────────────────────────
server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`\n❌ Port ${PORT} is already in use. Try a different port.`);
  } else {
    console.error('\n❌ Server error:', error.message);
  }
  process.exit(1);
});
