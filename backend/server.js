const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const JWT_SECRET = 'announcement-board-secret-key-2024';
const DB_PATH = path.join(__dirname, 'data', 'db.json');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// Initialize database
if (!fs.existsSync(path.dirname(DB_PATH))) {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
}
if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify({ users: [], announcements: [] }, null, 2));
}

// Database helpers
function readDB() {
    const data = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(data);
}

function writeDB(data) {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

// Auth middleware
function authMiddleware(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Authorization required. Please login.' });
    }
    try {
        req.user = jwt.verify(authHeader.split(' ')[1], JWT_SECRET);
        next();
    } catch (error) {
        return res.status(401).json({ error: 'Invalid or expired token. Please login again.' });
    }
}

// ============ AUTH ROUTES ============

// Signup
app.post('/api/auth/signup', async (req, res) => {
    try {
        const { username, email, password } = req.body;
        
        if (!username || !email || !password) {
            return res.status(400).json({ error: 'All fields are required' });
        }
        
        if (password.length < 6) {
            return res.status(400).json({ error: 'Password must be at least 6 characters' });
        }
        
        const db = readDB();
        
        // Check if email already exists
        const existingUser = db.users.find(u => u.email === email);
        if (existingUser) {
            return res.status(400).json({ error: 'Email already registered' });
        }
        
        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Create user
        const user = {
            id: Date.now().toString(),
            username,
            email,
            password: hashedPassword,
            createdAt: new Date().toISOString()
        };
        
        db.users.push(user);
        writeDB(db);
        
        console.log('New user created:', email);
        
        res.status(201).json({
            message: 'Account created successfully!',
            user: { id: user.id, username: user.username, email: user.email }
        });
        
    } catch (error) {
        console.error('Signup error:', error);
        res.status(500).json({ error: 'Error creating account. Please try again.' });
    }
});

// Login
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        }
        
        const db = readDB();
        const user = db.users.find(u => u.email === email);
        
        if (!user) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }
        
        // Check password
        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }
        
        // Generate token
        const token = jwt.sign(
            { id: user.id, email: user.email },
            JWT_SECRET,
            { expiresIn: '24h' }
        );
        
        console.log('User logged in:', email);
        
        res.json({
            message: 'Login successful!',
            token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email
            }
        });
        
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Error logging in. Please try again.' });
    }
});

// Get Profile
app.get('/api/auth/profile', authMiddleware, (req, res) => {
    const db = readDB();
    const user = db.users.find(u => u.id === req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    res.json({
        user: { id: user.id, username: user.username, email: user.email }
    });
});

// Forgot Password
app.post('/api/auth/forgot-password', (req, res) => {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });
    
    const db = readDB();
    const user = db.users.find(u => u.email === email);
    
    if (!user) {
        return res.status(404).json({ error: 'No account found with this email' });
    }
    
    res.json({
        message: `Account found! Your username is "${user.username}". Please create a new account or contact support.`,
        username: user.username
    });
});

// ============ ANNOUNCEMENT ROUTES ============

// Get all announcements
app.get('/api/announcements', (req, res) => {
    const db = readDB();
    const announcements = db.announcements.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(announcements);
});

// Get single announcement
app.get('/api/announcements/:id', (req, res) => {
    const db = readDB();
    const announcement = db.announcements.find(a => a.id === req.params.id);
    if (!announcement) return res.status(404).json({ error: 'Announcement not found' });
    res.json(announcement);
});

// Create announcement
app.post('/api/announcements', authMiddleware, (req, res) => {
    const db = readDB();
    const { title, content, category } = req.body;
    
    if (!title || !content) {
        return res.status(400).json({ error: 'Title and content are required' });
    }
    
    const announcement = {
        id: Date.now().toString(),
        title,
        content,
        category: category || 'General',
        authorId: req.user.id,
        author: req.user.email,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    db.announcements.push(announcement);
    writeDB(db);
    
    console.log('Announcement created:', title);
    res.status(201).json(announcement);
});

// Update announcement
app.put('/api/announcements/:id', authMiddleware, (req, res) => {
    const db = readDB();
    const index = db.announcements.findIndex(a => a.id === req.params.id);
    
    if (index === -1) return res.status(404).json({ error: 'Announcement not found' });
    if (db.announcements[index].authorId !== req.user.id) {
        return res.status(403).json({ error: 'Not authorized to edit this announcement' });
    }
    
    db.announcements[index] = {
        ...db.announcements[index],
        title: req.body.title || db.announcements[index].title,
        content: req.body.content || db.announcements[index].content,
        category: req.body.category || db.announcements[index].category,
        updatedAt: new Date().toISOString()
    };
    
    writeDB(db);
    res.json(db.announcements[index]);
});

// Delete announcement
app.delete('/api/announcements/:id', authMiddleware, (req, res) => {
    const db = readDB();
    const index = db.announcements.findIndex(a => a.id === req.params.id);
    
    if (index === -1) return res.status(404).json({ error: 'Announcement not found' });
    if (db.announcements[index].authorId !== req.user.id) {
        return res.status(403).json({ error: 'Not authorized to delete this announcement' });
    }
    
    db.announcements.splice(index, 1);
    writeDB(db);
    res.json({ message: 'Announcement deleted successfully' });
});

// Serve frontend
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

// Start server
app.listen(PORT, () => {
    console.log('========================================');
    console.log(`  Server running on http://localhost:${PORT}`);
    console.log(`  API: http://localhost:${PORT}/api`);
    console.log('========================================');
});