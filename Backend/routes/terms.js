const express = require("express");
const router = express.Router();

const controller = require("../controllers/termsController");

router.post("/", controller.createTerm);
router.get("/school/:school_id", controller.getSchoolTerms);
router.put("/:id", controller.updateTerm);
router.delete("/:id", controller.deleteTerm);

module.exports = router;
