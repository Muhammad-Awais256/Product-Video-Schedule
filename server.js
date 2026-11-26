const express = require('express');
const session = require('express-session');
require('dotenv').config();
const db = require('./db');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
    secret: process.env.SESSION_SECRET || 'default_secret',
    resave: false,
    saveUninitialized: true
}));

// Routes
const authRoutes = require('./routes/auth');
app.use('/auth', authRoutes);

const videoRoutes = require('./routes/videos');
app.use('/videos', videoRoutes);

// Home Route (Upload Form)
app.get('/', (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <title>Product Video Scheduler</title>
            <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
            <style> body { background-color: #f4f7f6; } </style>
        </head>
        <body>
            <div class="container mt-5">
                <div class="card p-4 shadow-sm">
                    <h2 class="mb-4 text-primary">🎬 Product Video Scheduler</h2>
                    
                    <div class="mb-4">
                        <h5>1. Connect YouTube</h5>
                        <a href="/auth/google" class="btn btn-outline-danger btn-sm">Connect YouTube Account</a>
                    </div>
                    
                    <hr>
                    
                    <h5>2. Upload a Video</h5>
                    <form action="/videos/upload" method="POST" enctype="multipart/form-data">
                        <div class="mb-3">
                            <label class="form-label">Video Title:</label>
                            <input type="text" name="title" class="form-control" required>
                        </div>

                        <div class="mb-3">
                            <label class="form-label">Description:</label>
                            <textarea name="description" class="form-control" rows="3"></textarea>
                        </div>

                        <div class="mb-3">
                            <label class="form-label">Schedule Publish Time (Optional):</label>
                            <input type="datetime-local" name="schedule_time" class="form-control">
                            <small class="text-muted">Leave empty to publish immediately.</small>
                        </div>

                        <div class="mb-3">
                            <label class="form-label">Select Video File:</label>
                            <input type="file" name="video" class="form-control" accept="video/*" required>
                        </div>

                        <button type="submit" class="btn btn-primary">Upload Video</button>
                        <a href="/dashboard" class="btn btn-secondary ms-2">Go to Dashboard</a>
                    </form>
                </div>
            </div>
        </body>
        </html>
    `);
});

// Dashboard Route (Bootstrap Designed)
app.get('/dashboard', (req, res) => {
    db.all(`SELECT * FROM videos ORDER BY id DESC`, [], (err, rows) => {
        if (err) return res.status(500).send("Database error");

        let html = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <title>Video Dashboard</title>
            <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
            <style>
                body { background-color: #f4f7f6; }
                .card { box-shadow: 0 4px 8px rgba(0,0,0,0.1); border: none; }
                .table th { background-color: #0d6efd; color: white; }
                .status-badge { font-size: 0.9em; padding: 5px 10px; border-radius: 20px; }
                .status-uploaded { background-color: #ffc107; color: #000; }
                .status-published { background-color: #198754; color: #fff; }
            </style>
        </head>
        <body>
            <div class="container mt-5">
                <div class="d-flex justify-content-between align-items-center mb-4">
                    <h2>📊 Video Dashboard</h2>
                    <div>
                        <a href="/" class="btn btn-primary">+ Upload Video</a>
                        <a href="/auth/google" class="btn btn-outline-danger">Connect YouTube</a>
                    </div>
                </div>
                
                <div class="card p-3">
                    <table class="table table-hover align-middle">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Video Details</th>
                                <th>Schedule Time</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
        `;

        if (rows.length === 0) {
            html += `<tr><td colspan="5" class="text-center text-muted py-4">No videos uploaded yet.</td></tr>`;
        } else {
            rows.forEach(video => {
                let statusBadge = video.status === 'published' 
                    ? `<span class="badge status-badge status-published">Published</span>` 
                    : `<span class="badge status-badge status-uploaded">Uploaded</span>`;
                
                let scheduleText = video.schedule_time ? new Date(video.schedule_time).toLocaleString() : 'Immediate';

                let actionBtn = '';
                if (video.status === 'uploaded') {
                    actionBtn = `<form action="/videos/publish/${video.id}" method="POST" style="margin:0;">
                                    <button type="submit" class="btn btn-success btn-sm">Publish to YouTube</button>
                                 </form>`;
                } else {
                    actionBtn = `<a href="${video.r2_url}" target="_blank" class="btn btn-outline-primary btn-sm">Watch Video</a>`;
                }

                let desc = video.description ? video.description.substring(0, 40) : 'No description';

                html += `
                    <tr>
                        <td><b>${video.id}</b></td>
                        <td>
                            <strong>${video.title}</strong><br>
                            <small class="text-muted">${desc}...</small>
                        </td>
                        <td><small>${scheduleText}</small></td>
                        <td>${statusBadge}</td>
                        <td>${actionBtn}</td>
                    </tr>
                `;
            });
        }

        html += `
                        </tbody>
                    </table>
                </div>
            </div>
        </body>
        </html>
        `;
        res.send(html);
    });
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`✅ Server is running: http://localhost:${PORT}`);
});