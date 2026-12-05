
-- =========================================
-- 1. ROLES TABLE
-- =========================================

CREATE TABLE roles (
    id SERIAL PRIMARY KEY,
    name VARCHAR(30) UNIQUE NOT NULL
);

INSERT INTO roles (name)
VALUES
    ('admin'),
    ('normal_user'),
    ('store_owner');


-- =========================================
-- 2. USERS TABLE
-- =========================================

CREATE TABLE users (
    id SERIAL PRIMARY KEY,

    name VARCHAR(60) NOT NULL
        CHECK (char_length(name) BETWEEN 20 AND 60),

    email VARCHAR(255) UNIQUE NOT NULL,

    address VARCHAR(400) NOT NULL
        CHECK (char_length(address) <= 400),

    password_hash VARCHAR(255) NOT NULL,

    role_id INTEGER NOT NULL
        REFERENCES roles(id),

    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);


-- =========================================
-- 3. STORES TABLE
-- =========================================

CREATE TABLE stores (
    id SERIAL PRIMARY KEY,

    name VARCHAR(100) NOT NULL,

    email VARCHAR(255) UNIQUE NOT NULL,

    address VARCHAR(400) NOT NULL,

    owner_id INTEGER UNIQUE
        REFERENCES users(id)
        ON DELETE SET NULL,

    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);


-- =========================================
-- 4. RATINGS TABLE
-- =========================================

CREATE TABLE ratings (
    id SERIAL PRIMARY KEY,

    user_id INTEGER NOT NULL
        REFERENCES users(id)
        ON DELETE CASCADE,

    store_id INTEGER NOT NULL
        REFERENCES stores(id)
        ON DELETE CASCADE,

    rating INTEGER NOT NULL
        CHECK (rating BETWEEN 1 AND 5),

    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT unique_user_store_rating
        UNIQUE (user_id, store_id)
);


-- =========================================
-- 5. INDEXES
-- =========================================

CREATE INDEX idx_users_role_id
ON users(role_id);

CREATE INDEX idx_users_name
ON users(name);

CREATE INDEX idx_users_email
ON users(email);

CREATE INDEX idx_stores_name
ON stores(name);

CREATE INDEX idx_stores_address
ON stores(address);

CREATE INDEX idx_ratings_store_id
ON ratings(store_id);

CREATE INDEX idx_ratings_user_id
ON ratings(user_id);
