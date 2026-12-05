const express = require("express");
const router = express.Router();

const {
    authenticate,
    authorize
} = require("../middlewares/authMiddleware");

router.get("/admin", authenticate, authorize("admin"), (req, res) => {
    res.json({ message: "Welcome Admin!" });
});

router.get("/user", authenticate, authorize("normal_user"), (req, res) => {
    res.json({ message: "Welcome Normal User!" });
});

router.get("/owner", authenticate, authorize("store_owner"), (req, res) => {
    res.json({ message: "Welcome Store Owner!" });
});

module.exports = router;