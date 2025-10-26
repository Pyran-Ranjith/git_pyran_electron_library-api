const express = require('express');
const mysql = require('mysql2');
const path = require('path');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
// Serve static files from public folder
app.use(express.static(path.join(__dirname, 'public')));

// MySQL Connection
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'aruni_umega_library_management'
});

// Connect to MySQL
db.connect((err) => {
  if (err) {
    console.error('MySQL connection error:', err);
    // Don't exit in Electron app, just log the error
    if (!process.versions.electron) {
      process.exit(1);
    }
  } else {
    console.log('Connected to MySQL database');
  }
});


// Members API Route - ADD THIS
app.get('/api/members', (req, res) => {
  const query = 'SELECT * FROM members';
  db.query(query, (err, results) => {
    if (err) {
      console.error('Error fetching members:', err);
      res.status(500).json({ error: 'Failed to fetch members' });
    } else {
      res.json(results);
    }
  });
});



// Your existing API routes
app.get('/api/books', (req, res) => {
  const query = 'SELECT * FROM books';
  db.query(query, (err, results) => {
    if (err) {
      console.error('Error fetching books:', err);
      res.status(500).json({ error: 'Failed to fetch books' });
    } else {
      res.json(results);
    }
  });
});

app.post('/api/books', (req, res) => {
  const { title, author, isbn, published_year, quantity } = req.body;
  const query = 'INSERT INTO books (title, author, isbn, published_year, quantity) VALUES (?, ?, ?, ?, ?)';
  
  db.query(query, [title, author, isbn, published_year, quantity], (err, results) => {
    if (err) {
      console.error('Error adding book:', err);
      res.status(500).json({ error: 'Failed to add book' });
    } else {
      res.json({ id: results.insertId, message: 'Book added successfully' });
    }
  });
});

app.put('/api/books/:id', (req, res) => {
  const bookId = req.params.id;
  const { title, author, isbn, published_year, quantity } = req.body;
  const query = 'UPDATE books SET title=?, author=?, isbn=?, published_year=?, quantity=? WHERE id=?';
  
  db.query(query, [title, author, isbn, published_year, quantity, bookId], (err, results) => {
    if (err) {
      console.error('Error updating book:', err);
      res.status(500).json({ error: 'Failed to update book' });
    } else {
      res.json({ message: 'Book updated successfully' });
    }
  });
});

app.delete('/api/books/:id', (req, res) => {
  const bookId = req.params.id;
  const query = 'DELETE FROM books WHERE id=?';
  
  db.query(query, [bookId], (err, results) => {
    if (err) {
      console.error('Error deleting book:', err);
      res.status(500).json({ error: 'Failed to delete book' });
    } else {
      res.json({ message: 'Book deleted successfully' });
    }
  });
});

// Serve the main page from public folder
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Handle all other routes by serving index.html (for client-side routing)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server only if not in Electron production build or in development
if (!process.versions.electron || process.env.NODE_ENV === 'development') {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Serving static files from: ${path.join(__dirname, 'public')}`);
  });
} else {
  console.log('Electron production mode - server will be started by main process');
}

module.exports = app;