const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// قاعدة البيانات – تأكدي من وجود ملف database.sqlite في مجلد backend
const db = new sqlite3.Database(path.join(__dirname, 'database.sqlite'));

// إنشاء الجداول وإدخال البيانات إذا لزم الأمر (نفس الكود السابق)
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    description TEXT,
    level TEXT,
    duration TEXT,
    instructor TEXT,
    rating REAL,
    students INTEGER,
    lessons_count INTEGER,
    price INTEGER,
    image_url TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS lessons (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id INTEGER,
    title TEXT,
    content TEXT,
    "order" INTEGER,
    FOREIGN KEY(course_id) REFERENCES courses(id) ON DELETE CASCADE
  )`);

  // إدخال بيانات تجريبية إذا كانت الجداول فارغة
  db.get(`SELECT COUNT(*) as count FROM courses`, (err, row) => {
    if (row.count === 0) {
      const courses = [
        ['React Mastery', 'Master React from basics to advanced', 'intermediate', '24h', 'Ahmed Hassan', 4.9, 15420, 48, 99, 'https://picsum.photos/id/106/300/200'],
        ['Python for Beginners', 'Start your programming journey', 'beginner', '18h', 'Sarah Mohamed', 4.8, 28500, 36, 0, 'https://picsum.photos/id/20/300/200'],
        // أضيفي باقي الكورسات
      ];
      courses.forEach(course => {
        db.run(`INSERT INTO courses (title, description, level, duration, instructor, rating, students, lessons_count, price, image_url) VALUES (?,?,?,?,?,?,?,?,?,?)`, course);
      });
      db.run(`INSERT INTO lessons (course_id, title, content, "order") VALUES (1, 'Introduction to React', 'What is React?', 1)`);
    }
  });
});

// API routes
app.get('/api/courses', (req, res) => {
  db.all(`SELECT * FROM courses`, (err, rows) => {
    if (err) res.status(500).json({ error: err.message });
    else res.json(rows);
  });
});

app.get('/api/courses/:id', (req, res) => {
  const id = req.params.id;
  db.get(`SELECT * FROM courses WHERE id = ?`, [id], (err, course) => {
    if (err) res.status(500).json({ error: err.message });
    else if (!course) res.status(404).json({ error: 'Course not found' });
    else {
      db.all(`SELECT * FROM lessons WHERE course_id = ? ORDER BY "order"`, [id], (err, lessons) => {
        course.lessons = lessons || [];
        res.json(course);
      });
    }
  });
});

// تصدير التطبيق لـ Vercel (بدون app.listen)
module.exports = app;