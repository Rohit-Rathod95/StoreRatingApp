
const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const { authenticate } = require("./middlewares/authMiddleware");
const ownerRoutes = require("./routes/ownerRoutes");

const userRoutes = require("./routes/userRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        message: "Store Rating API is running!"
    });
});

app.use("/api/auth", authRoutes);
app.use("/api/owner", ownerRoutes);

// Protected route
app.get("/api/auth/me", authenticate, (req, res) => {
    res.status(200).json({
        message: "Authenticated successfully",
        user: {
            id: req.user.userId,
            role: req.user.role
        }
    });
});
const testRoutes = require("./routes/testRoutes");

const adminRoutes = require("./routes/adminRoutes");

// Register admin routes
app.use("/api/admin", adminRoutes);

app.use("/api/test", testRoutes);

app.use("/api/user", userRoutes);

module.exports = app;
