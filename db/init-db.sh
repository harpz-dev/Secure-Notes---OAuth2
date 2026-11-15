#!/bin/bash
set -e

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<'EOSQL'
    CREATE DATABASE auth_db;
    CREATE DATABASE notes_db;
EOSQL

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "auth_db" <<'EOSQL'
    CREATE TABLE users (
        id VARCHAR(255) PRIMARY KEY,
        username VARCHAR(100) NOT NULL UNIQUE,
        email VARCHAR(255) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        enabled BOOLEAN DEFAULT TRUE
    );

    INSERT INTO users (id, username, email, password_hash, enabled) VALUES
    ('alice-123', 'alice', 'alice@example.com', '$2a$10$dXJ3SW6G7P50lGmMkkmwe.Nxfws1x8wbEqDSJBTvgUrQUcVct74DG', TRUE),
    ('bob-456', 'bob', 'bob@example.com', '$2a$10$8.UnVuG9HHgffUDAlk8qfOZ0tAJlnRgAfJCXnuKNRc00PBwIF/V/q', TRUE);
EOSQL

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "notes_db" <<'EOSQL'
    CREATE TABLE notes (
        id BIGSERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        content TEXT NOT NULL,
        owner_id VARCHAR(255) NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );

    INSERT INTO notes (title, content, owner_id) VALUES
    ('Alice Cryptanalysis Note', 'RSA private keys must remain secret. OAuth 2.0 uses RS256 token signatures.', 'alice-123'),
    ('Alice Project Goals', 'Complete Spring Boot and React PKCE integration for Secure Notes App.', 'alice-123'),
    ('Bob Secret Research', 'Zero-Knowledge Proofs and lattice-based cryptography notes.', 'bob-456');
EOSQL
