const express = require("express");
const { 
  getTemplates, 
  saveTemplates, 
  addTemplate, 
  updateTemplate, 
  deleteTemplate 
} = require("../controller/templateController");
const auth = require("../middleware/auth");

const router = express.Router();

router.post("/get-templates", auth, getTemplates);
router.post("/save-templates", auth, saveTemplates);
router.post("/add-template", auth, addTemplate);
router.post("/update-template", auth, updateTemplate);
router.post("/delete-template", auth, deleteTemplate);

module.exports = router;
