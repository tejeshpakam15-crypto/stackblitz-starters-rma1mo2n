require('dotenv').config();

const express = require('express');
const cors = require('cors');
const db = require('./config/db');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// Home API
app.get('/', (req, res) => {
  res.json({
    message: 'Student Management REST API is running!',
    status: 'Success',
  });
});

// Student routes
app.use('/api/students', require('./routes/students'));

// Start server
async function startServer() {
  try {
    await db.query('SELECT 1');

    console.log('MySQL connected successfully!');

    await db.execute(`
            CREATE TABLE IF NOT EXISTS students (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(100) NOT NULL UNIQUE,
                department VARCHAR(100) NOT NULL,
                phone VARCHAR(15) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

    console.log('Students table ready!');

    const PORT = process.env.PORT || 3000;

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Database connection failed:', error.message);
  }
}

startServer();
