const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('./database');

const app = express();
const PORT = 3001;
const SECRET_KEY = 'your-secret-key-here'; // In prod, use env var

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir);
}

// Multer setup for image uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/')
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname))
    }
});
const upload = multer({ storage: storage });

// Middleware to authenticate token
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token == null) return res.sendStatus(401);

    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
};

// Auth Routes
app.post('/api/register', async (req, res) => {
    const { username, password } = req.body;
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        db.run('INSERT INTO users (username, password_hash) VALUES (?, ?)', [username, hashedPassword], function (err) {
            if (err) {
                return res.status(400).json({ error: 'Username already exists' });
            }
            res.status(201).json({ message: 'User created successfully' });
        });
    } catch (e) {
        res.status(500).json({ error: 'Server error' });
    }
});

app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    db.get('SELECT * FROM users WHERE username = ?', [username], async (err, user) => {
        if (err || !user) {
            return res.status(400).json({ error: 'User not found' });
        }
        if (await bcrypt.compare(password, user.password_hash)) {
            const token = jwt.sign({ id: user.id, username: user.username }, SECRET_KEY);
            res.json({ token, user: { id: user.id, username: user.username } });
        } else {
            res.status(401).json({ error: 'Invalid password' });
        }
    });
});

// Meme Routes
app.post('/api/memes', authenticateToken, upload.single('image'), (req, res) => {
    const { topText, bottomText } = req.body;
    const imagePath = req.file ? `/uploads/${req.file.filename}` : null;

    if (!imagePath) return res.status(400).json({ error: 'Image required' });

    db.run('INSERT INTO memes (user_id, image_path, top_text, bottom_text) VALUES (?, ?, ?, ?)',
        [req.user.id, imagePath, topText, bottomText],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.status(201).json({ id: this.lastID, message: 'Meme saved' });
        }
    );
});

app.get('/api/memes', (req, res) => {
    db.all(`
    SELECT memes.*, users.username, 
    (SELECT COUNT(*) FROM likes WHERE likes.meme_id = memes.id) as like_count,
    EXISTS(SELECT 1 FROM likes WHERE likes.meme_id = memes.id AND likes.user_id = ?) as liked_by_user
    FROM memes 
    JOIN users ON memes.user_id = users.id 
    ORDER BY created_at DESC
  `, [req.query.userId || null], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/memes/:id/like', authenticateToken, (req, res) => {
    const memeId = req.params.id;
    const userId = req.user.id;

    // First, check if the meme belongs to the user
    db.get('SELECT user_id FROM memes WHERE id = ?', [memeId], (err, meme) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!meme) return res.status(404).json({ error: 'Meme not found' });

        // Prevent users from liking their own memes
        if (meme.user_id === userId) {
            return res.status(403).json({ error: 'You cannot like your own meme' });
        }

        db.run('INSERT INTO likes (user_id, meme_id) VALUES (?, ?)', [userId, memeId], function (err) {
            if (err) {
                // If error, maybe they already liked it, so unlike
                db.run('DELETE FROM likes WHERE user_id = ? AND meme_id = ?', [userId, memeId], (err) => {
                    if (err) return res.status(500).json({ error: err.message });
                    res.json({ message: 'Unliked' });
                });
            } else {
                res.json({ message: 'Liked' });
            }
        });
    });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
