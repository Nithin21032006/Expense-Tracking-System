const Category = require('../models/Category');
const { validationResult } = require('express-validator');

class CategoryController {
  static async createCategory(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          success: false, 
          errors: errors.array() 
        });
      }
      
      const categoryData = {
        userId: req.userId,
        ...req.body
      };
      
      const category = await Category.create(categoryData);
      
      res.status(201).json({
        success: true,
        message: 'Category created successfully',
        data: category
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: 'Failed to create category',
        error: error.message
      });
    }
  }
  
  static async getCategory(req, res) {
    try {
      const { id } = req.params;
      const category = await Category.findById(req.userId, id);
      
      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Category not found'
        });
      }
      
      res.json({
        success: true,
        data: category
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch category',
        error: error.message
      });
    }
  }
  
  static async getCategories(req, res) {
    try {
      const { type } = req.query;
      const categories = await Category.findAll(req.userId, type);
      
      res.json({
        success: true,
        data: categories
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch categories',
        error: error.message
      });
    }
  }
  
  static async updateCategory(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          success: false, 
          errors: errors.array() 
        });
      }
      
      const { id } = req.params;
      const updates = req.body;
      
      const category = await Category.update(req.userId, id, updates);
      
      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Category not found'
        });
      }
      
      res.json({
        success: true,
        message: 'Category updated successfully',
        data: category
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: 'Failed to update category',
        error: error.message
      });
    }
  }
  
  static async deleteCategory(req, res) {
    try {
      const { id } = req.params;
      const category = await Category.delete(req.userId, id);
      
      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Category not found'
        });
      }
      
      res.json({
        success: true,
        message: 'Category deleted successfully'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message || 'Failed to delete category',
        error: error.message
      });
    }
  }
  
  static async getCategoryStats(req, res) {
    try {
      const stats = await Category.getCategoryStats(req.userId);
      
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch category stats',
        error: error.message
      });
    }
  }
  
  static async bulkUpdateCategories(req, res) {
    try {
      const { ids, updates } = req.body;
      
      if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'No category IDs provided'
        });
      }
      
      if (!updates || Object.keys(updates).length === 0) {
        return res.status(400).json({
          success: false,
          message: 'No updates provided'
        });
      }
      
      const updatedIds = [];
      const errors = [];
      
      for (const id of ids) {
        try {
          const category = await Category.update(req.userId, id, updates);
          if (category) {
            updatedIds.push(id);
          }
        } catch (error) {
          errors.push({ id, error: error.message });
        }
      }
      
      res.json({
        success: true,
        message: `Updated ${updatedIds.length} categories successfully`,
        data: { updatedIds, errors }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to update categories',
        error: error.message
      });
    }
  }
}

module.exports = CategoryController;