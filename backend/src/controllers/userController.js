
const pool = require("../config/db");

const getStoresForUser = async (req, res) => {
    try {
        const userId = req.user.userId;

        const {
            search,
            name,
            address,
            sortBy = "name",
            order = "ASC",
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
            name: "s.name",
            address: "s.address",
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
                message: "Invalid sort order"
            });
        }

        // Build search filters
        const conditions = [];
        const values = [];

        if (search) {
            values.push(`%${search.trim()}%`);
            conditions.push(
                `(s.name ILIKE $${values.length + 2}
                  OR s.address ILIKE $${values.length + 2})`
            );
        }

        if (name) {
            values.push(`%${name.trim()}%`);
            conditions.push(`s.name ILIKE $${values.length + 2}`);
        }

        if (address) {
            values.push(`%${address.trim()}%`);
            conditions.push(`s.address ILIKE $${values.length + 2}`);
        }

        const whereClause = conditions.length
            ? `WHERE ${conditions.join(" AND ")}`
            : "";

        // User ID is $1; filters start at $2
        const baseValues = [userId, ...values];

        // Count matching stores
        const countResult = await pool.query(
            `SELECT COUNT(*)::int AS total
             FROM stores s
             WHERE ($1::int IS NOT NULL)
             ${conditions.length ? `AND ${conditions.join(" AND ")}` : ""}`,
            baseValues
        );

        const total = countResult.rows[0].total;

        // Pagination
        const offset = (pageNumber - 1) * limitNumber;

        const queryValues = [
            ...baseValues,
            limitNumber,
            offset
        ];

        // Fetch stores, overall rating and current user's rating
        const result = await pool.query(
            `SELECT
                s.id,
                s.name,
                s.email,
                s.address,
                ROUND(AVG(r.rating)::numeric, 2) AS average_rating,
                COUNT(r.id)::int AS total_ratings,
                ur.rating AS user_rating

             FROM stores s

             LEFT JOIN ratings r
                ON r.store_id = s.id

             LEFT JOIN ratings ur
                ON ur.store_id = s.id
                AND ur.user_id = $1

             ${whereClause}

             GROUP BY s.id, ur.rating

             ORDER BY ${sortColumn} ${sortOrder} NULLS LAST, s.id ASC

             LIMIT $${values.length + 2}
             OFFSET $${values.length + 3}`,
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
        console.error("Get stores for user error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

const submitRating = async (req, res) => {
    try {
        const userId = req.user.userId;
        const storeId = Number(req.params.storeId);
        const { rating } = req.body;

        // Validate store ID
        if (!Number.isInteger(storeId) || storeId <= 0) {
            return res.status(400).json({
                message: "Invalid store ID"
            });
        }

        // Validate rating
        if (
            !Number.isInteger(rating) ||
            rating < 1 ||
            rating > 5
        ) {
            return res.status(400).json({
                message: "Rating must be an integer between 1 and 5"
            });
        }

        // Check whether store exists
        const storeResult = await pool.query(
            "SELECT id FROM stores WHERE id = $1",
            [storeId]
        );

        if (storeResult.rows.length === 0) {
            return res.status(404).json({
                message: "Store not found"
            });
        }

        // Insert rating
        const result = await pool.query(
            `INSERT INTO ratings (user_id, store_id, rating)
             VALUES ($1, $2, $3)
             ON CONFLICT (user_id, store_id) DO NOTHING
             RETURNING id, user_id, store_id, rating, created_at`,
            [userId, storeId, rating]
        );

        // Detect an existing rating
        if (result.rows.length === 0) {
            return res.status(409).json({
                message: "You have already rated this store. Use the update endpoint."
            });
        }

        return res.status(201).json({
            message: "Rating submitted successfully",
            rating: result.rows[0]
        });

    } catch (error) {
        console.error("Submit rating error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

const updateRating = async (req, res) => {
    try {
        const userId = req.user.userId;
        const storeId = Number(req.params.storeId);
        const { rating } = req.body;

        // Validate store ID
        if (!Number.isInteger(storeId) || storeId <= 0) {
            return res.status(400).json({
                message: "Invalid store ID"
            });
        }

        // Validate rating
        if (
            !Number.isInteger(rating) ||
            rating < 1 ||
            rating > 5
        ) {
            return res.status(400).json({
                message: "Rating must be an integer between 1 and 5"
            });
        }

        // Update only the logged-in user's rating
        const result = await pool.query(
            `UPDATE ratings
             SET rating = $1,
                 updated_at = CURRENT_TIMESTAMP
             WHERE user_id = $2 AND store_id = $3
             RETURNING id, user_id, store_id, rating, updated_at`,
            [rating, userId, storeId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "You have not rated this store yet"
            });
        }

        return res.status(200).json({
            message: "Rating updated successfully",
            rating: result.rows[0]
        });

    } catch (error) {
        console.error("Update rating error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

module.exports = {
    getStoresForUser,
    submitRating,
    updateRating
};
