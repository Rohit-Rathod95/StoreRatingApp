
require("dotenv").config();

const pool = require("./db");
const bcrypt = require("bcrypt");

async function seedAdmin() {
    try {
        const {
            SEED_ADMIN_NAME,
            SEED_ADMIN_EMAIL,
            SEED_ADMIN_PASSWORD,
            SEED_ADMIN_ADDRESS
        } = process.env;

        if (
            !SEED_ADMIN_NAME ||
            !SEED_ADMIN_EMAIL ||
            !SEED_ADMIN_PASSWORD ||
            !SEED_ADMIN_ADDRESS
        ) {
            throw new Error("Missing admin environment variables");
        }

        if (
            SEED_ADMIN_NAME.trim().length < 20 ||
            SEED_ADMIN_NAME.trim().length > 60
        ) {
            throw new Error("Admin name must be 20-60 characters");
        }

        const email = SEED_ADMIN_EMAIL.trim().toLowerCase();

        const existing = await pool.query(
            "SELECT id FROM users WHERE email = $1",
            [email]
        );

        if (existing.rows.length > 0) {
            console.log("Admin account already exists.");
            return;
        }

        const roleResult = await pool.query(
            "SELECT id FROM roles WHERE name = $1",
            ["admin"]
        );

        if (roleResult.rows.length === 0) {
            throw new Error("Admin role not found");
        }

        const passwordHash = await bcrypt.hash(
            SEED_ADMIN_PASSWORD,
            12
        );

        await pool.query(
            `INSERT INTO users
            (name, email, address, password_hash, role_id)
            VALUES ($1, $2, $3, $4, $5)`,
            [
                SEED_ADMIN_NAME.trim(),
                email,
                SEED_ADMIN_ADDRESS.trim(),
                passwordHash,
                roleResult.rows[0].id
            ]
        );

        console.log("Admin account created successfully!");

    } catch (error) {
        console.error("Admin seeding failed:", error.message);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

seedAdmin();
