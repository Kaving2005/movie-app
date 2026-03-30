const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');

// ── FAVORITES ─────────────────────────────────────────────

router.get('/favorites', auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM favorites WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.post('/favorites', auth, async (req, res) => {
  try {
    const { movie_id, title, year, poster, imdb_rating, genre } = req.body;
    const imdb_id = movie_id; // movie_id IS the imdbID from frontend

    const [existing] = await db.query(
      'SELECT id FROM favorites WHERE user_id = ? AND imdb_id = ?',
      [req.user.id, imdb_id]
    );

    if (existing.length > 0) {
      await db.query('DELETE FROM favorites WHERE user_id = ? AND imdb_id = ?', [req.user.id, imdb_id]);
      res.json({ favorited: false, message: 'Removed from favorites.' });
    } else {
      await db.query(
        'INSERT INTO favorites (user_id, imdb_id, title, year, poster, imdb_rating, genre) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [req.user.id, imdb_id, title || null, year || null, poster || null, imdb_rating || null, genre || null]
      );
      res.json({ favorited: true, message: 'Added to favorites.' });
    }
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ── WATCHLIST ─────────────────────────────────────────────

router.get('/watchlist', auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM watchlist WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.post('/watchlist', auth, async (req, res) => {
  try {
    const { movie_id, status = 'want_to_watch', title, year, poster, imdb_rating, genre } = req.body;
    const imdb_id = movie_id;

    await db.query(
      `INSERT INTO watchlist (user_id, imdb_id, title, year, poster, imdb_rating, genre, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE status = VALUES(status)`,
      [req.user.id, imdb_id, title || null, year || null, poster || null, imdb_rating || null, genre || null, status]
    );
    res.json({ message: 'Watchlist updated.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.delete('/watchlist/:imdbId', auth, async (req, res) => {
  try {
    await db.query('DELETE FROM watchlist WHERE user_id = ? AND imdb_id = ?', [req.user.id, req.params.imdbId]);
    res.json({ message: 'Removed from watchlist.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ── REVIEWS ───────────────────────────────────────────────

router.post('/reviews', auth, async (req, res) => {
  try {
    const { movie_id, rating, review_text, title } = req.body;
    const imdb_id = movie_id;

    await db.query(
      `INSERT INTO reviews (user_id, imdb_id, title, rating, review_text)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE rating = VALUES(rating), review_text = VALUES(review_text)`,
      [req.user.id, imdb_id, title || null, rating, review_text || null]
    );
    res.json({ message: 'Review saved.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.get('/reviews', auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM reviews WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
