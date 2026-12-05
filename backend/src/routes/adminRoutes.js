
const express = require("express");
const router = express.Router();

const {
    getDashboard,
    createUser,
    getUsers,
    getUserById,
    createStore,
    getStores
} = require("../controllers/adminController");

const {
    authenticate,
    authorize
} = require("../middlewares/authMiddleware");

router.post("/stores", authenticate, authorize("admin"), createStore);
router.get("/stores", authenticate, authorize("admin"), getStores);

// console.log({
//     getDashboard: typeof getDashboard,
//     createUser: typeof createUser,
//     getUsers: typeof getUsers,
//     getUserById: typeof getUserById,
//     authenticate: typeof authenticate,
//     authorize: typeof authorize
// });

router.get(
    "/dashboard",
    authenticate,
    authorize("admin"),
    getDashboard
);

router.post(
    "/users",
    authenticate,
    authorize("admin"),
    createUser
);

router.get(
    "/users",
    authenticate,
    authorize("admin"),
    getUsers
);

router.get(
    "/users/:id",
    authenticate,
    authorize("admin"),
    getUserById
);

module.exports = router;
