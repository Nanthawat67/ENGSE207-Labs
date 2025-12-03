const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = 3001;

app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*'); 
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    next();
});

app.use(express.json());

app.use(express.static(path.join(__dirname, 'public')));

const db = new sqlite3.Database('./database/tasks.db', (err) => {
    if (err) {
        console.error('Could not connect to database', err.message);
    } else {
        console.log('Connected to SQLite database.');
    }
});

app.get('/api/tasks', (req, res) => {
    db.all('SELECT * FROM tasks', [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else {
            res.json({ tasks: rows });
        }
    });
});

app.post('/api/tasks', (req, res) => {
    const { title, description, priority } = req.body;
    db.run(
        'INSERT INTO tasks (title, description, priority) VALUES (?, ?, ?)',
        [title, description, priority],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
            } else {
                res.status(201).json({ id: this.lastID });
            }
        }
    );
});

app.put('/api/tasks/:id', (req, res) => {
    const { title, description, priority } = req.body;
    const { id } = req.params;
    db.run(
        'UPDATE tasks SET title = ?, description = ?, priority = ? WHERE id = ?',
        [title, description, priority, id],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
            } else {
                res.json({ updated: this.changes });
            }
        }
    );
});

app.delete('/api/tasks/:id', (req, res) => {
    const { id } = req.params;
    db.run('DELETE FROM tasks WHERE id = ?', [id], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
        } else {
            res.json({ deleted: this.changes });
        }
    });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
