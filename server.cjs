const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');
const bcrypt = require('bcryptjs');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root', // your MySQL username
  password: '2004', // your MySQL password
  database: 'auth_db',
  port: 3306
});

db.connect(err => {
  if (err) throw err;
  console.log('Connected to MySQL');
});

// Register endpoint
app.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  console.log('Register request body:', req.body);
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    db.query('INSERT INTO users (name, email, password) VALUES (?, ?, ?)', [name, email, hashedPassword], (err, result) => {
      if (err) {
        console.error('Registration error:', err);
        console.error('Full error object:', JSON.stringify(err, null, 2));
        let errorMsg = 'Registration failed';
        if (err.code === 'ER_DUP_ENTRY') {
          errorMsg = 'Email already exists';
        }
        return res.status(400).json({ error: errorMsg });
      }
      res.json({ message: 'Registration successful' });
    });
  } catch (err) {
    console.error('Hashing error:', err);
    res.status(500).json({ error: 'Server error during registration' });
  }
});

// Login endpoint
app.post('/login', (req, res) => {
  const { email, password } = req.body;
  db.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
    if (err || results.length === 0) return res.status(400).json({ error: 'Invalid email or password' });
    const user = results[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ error: 'Invalid email or password' });
    res.json({ message: 'Login successful', user: { id: user.id, name: user.name, email: user.email } });
  });
});

app.listen(5000, () => console.log('Server running on port 5000'));
