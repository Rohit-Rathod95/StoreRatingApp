
const pool = require("../config/db");

const getOwnerDashboard = async (req, res) => {
    try {
        const ownerId = req.user.userId;

        const result = await pool.query(
            `SELECT
                s.id AS store_id,
                s.name AS store_name,
                s.email AS store_email,
                s.address AS store_address,
                ROUND(AVG(r.rating)::numeric, 2) AS average_rating,
                COUNT(r.id)::int AS total_ratings

             FROM stores s
             LEFT JOIN ratings r ON r.store_id = s.id

             WHERE s.owner_id = $1

             GROUP BY s.id`,
            [ownerId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "No store found for this owner"
            });
        }

        return res.status(200).json({
            message: "Owner dashboard fetched successfully",
            dashboard: result.rows[0]
        });

    } catch (error) {
        console.error("Owner dashboard error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

const getOwnerRatings = async (req, res) => {
    try {
        const ownerId = req.user.userId;

        const {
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

        // Validate sorting
        const allowedSortFields = {
            name: "u.name",
            rating: "r.rating",
            created_at: "r.created_at"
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

        // Verify store ownership
        const storeResult = await pool.query(
            `SELECT id, name
             FROM stores
             WHERE owner_id = $1`,
            [ownerId]
        );

        if (storeResult.rows.length === 0) {
            return res.status(404).json({
                message: "No store found for this owner"
            });
        }

        const storeId = storeResult.rows[0].id;

        // Count ratings
        const countResult = await pool.query(
            `SELECT COUNT(*)::int AS total
             FROM ratings r
             WHERE r.store_id = $1`,
            [storeId]
        );

        const total = countResult.rows[0].total;

        // Pagination
        const offset = (pageNumber - 1) * limitNumber;

        // Fetch customers and their ratings
        const result = await pool.query(
            `SELECT
                u.id AS user_id,
                u.name AS user_name,
                u.email AS user_email,
                r.rating,
                r.created_at

             FROM ratings r

             JOIN users u ON u.id = r.user_id

             WHERE r.store_id = $1

             ORDER BY ${sortColumn} ${sortOrder}, r.id ASC

             LIMIT $2 OFFSET $3`,
            [storeId, limitNumber, offset]
        );

        return res.status(200).json({
            message: "Store ratings fetched successfully",

            store: {
                id: storeResult.rows[0].id,
                name: storeResult.rows[0].name
            },

            pagination: {
                total,
                page: pageNumber,
                limit: limitNumber,
                totalPages: Math.ceil(total / limitNumber)
            },

            ratings: result.rows
        });

    } catch (error) {
        console.error("Owner ratings error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

module.exports = {
    getOwnerDashboard,
    getOwnerRatings
};
