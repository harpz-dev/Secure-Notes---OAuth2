#!/bin/bash
set -e

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<-EOSQL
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
    ('alice-123', 'alice', 'alice@example.com', '$2b$12$m/x6cdI//9xD58N542jWZ.kDyZOyKbnfUbk1uOvxXWzvXCJ6LsRmu', TRUE),
    ('bob-456', 'bob', 'bob@example.com', '$2b$12$bJGnPqv2191f8yTbtdxdDujIlUswJUvYXmlRMrr8btV1uBee6CoKu', TRUE);
EOSQL
