// ============================================================
// modules/fileHandler.js
// PURPOSE: Handles all file system (fs) read and write operations
// CORE MODULE USED: fs (File System), path
// ============================================================

const fs   = require('fs');   // Built-in Node.js File System module
const path = require('path'); // Built-in Node.js Path module

// Base directory where all JSON data files are stored
const DATA_DIR = path.join(__dirname, '..', 'data');

// ─────────────────────────────────────────────
// readJSON(filename)
// Reads a JSON file and returns parsed JS object
// ─────────────────────────────────────────────
function readJSON(filename) {
  try {
    // Build full file path e.g. /data/students.json
    const filePath = path.join(DATA_DIR, filename);

    // Read file content as UTF-8 string
    const rawData = fs.readFileSync(filePath, 'utf-8');

    // Parse JSON string into JavaScript object/array and return
    return JSON.parse(rawData);
  } catch (error) {
    console.error(`[fileHandler] Error reading ${filename}:`, error.message);
    return []; // Return empty array if file not found or parse error
  }
}

// ─────────────────────────────────────────────
// writeJSON(filename, data)
// Converts JS object to JSON and writes to file
// ─────────────────────────────────────────────
function writeJSON(filename, data) {
  try {
    const filePath = path.join(DATA_DIR, filename);

    // JSON.stringify converts JS object → JSON string
    // null, 2 → adds pretty formatting with 2-space indent
    const jsonString = JSON.stringify(data, null, 2);

    // Write to file (overwrites existing content)
    fs.writeFileSync(filePath, jsonString, 'utf-8');
    return true;
  } catch (error) {
    console.error(`[fileHandler] Error writing ${filename}:`, error.message);
    return false;
  }
}

// ─────────────────────────────────────────────
// appendLog(logFile, message)
// Appends a log message to a log file
// ─────────────────────────────────────────────
function appendLog(logFile, message) {
  try {
    // fs.appendFileSync adds to file without overwriting
    fs.appendFileSync(logFile, message + '\n', 'utf-8');
  } catch (error) {
    console.error('[fileHandler] Error writing log:', error.message);
  }
}

// ─────────────────────────────────────────────
// readLog(logFile)
// Reads and returns all log file content as string
// ─────────────────────────────────────────────
function readLog(logFile) {
  try {
    if (fs.existsSync(logFile)) {
      return fs.readFileSync(logFile, 'utf-8');
    }
    return 'No logs found.';
  } catch (error) {
    return 'Error reading logs.';
  }
}

// Export all functions so other modules can use them
// This is how Node.js custom modules share their functions
module.exports = { readJSON, writeJSON, appendLog, readLog };
