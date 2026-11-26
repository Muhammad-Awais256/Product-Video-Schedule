const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Database file
const dbPath = path.resolve(__dirname, 'database.sqlite');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error("Database connection error:", err.message);
    } else {
        console.log("✅ Connected to SQLite Database.");
        createTables();
    }
});

function createTables() {
    db.serialize(() => {
        // 1. Videos Table (Updated with schedule_time and r2_url)
        db.run(`CREATE TABLE IF NOT EXISTS videos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            file_name TEXT,
            title TEXT,
            description TEXT,
            status TEXT DEFAULT 'pending',
            schedule_time TEXT, 
            r2_url TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        // 2. Schedules Table (Optional)
        db.run(`CREATE TABLE IF NOT EXISTS schedules (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            video_id INTEGER,
            publish_time TEXT,
            youtube_video_id TEXT,
            status TEXT DEFAULT 'scheduled',
            FOREIGN KEY(video_id) REFERENCES videos(id)
        )`);
    });
}

module.exports = db;