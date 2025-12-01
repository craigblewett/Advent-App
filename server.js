import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;

app.use(cors());
app.use(bodyParser.json());

// API endpoint to save day content
app.post('/api/save', (req, res) => {
    const { day, content } = req.body;

    if (!day || !content) {
        return res.status(400).json({ error: 'Day and content are required' });
    }

    const filePath = path.join(__dirname, 'public', 'days', `day${day}.txt`);

    try {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Saved content for Day ${day}`);
        res.json({ success: true, message: `Day ${day} saved successfully` });
    } catch (err) {
        console.error('Error writing file:', err);
        res.status(500).json({ error: 'Failed to save file' });
    }
});

// --- User System API ---

const USERS_FILE = path.join(__dirname, 'users.json');

// Helper to read users
const readUsers = () => {
    if (!fs.existsSync(USERS_FILE)) return [];
    const data = fs.readFileSync(USERS_FILE, 'utf8');
    try {
        return JSON.parse(data);
    } catch (e) {
        return [];
    }
};

// Helper to write users
const writeUsers = (users) => {
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf8');
};

// GET all users
app.get('/api/users', (req, res) => {
    const users = readUsers();
    res.json(users);
});

// POST create user
app.post('/api/users', (req, res) => {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: 'Name is required' });

    const users = readUsers();
    if (users.find(u => u.name === name)) {
        return res.status(400).json({ error: 'User already exists' });
    }

    const newUser = {
        id: Date.now().toString(),
        name,
        completedDays: []
    };

    users.push(newUser);
    writeUsers(users);
    res.json(newUser);
});

// POST update progress
app.post('/api/progress', (req, res) => {
    const { userId, day } = req.body;
    if (!userId || !day) return res.status(400).json({ error: 'UserId and Day are required' });

    const users = readUsers();
    const userIndex = users.findIndex(u => u.id === userId);

    if (userIndex === -1) return res.status(404).json({ error: 'User not found' });

    const user = users[userIndex];
    if (!user.completedDays.includes(day)) {
        user.completedDays.push(day);
        writeUsers(users);
    }

    res.json(user);
});

// --- Reflections API ---

const REFLECTIONS_FILE = path.join(__dirname, 'reflections.json');

// Helper to read reflections
const readReflections = () => {
    if (!fs.existsSync(REFLECTIONS_FILE)) return [];
    const data = fs.readFileSync(REFLECTIONS_FILE, 'utf8');
    try {
        return JSON.parse(data);
    } catch (e) {
        return [];
    }
};

// Helper to write reflections
const writeReflections = (reflections) => {
    fs.writeFileSync(REFLECTIONS_FILE, JSON.stringify(reflections, null, 2), 'utf8');
};

// GET all reflections
app.get('/api/reflections', (req, res) => {
    const reflections = readReflections();
    // Sort by timestamp desc
    reflections.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    res.json(reflections);
});

// POST create reflection
app.post('/api/reflections', (req, res) => {
    const { userId, userName, day, text } = req.body;
    if (!userId || !day || !text) return res.status(400).json({ error: 'Missing required fields' });

    const reflections = readReflections();

    const newReflection = {
        id: Date.now().toString(),
        userId,
        userName,
        day,
        text,
        timestamp: new Date().toISOString()
    };

    reflections.push(newReflection);
    writeReflections(reflections);
    res.json(newReflection);
});

// DELETE user
app.delete('/api/users/:id', (req, res) => {
    const { id } = req.params;
    const users = readUsers();
    const newUsers = users.filter(u => u.id !== id);

    if (users.length === newUsers.length) {
        return res.status(404).json({ error: 'User not found' });
    }

    writeUsers(newUsers);
    res.json({ success: true, message: 'User deleted' });
});

// DELETE reflection
app.delete('/api/reflections/:id', (req, res) => {
    const { id } = req.params;
    const reflections = readReflections();
    const newReflections = reflections.filter(r => r.id !== id);

    if (reflections.length === newReflections.length) {
        return res.status(404).json({ error: 'Reflection not found' });
    }

    writeReflections(newReflections);
    res.json({ success: true, message: 'Reflection deleted' });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
