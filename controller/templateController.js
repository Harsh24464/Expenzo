const templateModel = require("../models/templateModel");

// Get all templates for a user
const getTemplates = async (req, res) => {
  try {
    const { userid } = req.body;
    if (!userid) return res.status(400).json({ success: false, message: "User ID is required" });

    const templates = await templateModel.find({ userid });
    res.status(200).json({ success: true, data: templates });
  } catch (error) {
    console.error("Get Templates Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Save multiple templates
const saveTemplates = async (req, res) => {
  try {
    const { userid, templates } = req.body;
    if (!userid || !templates) {
      return res.status(400).json({ 
        success: false, 
        message: "User ID and templates are required" 
      });
    }

    // Delete existing templates for user
    await templateModel.deleteMany({ userid });

    // Add userid to each template
    const templatesWithUser = templates.map(template => ({
      ...template,
      userid
    }));

    // Insert new templates
    const savedTemplates = await templateModel.insertMany(templatesWithUser);
    
    res.status(200).json({ 
      success: true, 
      message: "Templates saved successfully",
      data: savedTemplates
    });
  } catch (error) {
    console.error("Save Templates Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Add a new template
const addTemplate = async (req, res) => {
  try {
    const { userid, ...templateData } = req.body;
    if (!userid) return res.status(400).json({ success: false, message: "User ID is required" });

    const newTemplate = new templateModel({
      ...templateData,
      userid
    });

    await newTemplate.save();
    res.status(201).json({ 
      success: true, 
      message: "Template added successfully",
      data: newTemplate
    });
  } catch (error) {
    console.error("Add Template Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Update a template
const updateTemplate = async (req, res) => {
  try {
    const { templateId, userid, ...updateData } = req.body;
    if (!templateId || !userid) {
      return res.status(400).json({ 
        success: false, 
        message: "Template ID and User ID are required" 
      });
    }

    const updatedTemplate = await templateModel.findOneAndUpdate(
      { _id: templateId, userid },
      updateData,
      { new: true }
    );

    if (!updatedTemplate) {
      return res.status(404).json({ 
        success: false, 
        message: "Template not found" 
      });
    }

    res.status(200).json({ 
      success: true, 
      message: "Template updated successfully",
      data: updatedTemplate
    });
  } catch (error) {
    console.error("Update Template Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Delete a template
const deleteTemplate = async (req, res) => {
  try {
    const { templateId, userid } = req.body;
    if (!templateId || !userid) {
      return res.status(400).json({ 
        success: false, 
        message: "Template ID and User ID are required" 
      });
    }

    const deletedTemplate = await templateModel.findOneAndDelete({
      _id: templateId,
      userid
    });

    if (!deletedTemplate) {
      return res.status(404).json({ 
        success: false, 
        message: "Template not found" 
      });
    }

    res.status(200).json({ 
      success: true, 
      message: "Template deleted successfully"
    });
  } catch (error) {
    console.error("Delete Template Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  getTemplates,
  saveTemplates,
  addTemplate,
  updateTemplate,
  deleteTemplate
};
