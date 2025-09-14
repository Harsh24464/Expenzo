const express = require("express");
const { 
  getCategories, 
  saveCategories, 
  addCategory, 
  updateCategory, 
  deleteCategory 
} = require("../controller/categoryController");
const auth = require("../middleware/auth");

const router = express.Router();

router.post("/get-categories", auth, getCategories);
router.post("/save-categories", auth, saveCategories);
router.post("/add-category", auth, addCategory);
router.post("/update-category", auth, updateCategory);
router.post("/delete-category", auth, deleteCategory);

module.exports = router;
