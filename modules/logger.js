// ============================================================
// modules/logger.js
// PURPOSE: Logs every server request using Node.js EventEmitter
// CORE MODULE USED: events (EventEmitter), path
// ============================================================

const EventEmitter = require('events'); // Built-in Node.js Events module
const path         = require('path');
const fileHandler  = require('./fileHandler');

// Path to the log file
const LOG_FILE = path.join(__dirname, '..', 'logs', 'activity.log');

// ─────────────────────────────────────────────
// Create a custom Logger class that EXTENDS EventEmitter
// This means Logger can emit and listen to custom events
// ─────────────────────────────────────────────
class Logger extends EventEmitter {
  constructor() {
    super(); // Call parent EventEmitter constructor

    // Listen for the custom 'log' event
    // Whenever someone emits 'log', this function runs
    this.on('log', (logData) => {
      // Format: [TIMESTAMP] METHOD /route - STATUS
      const logMessage =
        `[${logData.timestamp}] ${logData.method} ${logData.route} - ${logData.status}`;

      // Print to terminal (console)
      console.log('\x1b[36m%s\x1b[0m', logMessage); // Cyan color in terminal

      // Also save to activity.log file using fileHandler
      fileHandler.appendLog(LOG_FILE, logMessage);
    });

    // Listen for 'error-log' event for errors
    this.on('error-log', (errorData) => {
      const errorMessage =
        `[${errorData.timestamp}] ERROR - ${errorData.message}`;

      console.error('\x1b[31m%s\x1b[0m', errorMessage); // Red color in terminal
      fileHandler.appendLog(LOG_FILE, errorMessage);
    });
  }

  // ─────────────────────────────────────────────
  // logRequest(method, route, status)
  // Call this to log any incoming HTTP request
  // It EMITS the 'log' event which triggers the listener above
  // ─────────────────────────────────────────────
  logRequest(method, route, status) {
    // Emit the 'log' event with request data
    this.emit('log', {
      timestamp : new Date().toISOString(), // e.g. 2024-01-15T10:30:00.000Z
      method    : method,                   // e.g. GET, POST, DELETE
      route     : route,                    // e.g. /students
      status    : status                    // e.g. 200, 404
    });
  }

  // ─────────────────────────────────────────────
  // logError(message)
  // Call this to log any server error
  // ─────────────────────────────────────────────
  logError(message) {
    this.emit('error-log', {
      timestamp : new Date().toISOString(),
      message   : message
    });
  }

  // ─────────────────────────────────────────────
  // getLogs()
  // Returns all logs from the log file
  // ─────────────────────────────────────────────
  getLogs() {
    return fileHandler.readLog(LOG_FILE);
  }
}

// Create one shared instance of Logger (Singleton pattern)
const logger = new Logger();

// Export the logger instance
module.exports = logger;
