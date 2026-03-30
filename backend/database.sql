-- Movie App Database Schema (IMDb/OMDB Edition)
CREATE DATABASE IF NOT EXISTS movieapp;
USE movieapp;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  avatar VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Favorites Table (stores IMDb IDs)
CREATE TABLE IF NOT EXISTS favorites (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  imdb_id VARCHAR(20) NOT NULL,
  title VARCHAR(255),
  year VARCHAR(10),
  poster VARCHAR(500),
  imdb_rating VARCHAR(10),
  genre VARCHAR(200),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_favorite (user_id, imdb_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Watchlist Table (stores IMDb IDs)
CREATE TABLE IF NOT EXISTS watchlist (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  imdb_id VARCHAR(20) NOT NULL,
  title VARCHAR(255),
  year VARCHAR(10),
  poster VARCHAR(500),
  imdb_rating VARCHAR(10),
  genre VARCHAR(200),
  status ENUM('want_to_watch', 'watching', 'watched') DEFAULT 'want_to_watch',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_watchlist (user_id, imdb_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Reviews Table (stores IMDb IDs)
CREATE TABLE IF NOT EXISTS reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  imdb_id VARCHAR(20) NOT NULL,
  title VARCHAR(255),
  rating INT NOT NULL CHECK (rating BETWEEN 1 AND 10),
  review_text TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_review (user_id, imdb_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Sample admin user (password: password)
INSERT IGNORE INTO users (username, email, password) VALUES
('admin', 'admin@cinehub.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi');
