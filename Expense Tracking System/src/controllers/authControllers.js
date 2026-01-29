const User = require('../models/User');
const { validationResult } = require('express-validator');

class AuthController {
  static async register(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          success: false, 
          errors: errors.array() 
        });
      }
      
      const { email, password, name, currency } = req.body;
      
      const user = await User.create({ 
        email, 
        password, 
        name, 
        currency 
      });
      
      // Generate token
      const token = await User.generateToken(user.id, user.email);
      
      // Create session
      await User.createSession(
        user.id, 
        token, 
        req.headers['user-agent'], 
        req.ip,
        req.body.rememberMe ? 30 : 7
      );
      
      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: {
          user,
          token,
          expiresIn: req.body.rememberMe ? '30d' : '7d'
        }
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }
  
  static async login(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          success: false, 
          errors: errors.array() 
        });
      }
      
      const { email, password, rememberMe } = req.body;
      
      // Find user
      const user = await User.findByEmail(email);
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials'
        });
      }
      
      // Check password
      const isValidPassword = await User.comparePassword(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials'
        });
      }
      
      // Generate token
      const token = await User.generateToken(user.id, user.email);
      
      // Create session
      await User.createSession(
        user.id, 
        token, 
        req.headers['user-agent'], 
        req.ip,
        rememberMe ? 30 : 7
      );
      
      // Remove password from response
      const { password: _, ...userWithoutPassword } = user;
      
      res.json({
        success: true,
        message: 'Login successful',
        data: {
          user: userWithoutPassword,
          token,
          expiresIn: rememberMe ? '30d' : '7d'
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Login failed',
        error: error.message
      });
    }
  }
  
  static async logout(req, res) {
    try {
      const token = req.headers.authorization?.replace('Bearer ', '');
      if (token) {
        await User.deleteSession(token);
      }
      
      res.json({
        success: true,
        message: 'Logout successful'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Logout failed',
        error: error.message
      });
    }
  }
  
  static async logoutAll(req, res) {
    try {
      await User.deleteAllSessions(req.userId);
      
      res.json({
        success: true,
        message: 'Logged out from all devices'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Logout failed',
        error: error.message
      });
    }
  }
  
  static async getProfile(req, res) {
    try {
      const user = await User.findById(req.userId);
      
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }
      
      res.json({
        success: true,
        data: user
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch profile',
        error: error.message
      });
    }
  }
  
  static async updateProfile(req, res) {
    try {
      const { name, currency, avatarUrl } = req.body;
      
      const updates = {};
      if (name !== undefined) updates.name = name;
      if (currency !== undefined) updates.currency = currency;
      if (avatarUrl !== undefined) updates.avatar_url = avatarUrl;
      
      const user = await User.update(req.userId, updates);
      
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }
      
      res.json({
        success: true,
        message: 'Profile updated successfully',
        data: user
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to update profile',
        error: error.message
      });
    }
  }
  
  static async changePassword(req, res) {
    try {
      const { currentPassword, newPassword } = req.body;
      
      // Get user with password
      const user = await User.findByEmail(req.userEmail);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }
      
      // Verify current password
      const isValid = await User.comparePassword(currentPassword, user.password);
      if (!isValid) {
        return res.status(401).json({
          success: false,
          message: 'Current password is incorrect'
        });
      }
      
      // Update password
      await User.update(req.userId, { password: newPassword });
      
      // Logout from all devices
      await User.deleteAllSessions(req.userId);
      
      res.json({
        success: true,
        message: 'Password changed successfully. Please login again.'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to change password',
        error: error.message
      });
    }
  }
}

module.exports = AuthController;