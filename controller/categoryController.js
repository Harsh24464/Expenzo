const categoryModel = require("../models/categoryModel");

// Get all categories for a user
const getCategories = async (req, res) => {
  try {
    const { userid } = req.body;
    if (!userid) return res.status(400).json({ success: false, message: "User ID is required" });

    const categories = await categoryModel.find({ userid });
    res.status(200).json({ success: true, data: categories });
  } catch (error) {
    console.error("Get Categories Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Save multiple categories
const saveCategories = async (req, res) => {
  try {
    const { userid, categories } = req.body;
    if (!userid || !categories) {
      return res.status(400).json({ 
        success: false, 
        message: "User ID and categories are required" 
      });
    }

    // Delete existing categories for user
    await categoryModel.deleteMany({ userid });

    // Add userid to each category
    const categoriesWithUser = categories.map(category => ({
      ...category,
      userid
    }));

    // Insert new categories
    const savedCategories = await categoryModel.insertMany(categoriesWithUser);
    
    res.status(200).json({ 
      success: true, 
      message: "Categories saved successfully",
      data: savedCategories
    });
  } catch (error) {
    console.error("Save Categories Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Add a new category
const addCategory = async (req, res) => {
  try {
    const { userid, ...categoryData } = req.body;
    if (!userid) return res.status(400).json({ success: false, message: "User ID is required" });

    const newCategory = new categoryModel({
      ...categoryData,
      userid
    });

    await newCategory.save();
    res.status(201).json({ 
      success: true, 
      message: "Category added successfully",
      data: newCategory
    });
  } catch (error) {
    console.error("Add Category Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Update a category
const updateCategory = async (req, res) => {
  try {
    const { categoryId, userid, ...updateData } = req.body;
    if (!categoryId || !userid) {
      return res.status(400).json({ 
        success: false, 
        message: "Category ID and User ID are required" 
      });
    }

    const updatedCategory = await categoryModel.findOneAndUpdate(
      { _id: categoryId, userid },
      updateData,
      { new: true }
    );

    if (!updatedCategory) {
      return res.status(404).json({ 
        success: false, 
        message: "Category not found" 
      });
    }

    res.status(200).json({ 
      success: true, 
      message: "Category updated successfully",
      data: updatedCategory
    });
  } catch (error) {
    console.error("Update Category Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Delete a category
const deleteCategory = async (req, res) => {
  try {
    const { categoryId, userid } = req.body;
    if (!categoryId || !userid) {
      return res.status(400).json({ 
        success: false, 
        message: "Category ID and User ID are required" 
      });
    }

    const deletedCategory = await categoryModel.findOneAndDelete({
      _id: categoryId,
      userid
    });

    if (!deletedCategory) {
      return res.status(404).json({ 
        success: false, 
        message: "Category not found" 
      });
    }

    res.status(200).json({ 
      success: true, 
      message: "Category deleted successfully"
    });
  } catch (error) {
    console.error("Delete Category Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  getCategories,
  saveCategories,
  addCategory,
  updateCategory,
  deleteCategory
};
