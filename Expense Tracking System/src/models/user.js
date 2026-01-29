const db = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

class User {
  static async create({ email, password, name, currency = 'USD' }) {
    // Check if user exists
    const existingUser = await db.query(
      'SELECT id FROM users WHERE email = $1',
      [email]
    );
    
    if (existingUser.rows.length > 0) {
      throw new Error('User already exists');
    }
    
    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    // Create user
    const result = await db.query(
      `INSERT INTO users (email, password, name, currency)
       VALUES ($1, $2, $3, $4)
       RETURNING id, email, name, currency, created_at`,
      [email, hashedPassword, name, currency]
    );
    
    const user = result.rows[0];
    
    // Create default categories for user
    await this.createDefaultCategories(user.id);
    
    // Create default payment methods
    await this.createDefaultPaymentMethods(user.id);
    
    return user;
  }
  
  static async findByEmail(email) {
    const result = await db.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );
    return result.rows[0];
  }
  
  static async findById(id) {
    const result = await db.query(
      `SELECT id, email, name, currency, avatar_url, created_at 
       FROM users WHERE id = $1`,
      [id]
    );
    return result.rows[0];
  }
  
  static async update(id, updates) {
    const fields = [];
    const values = [];
    let paramCount = 1;
    
    for (const [key, value] of Object.entries(updates)) {
      if (value !== undefined) {
        fields.push(`${key} = $${paramCount}`);
        values.push(value);
        paramCount++;
      }
    }
    
    if (fields.length === 0) return null;
    
    values.push(id);
    
    const query = `
      UPDATE users 
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${paramCount}
      RETURNING id, email, name, currency, avatar_url, created_at, updated_at
    `;
    
    const result = await db.query(query, values);
    return result.rows[0];
  }
  
  static async comparePassword(password, hashedPassword) {
    return await bcrypt.compare(password, hashedPassword);
  }
  
  static async generateToken(userId, email) {
    return jwt.sign(
      { userId, email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
  }
  
  static async createSession(userId, token, userAgent, ipAddress, expiresInDays = 7) {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expiresInDays);
    
    await db.query(
      `INSERT INTO sessions (user_id, token, user_agent, ip_address, expires_at)
       VALUES ($1, $2, $3, $4, $5)`,
      [userId, token, userAgent, ipAddress, expiresAt]
    );
  }
  
  static async deleteSession(token) {
    await db.query('DELETE FROM sessions WHERE token = $1', [token]);
  }
  
  static async deleteAllSessions(userId) {
    await db.query('DELETE FROM sessions WHERE user_id = $1', [userId]);
  }
  
  static async validateSession(token) {
    const result = await db.query(
      `SELECT s.*, u.email, u.name, u.currency 
       FROM sessions s
       JOIN users u ON s.user_id = u.id
       WHERE s.token = $1 AND s.expires_at > CURRENT_TIMESTAMP`,
      [token]
    );
    return result.rows[0];
  }
  
  static async createDefaultCategories(userId) {
    const defaultCategories = [
      ['Food & Dining', '#ef4444', 'fa-utensils', 'Food and dining expenses'],
      ['Transportation', '#3b82f6', 'fa-car', 'Transportation costs'],
      ['Shopping', '#8b5cf6', 'fa-shopping-cart', 'Shopping expenses'],
      ['Entertainment', '#ec4899', 'fa-film', 'Entertainment expenses'],
      ['Bills & Utilities', '#10b981', 'fa-file-invoice-dollar', 'Bills and utilities'],
      ['Health & Fitness', '#06b6d4', 'fa-heartbeat', 'Health and fitness'],
      ['Education', '#f59e0b', 'fa-graduation-cap', 'Education expenses'],
      ['Travel', '#84cc16', 'fa-plane', 'Travel expenses'],
      ['Gifts & Donations', '#f97316', 'fa-gift', 'Gifts and donations'],
      ['Other', '#64748b', 'fa-ellipsis-h', 'Other expenses']
    ];
    
    for (const [name, color, icon, description] of defaultCategories) {
      await db.query(
        `INSERT INTO categories (name, color, icon, description, type, user_id)
         VALUES ($1, $2, $3, $4, 'system', $5)`,
        [name, color, icon, description, userId]
      );
    }
  }
  
  static async createDefaultPaymentMethods(userId) {
    const defaultMethods = [
      ['Cash', 'cash'],
      ['Credit Card', 'card'],
      ['Debit Card', 'card'],
      ['Bank Transfer', 'bank'],
      ['Digital Wallet', 'digital_wallet']
    ];
    
    for (const [name, type] of defaultMethods) {
      await db.query(
        `INSERT INTO payment_methods (name, type, user_id)
         VALUES ($1, $2, $3)`,
        [name, type, userId]
      );
    }
  }
}

module.exports = User;