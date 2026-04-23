const express = require("express");
const router = express.Router();
const controller = require("../controllers/usersController");

router.post("/", controller.createUser); // CREATE
router.get("/school/:school_id", controller.getSchoolUsers); // READ
router.put("/:id", controller.updateUser); // UPDATE
router.delete("/:id", controller.deleteUser); // DELETE

module.exports = router;
