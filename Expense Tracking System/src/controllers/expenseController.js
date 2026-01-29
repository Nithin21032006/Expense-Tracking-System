const Expense = require('../models/Expense');
const { validationResult } = require('express-validator');

class ExpenseController {
  static async createExpense(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          success: false, 
          errors: errors.array() 
        });
      }
      
      const expenseData = {
        userId: req.userId,
        ...req.body,
        attachmentUrl: req.file ? `/uploads/receipts/${req.file.filename}` : null
      };
      
      const expense = await Expense.create(expenseData);
      
      res.status(201).json({
        success: true,
        message: 'Expense created successfully',
        data: expense
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: 'Failed to create expense',
        error: error.message
      });
    }
  }
  
  static async getExpense(req, res) {
    try {
      const { id } = req.params;
      const expense = await Expense.findById(req.userId, id);
      
      if (!expense) {
        return res.status(404).json({
          success: false,
          message: 'Expense not found'
        });
      }
      
      res.json({
        success: true,
        data: expense
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch expense',
        error: error.message
      });
    }
  }
  
  static async getExpenses(req, res) {
    try {
      const filters = {
        search: req.query.search,
        categoryId: req.query.category,
        paymentMethodId: req.query.paymentMethod,
        dateFrom: req.query.dateFrom,
        dateTo: req.query.dateTo,
        minAmount: req.query.minAmount,
        maxAmount: req.query.maxAmount,
        sortBy: req.query.sortBy,
        sortOrder: req.query.sortOrder,
        page: req.query.page,
        limit: req.query.limit
      };
      
      const result = await Expense.findAll(req.userId, filters);
      
      res.json({
        success: true,
        data: result.expenses,
        pagination: result.pagination
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch expenses',
        error: error.message
      });
    }
  }
  
  static async updateExpense(req, res) {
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
      
      if (req.file) {
        updates.attachmentUrl = `/uploads/receipts/${req.file.filename}`;
      }
      
      const expense = await Expense.update(req.userId, id, updates);
      
      if (!expense) {
        return res.status(404).json({
          success: false,
          message: 'Expense not found'
        });
      }
      
      res.json({
        success: true,
        message: 'Expense updated successfully',
        data: expense
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: 'Failed to update expense',
        error: error.message
      });
    }
  }
  
  static async deleteExpense(req, res) {
    try {
      const { id } = req.params;
      const expense = await Expense.delete(req.userId, id);
      
      if (!expense) {
        return res.status(404).json({
          success: false,
          message: 'Expense not found'
        });
      }
      
      res.json({
        success: true,
        message: 'Expense deleted successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to delete expense',
        error: error.message
      });
    }
  }
  
  static async bulkDeleteExpenses(req, res) {
    try {
      const { ids } = req.body;
      
      if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'No expense IDs provided'
        });
      }
      
      // Delete expenses one by one (for better error handling)
      const deletedIds = [];
      const errors = [];
      
      for (const id of ids) {
        try {
          const expense = await Expense.delete(req.userId, id);
          if (expense) {
            deletedIds.push(id);
          }
        } catch (error) {
          errors.push({ id, error: error.message });
        }
      }
      
      res.json({
        success: true,
        message: `Deleted ${deletedIds.length} expenses successfully`,
        data: { deletedIds, errors }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to delete expenses',
        error: error.message
      });
    }
  }
  
  static async bulkUpdateExpenses(req, res) {
    try {
      const { ids, updates } = req.body;
      
      if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'No expense IDs provided'
        });
      }
      
      if (!updates || Object.keys(updates).length === 0) {
        return res.status(400).json({
          success: false,
          message: 'No updates provided'
        });
      }
      
      // Update expenses one by one
      const updatedIds = [];
      const errors = [];
      
      for (const id of ids) {
        try {
          const expense = await Expense.update(req.userId, id, updates);
          if (expense) {
            updatedIds.push(id);
          }
        } catch (error) {
          errors.push({ id, error: error.message });
        }
      }
      
      res.json({
        success: true,
        message: `Updated ${updatedIds.length} expenses successfully`,
        data: { updatedIds, errors }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to update expenses',
        error: error.message
      });
    }
  }
  
  static async getRecentExpenses(req, res) {
    try {
      const filters = {
        limit: 10,
        sortBy: 'date',
        sortOrder: 'desc'
      };
      
      const result = await Expense.findAll(req.userId, filters);
      
      res.json({
        success: true,
        data: result.expenses,
        pagination: result.pagination
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch recent expenses',
        error: error.message
      });
    }
  }
}

module.exports = ExpenseController;