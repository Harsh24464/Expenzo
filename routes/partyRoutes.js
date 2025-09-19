const express = require("express");
const auth = require("../middleware/auth");
const { createParty, listParties, addEntry, listEntries, settleParty, deleteEntry } = require("../controller/partyController");

const router = express.Router();

router.post("/create", auth, createParty);
router.post("/list", auth, listParties);
router.post("/entry/add", auth, addEntry);
router.post("/entry/list", auth, listEntries);
router.post("/settle", auth, settleParty);
router.post("/entry/delete", auth, deleteEntry);

module.exports = router;