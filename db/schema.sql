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
\c notes_db;

-- Notes Table (Resource Ownership linked via stable user 'sub' identifier)
CREATE TABLE notes (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    owner_id VARCHAR(255) NOT NULL, -- Corresponds to JWT 'sub' (e.g. alice-123)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Seed Notes for Alice and Bob
INSERT INTO notes (title, content, owner_id) VALUES
('Alice Cryptanalysis Note', 'RSA private keys must remain secret. OAuth 2.0 uses RS256 token signatures.', 'alice-123'),
('Alice Project Goals', 'Complete Spring Boot and React PKCE integration for Secure Notes App.', 'alice-123'),
('Bob Secret Research', 'Zero-Knowledge Proofs and lattice-based cryptography notes.', 'bob-456');
