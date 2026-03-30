const express = require('express');
const router = express.Router();
const db = require('../config/db');
const authMiddleware = require('../middleware/auth');

// GET /api/movies - Get all movies with optional search/filter
router.get('/', async (req, res) => {
  try {
    const { search, genre, year, sort = 'rating', order = 'DESC', page = 1, limit = 12 } = req.query;
    const offset = (page - 1) * limit;

    let query = 'SELECT * FROM movies WHERE 1=1';
    let params = [];

    if (search) {
      query += ' AND (title LIKE ? OR director LIKE ? OR cast_members LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    if (genre) {
      query += ' AND genre LIKE ?';
      params.push(`%${genre}%`);
    }
    if (year) {
      query += ' AND release_year = ?';
      params.push(year);
    }

    const validSort = ['rating', 'release_year', 'title', 'created_at'];
    const sortField = validSort.includes(sort) ? sort : 'rating';
    const sortOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    query += ` ORDER BY ${sortField} ${sortOrder}`;

    const countQuery = query.replace('SELECT *', 'SELECT COUNT(*) as total');
    const [countResult] = await db.query(countQuery, params);
    const total = countResult[0].total;

    query += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [movies] = await db.query(query, params);

    res.json({
      movies,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/movies/genres - Get distinct genres
router.get('/genres', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT DISTINCT genre FROM movies WHERE genre IS NOT NULL ORDER BY genre');
    const genres = rows.map(r => r.genre).filter(Boolean);
    res.json(genres);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/movies/:id - Get single movie
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM movies WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Movie not found.' });

    // Get reviews for this movie
    const [reviews] = await db.query(
      `SELECT r.*, u.username, u.avatar 
       FROM reviews r 
       JOIN users u ON r.user_id = u.id 
       WHERE r.movie_id = ? 
       ORDER BY r.created_at DESC`,
      [req.params.id]
    );

    res.json({ ...rows[0], reviews });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// POST /api/movies - Add a movie (auth required)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const {
      title, description, genre, release_year, director,
      cast_members, rating, poster_url, trailer_url,
      duration_minutes, language, country
    } = req.body;

    if (!title) return res.status(400).json({ message: 'Title is required.' });

    const [result] = await db.query(
      `INSERT INTO movies 
       (title, description, genre, release_year, director, cast_members, rating, poster_url, trailer_url, duration_minutes, language, country, created_by) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [title, description, genre, release_year, director, cast_members, rating || 0, poster_url, trailer_url, duration_minutes, language, country, req.user.id]
    );

    const [movie] = await db.query('SELECT * FROM movies WHERE id = ?', [result.insertId]);
    res.status(201).json(movie[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT /api/movies/:id - Update a movie (auth required)
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const {
      title, description, genre, release_year, director,
      cast_members, rating, poster_url, trailer_url,
      duration_minutes, language, country
    } = req.body;

    await db.query(
      `UPDATE movies SET title=?, description=?, genre=?, release_year=?, director=?, cast_members=?, 
       rating=?, poster_url=?, trailer_url=?, duration_minutes=?, language=?, country=? WHERE id=?`,
      [title, description, genre, release_year, director, cast_members, rating, poster_url, trailer_url, duration_minutes, language, country, req.params.id]
    );

    const [movie] = await db.query('SELECT * FROM movies WHERE id = ?', [req.params.id]);
    res.json(movie[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// DELETE /api/movies/:id - Delete a movie (auth required)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    await db.query('DELETE FROM movies WHERE id = ?', [req.params.id]);
    res.json({ message: 'Movie deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
