const express = require("express");
const { exportToCSV, exportToPDF, importTransactions } = require("../controller/exportController");
const auth = require("../middleware/auth");

const router = express.Router();

router.post("/export-csv", auth, exportToCSV);
router.post("/export-pdf", auth, exportToPDF);
router.post("/import", auth, importTransactions);

module.exports = router;
