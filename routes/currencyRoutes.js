const express = require("express");
const { getExchangeRates, convertCurrency, getSupportedCurrencies } = require("../controller/currencyController");
const auth = require("../middleware/auth");

const router = express.Router();

router.post("/get-rates", auth, getExchangeRates);
router.post("/convert", auth, convertCurrency);
router.get("/supported", getSupportedCurrencies);

module.exports = router;
