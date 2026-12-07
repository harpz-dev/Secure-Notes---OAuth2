-- =============================================================================
-- PostgreSQL Schema & Seed Data for Secure Notes App Architecture
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Authorization Server Database (auth_db)
-- -----------------------------------------------------------------------------
CREATE DATABASE auth_db;
\c auth_db;

-- User Credentials table for Auth Server
CREATE TABLE users (
    id VARCHAR(255) PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    enabled BOOLEAN DEFAULT TRUE
);

-- Seed Alice and Bob with 12-round BCrypt hashed passwords ("password123")
INSERT INTO users (id, username, email, password_hash, enabled) VALUES
('alice-123', 'alice', 'alice@example.com', '$2b$12$m/x6cdI//9xD58N542jWZ.kDyZOyKbnfUbk1uOvxXWzvXCJ6LsRmu', TRUE),
('bob-456', 'bob', 'bob@example.com', '$2b$12$bJGnPqv2191f8yTbtdxdDujIlUswJUvYXmlRMrr8btV1uBee6CoKu', TRUE);

-- -----------------------------------------------------------------------------
-- 2. Resource Server Database (notes_db)
-- -----------------------------------------------------------------------------
CREATE DATABASE notes_db;

-- The Resource Server's Hibernate configuration creates the notes table
-- using the encrypted Note entity.
