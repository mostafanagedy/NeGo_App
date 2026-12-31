const express = require("express");
const protect = require("../middlewares/auth.middleware");
const { adminOnly } = require("../middlewares/admin.middleware");
const admin = require("../controllers/admin.controller");

const router = express.Router();

// Every admin route sits behind both a valid token and the admin check, so a
// normal account gets 403 even if it knows the path.
router.use(protect, adminOnly);

router.get("/overview", admin.overview);

router.get("/users", admin.listUsers);
router.patch("/users/:id/role", admin.updateRole);
router.patch("/users/:id/suspend", admin.updateSuspended);
router.delete("/users/:id", admin.deleteUser);

router.get("/posts", admin.listPosts);
router.delete("/posts/:id", admin.deletePost);

router.get("/comments", admin.listComments);
router.delete("/comments/:id", admin.deleteComment);

router.get("/listings", admin.listListings);
router.delete("/listings/:id", admin.deleteListing);

router.get("/groups", admin.listGroups);
router.delete("/groups/:id", admin.deleteGroup);

router.get("/events", admin.listEvents);
router.delete("/events/:id", admin.deleteEvent);

module.exports = router;
