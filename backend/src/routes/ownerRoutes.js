
const express = require("express");
const router = express.Router();

const {
    getOwnerDashboard,
    getOwnerRatings
} = require("../controllers/ownerController");

const {
    authenticate,
    authorize
} = require("../middlewares/authMiddleware");

router.get(
    "/dashboard",
    authenticate,
    authorize("store_owner"),
    getOwnerDashboard
);

router.get(
    "/ratings",
    authenticate,
    authorize("store_owner"),
    getOwnerRatings
);

module.exports = router;
