const express = require("express");
const router = express.Router();
const controller = require("../controllers/user.controller");

router.post("/", controller.create);
router.get("/", controller.findAll);
router.get("/:id", controller.findOne);
router.delete("/:id", controller.delete);

module.exports = router;
