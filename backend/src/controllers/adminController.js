
const pool = require("../config/db");

const getDashboard = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                (SELECT COUNT(*) FROM users)::int AS total_users,
                (SELECT COUNT(*) FROM stores)::int AS total_stores,
                (SELECT COUNT(*) FROM ratings)::int AS total_ratings
        `);

        return res.status(200).json({
            message: "Dashboard statistics fetched successfully",
            statistics: result.rows[0]
        });

    } catch (error) {
        console.error("Dashboard error:", error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

const bcrypt = require("bcrypt");

const createUser = async (req, res) => {
    try {
        const { name, email, address, password, role } = req.body;

        // Required fields
        if (!name || !email || !address || !password || !role) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        // Name validation
        const trimmedName = name.trim();

        if (trimmedName.length < 20 || trimmedName.length > 60) {
            return res.status(400).json({
                message: "Name must contain 20-60 characters"
            });
        }

        // Address validation
        if (address.trim().length > 400) {
            return res.status(400).json({
                message: "Address cannot exceed 400 characters"
            });
        }

        // Email validation
        const normalizedEmail = email.trim().toLowerCase();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(normalizedEmail)) {
            return res.status(400).json({
                message: "Invalid email address"
            });
        }

        // Password validation
        const passwordRegex =
            /^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,16}$/;

        if (!passwordRegex.test(password)) {
            return res.status(400).json({
                message: "Password must be 8-16 characters with uppercase and special character"
            });
        }

        // Allowed roles
        const allowedRoles = [
            "admin",
            "normal_user",
            "store_owner"
        ];

        if (!allowedRoles.includes(role)) {
            return res.status(400).json({
                message: "Invalid user role"
            });
        }

        // Hash password
        const passwordHash = await bcrypt.hash(password, 12);

        // Create user
        const result = await pool.query(
            `INSERT INTO users
            (name, email, address, password_hash, role_id)
            VALUES (
                $1, $2, $3, $4,
                (SELECT id FROM roles WHERE name = $5)
            )
            RETURNING id, name, email, address, role_id`,
            [
                trimmedName,
                normalizedEmail,
                address.trim(),
                passwordHash,
                role
            ]
        );

        return res.status(201).json({
            message: "User created successfully",
            user: {
                ...result.rows[0],
                role
            }
        });

    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                message: "Email already exists"
            });
        }

        console.error("Create user error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

const getUsers = async (req, res) => {
    try {
        const {
            name,
            email,
            address,
            role,
            sortBy = "created_at",
            order = "DESC",
            page = 1,
            limit = 10
        } = req.query;

        // Validate pagination
        const pageNumber = Number(page);
        const limitNumber = Number(limit);

        if (
            !Number.isInteger(pageNumber) ||
            pageNumber < 1 ||
            !Number.isInteger(limitNumber) ||
            limitNumber < 1 ||
            limitNumber > 100
        ) {
            return res.status(400).json({
                message: "Invalid pagination parameters"
            });
        }

        // Whitelist sortable columns
        const allowedSortFields = {
            name: "u.name",
            email: "u.email",
            address: "u.address",
            role: "rl.name",
            created_at: "u.created_at"
        };

        const sortColumn = allowedSortFields[sortBy];

        if (!sortColumn) {
            return res.status(400).json({
                message: "Invalid sort field"
            });
        }

        const sortOrder = order.toUpperCase();

        if (!["ASC", "DESC"].includes(sortOrder)) {
            return res.status(400).json({
                message: "Order must be ASC or DESC"
            });
        }

        // Build parameterized filters
        const conditions = [];
        const values = [];

        if (name) {
            values.push(`%${name.trim()}%`);
            conditions.push(`u.name ILIKE $${values.length}`);
        }

        if (email) {
            values.push(`%${email.trim()}%`);
            conditions.push(`u.email ILIKE $${values.length}`);
        }

        if (address) {
            values.push(`%${address.trim()}%`);
            conditions.push(`u.address ILIKE $${values.length}`);
        }

        if (role) {
            const allowedRoles = [
                "admin",
                "normal_user",
                "store_owner"
            ];

            if (!allowedRoles.includes(role)) {
                return res.status(400).json({
                    message: "Invalid role filter"
                });
            }

            values.push(role);
            conditions.push(`rl.name = $${values.length}`);
        }

        const whereClause = conditions.length
            ? `WHERE ${conditions.join(" AND ")}`
            : "";

        // Total matching users
        const countResult = await pool.query(
            `SELECT COUNT(*)::int AS total
             FROM users u
             JOIN roles rl ON u.role_id = rl.id
             ${whereClause}`,
            values
        );

        const total = countResult.rows[0].total;

        // Pagination
        const offset = (pageNumber - 1) * limitNumber;

        const queryValues = [
            ...values,
            limitNumber,
            offset
        ];

        const result = await pool.query(
            `SELECT
                u.id,
                u.name,
                u.email,
                u.address,
                rl.name AS role,
                CASE
                    WHEN rl.name = 'store_owner'
                    THEN (
                        SELECT ROUND(AVG(r.rating), 2)
                        FROM stores s
                        LEFT JOIN ratings r ON r.store_id = s.id
                        WHERE s.owner_id = u.id
                    )
                    ELSE NULL
                END AS average_rating,
                u.created_at

             FROM users u
             JOIN roles rl ON u.role_id = rl.id

             ${whereClause}

             ORDER BY ${sortColumn} ${sortOrder}, u.id ASC

             LIMIT $${values.length + 1}
             OFFSET $${values.length + 2}`,
            queryValues
        );

        return res.status(200).json({
            message: "Users fetched successfully",

            pagination: {
                total,
                page: pageNumber,
                limit: limitNumber,
                totalPages: Math.ceil(total / limitNumber)
            },

            users: result.rows
        });

    } catch (error) {
        console.error("Get users error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};


const getUserById = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate user ID
        if (!/^[1-9]\d*$/.test(id)) {
            return res.status(400).json({
                message: "Invalid user ID"
            });
        }

        const result = await pool.query(
            `SELECT
                u.id,
                u.name,
                u.email,
                u.address,
                rl.name AS role,
                u.created_at,

                CASE
                    WHEN rl.name = 'store_owner'
                    THEN (
                        SELECT ROUND(AVG(r.rating), 2)
                        FROM stores s
                        LEFT JOIN ratings r
                            ON r.store_id = s.id
                        WHERE s.owner_id = u.id
                    )
                    ELSE NULL
                END AS average_rating

            FROM users u
            JOIN roles rl ON u.role_id = rl.id
            WHERE u.id = $1`,
            [Number(id)]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json({
            message: "User details fetched successfully",
            user: result.rows[0]
        });

    } catch (error) {
        console.error("Get user error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

const createStore = async (req, res) => {
    try {
        const { name, email, address, ownerId } = req.body;

        // Required fields
        if (!name || !email || !address || ownerId === undefined) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const storeName = name.trim();
        const normalizedEmail = email.trim().toLowerCase();
        const storeAddress = address.trim();

        if (!storeName || !normalizedEmail || !storeAddress) {
            return res.status(400).json({
                message: "Fields cannot be empty"
            });
        }

        if (storeAddress.length > 400) {
            return res.status(400).json({
                message: "Address cannot exceed 400 characters"
            });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(normalizedEmail)) {
            return res.status(400).json({
                message: "Invalid email address"
            });
        }

        const parsedOwnerId = Number(ownerId);

        if (!Number.isInteger(parsedOwnerId) || parsedOwnerId <= 0) {
            return res.status(400).json({
                message: "Invalid owner ID"
            });
        }

        // Verify that the owner exists and has the store_owner role
        const ownerResult = await pool.query(
            `SELECT u.id, u.name, u.email
             FROM users u
             JOIN roles r ON r.id = u.role_id
             WHERE u.id = $1 AND r.name = 'store_owner'`,
            [parsedOwnerId]
        );

        if (ownerResult.rows.length === 0) {
            return res.status(400).json({
                message: "Store owner not found. Provide an existing store_owner user ID."
            });
        }

        // Create store
        const result = await pool.query(
            `INSERT INTO stores (name, email, address, owner_id)
             VALUES ($1, $2, $3, $4)
             RETURNING id, name, email, address, owner_id, created_at`,
            [storeName, normalizedEmail, storeAddress, parsedOwnerId]
        );

        return res.status(201).json({
            message: "Store created successfully",
            store: {
                ...result.rows[0],
                owner: ownerResult.rows[0]
            }
        });

    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                message: "Store email already exists or this owner already has a store"
            });
        }

        console.error("Create store error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

const getStores = async (req, res) => {
    try {
        const {
            name,
            email,
            address,
            ownerName,
            sortBy = "created_at",
            order = "DESC",
            page = 1,
            limit = 10
        } = req.query;

        // Validate pagination
        const pageNumber = Number(page);
        const limitNumber = Number(limit);

        if (
            !Number.isInteger(pageNumber) ||
            pageNumber < 1 ||
            !Number.isInteger(limitNumber) ||
            limitNumber < 1 ||
            limitNumber > 100
        ) {
            return res.status(400).json({
                message: "Invalid pagination parameters"
            });
        }

        // Whitelist sortable fields
        const allowedSortFields = {
            name: "s.name",
            email: "s.email",
            address: "s.address",
            owner_name: "u.name",
            average_rating: "average_rating",
            created_at: "s.created_at"
        };

        const sortColumn = allowedSortFields[sortBy];

        if (!sortColumn) {
            return res.status(400).json({
                message: "Invalid sort field"
            });
        }

        const sortOrder = order.toUpperCase();

        if (!["ASC", "DESC"].includes(sortOrder)) {
            return res.status(400).json({
                message: "Order must be ASC or DESC"
            });
        }

        // Build parameterized filters
        const conditions = [];
        const values = [];

        if (name) {
            values.push(`%${name.trim()}%`);
            conditions.push(`s.name ILIKE $${values.length}`);
        }

        if (email) {
            values.push(`%${email.trim()}%`);
            conditions.push(`s.email ILIKE $${values.length}`);
        }

        if (address) {
            values.push(`%${address.trim()}%`);
            conditions.push(`s.address ILIKE $${values.length}`);
        }

        if (ownerName) {
            values.push(`%${ownerName.trim()}%`);
            conditions.push(`u.name ILIKE $${values.length}`);
        }

        const whereClause = conditions.length
            ? `WHERE ${conditions.join(" AND ")}`
            : "";

        // Count matching stores
        const countResult = await pool.query(
            `SELECT COUNT(*)::int AS total
             FROM stores s
             JOIN users u ON u.id = s.owner_id
             ${whereClause}`,
            values
        );

        const total = countResult.rows[0].total;

        // Pagination
        const offset = (pageNumber - 1) * limitNumber;

        const queryValues = [
            ...values,
            limitNumber,
            offset
        ];

        // Fetch stores with owner details and average rating
        const result = await pool.query(
            `SELECT
                s.id,
                s.name,
                s.email,
                s.address,
                s.created_at,
                u.id AS owner_id,
                u.name AS owner_name,
                u.email AS owner_email,
                ROUND(AVG(r.rating)::numeric, 2) AS average_rating,
                COUNT(r.id)::int AS total_ratings

             FROM stores s
             JOIN users u ON u.id = s.owner_id
             LEFT JOIN ratings r ON r.store_id = s.id

             ${whereClause}

             GROUP BY s.id, u.id

             ORDER BY ${sortColumn} ${sortOrder} NULLS LAST, s.id ASC

             LIMIT $${values.length + 1}
             OFFSET $${values.length + 2}`,
            queryValues
        );

        return res.status(200).json({
            message: "Stores fetched successfully",

            pagination: {
                total,
                page: pageNumber,
                limit: limitNumber,
                totalPages: Math.ceil(total / limitNumber)
            },

            stores: result.rows
        });

    } catch (error) {
        console.error("Get stores error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

module.exports = {
    getDashboard,
    createUser,
    getUsers,
    getUserById,
    createStore,
    getStores
};
