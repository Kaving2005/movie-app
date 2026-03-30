const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/movies', require('./routes/movies'));
app.use('/api/user', require('./routes/user'));
app.use('/api/omdb', require('./routes/omdb'));

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Movie App API is running 🎬', timestamp: new Date().toISOString() });
});

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error', error: err.message });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`🎬 OMDB: ${process.env.OMDB_API_KEY ? '✅ Key set' : '⚠️  No key — get one free at omdbapi.com'}`);
});

module.exports = app;
