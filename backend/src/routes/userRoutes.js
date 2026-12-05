
const express = require("express");
const router = express.Router();

const {
    getStoresForUser,
    submitRating,
    updateRating
} = require("../controllers/userController");

const {
    authenticate,
    authorize
} = require("../middlewares/authMiddleware");


router.get(
    "/stores",
    authenticate,
    authorize("normal_user"),
    getStoresForUser
);

router.post(
    "/stores/:storeId/rate",
    authenticate,
    authorize("normal_user"),
    submitRating
)

router.put(
    "/stores/:storeId/rate",
    authenticate,
    authorize("normal_user"),
    updateRating
);

module.exports = router;
