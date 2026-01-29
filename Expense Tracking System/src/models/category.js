const db = require('../config/database');

class Category {
  static async create({ userId, name, description, color = '#4f46e5', icon = 'fa-tag', type = 'custom', budget }) {
    // Check if category with same name exists for user
    const existing = await db.query(
      'SELECT id FROM categories WHERE user_id = $1 AND name = $2',
      [userId, name]
    );
    
    if (existing.rows.length > 0) {
      throw new Error('Category with this name already exists');
    }
    
    const result = await db.query(
      `INSERT INTO categories (user_id, name, description, color, icon, type, budget)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [userId, name, description, color, icon, type, budget]
    );
    
    return result.rows[0];
  }
  
  static async findById(userId, categoryId) {
    const result = await db.query(
      `SELECT c.*, 
              COALESCE(SUM(e.amount), 0) as total_spent,
              COUNT(e.id) as expense_count,
              COALESCE(AVG(e.amount), 0) as average_expense
       FROM categories c
       LEFT JOIN expenses e ON c.id = e.category_id
       WHERE c.id = $1 AND c.user_id = $2
       GROUP BY c.id`,
      [categoryId, userId]
    );
    
    return result.rows[0];
  }
  
  static async findAll(userId, type) {
    let query = 'SELECT * FROM categories WHERE user_id = $1';
    const params = [userId];
    
    if (type) {
      query += ' AND type = $2';
      params.push(type);
    }
    
    query += ' ORDER BY name ASC';
    
    const result = await db.query(query, params);
    return result.rows;
  }
  
  static async update(userId, categoryId, updates) {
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
    
    values.push(categoryId, userId);
    
    const query = `
      UPDATE categories 
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${paramCount} AND user_id = $${paramCount + 1}
      RETURNING *
    `;
    
    const result = await db.query(query, values);
    return result.rows[0];
  }
  
  static async delete(userId, categoryId) {
    // Check if category has expenses
    const expenseCheck = await db.query(
      'SELECT id FROM expenses WHERE category_id = $1 AND user_id = $2 LIMIT 1',
      [categoryId, userId]
    );
    
    if (expenseCheck.rows.length > 0) {
      throw new Error('Cannot delete category with existing expenses');
    }
    
    const result = await db.query(
      'DELETE FROM categories WHERE id = $1 AND user_id = $2 RETURNING id',
      [categoryId, userId]
    );
    
    return result.rows[0];
  }
  
  static async getCategoryStats(userId) {
    const result = await db.query(
      `SELECT 
        c.id,
        c.name,
        c.color,
        c.icon,
        c.budget,
        COALESCE(COUNT(e.id), 0) as expense_count,
        COALESCE(SUM(e.amount), 0) as total_spent,
        COALESCE(AVG(e.amount), 0) as average_expense,
        MAX(e.date) as last_used
       FROM categories c
       LEFT JOIN expenses e ON c.id = e.category_id AND e.user_id = $1
       WHERE c.user_id = $1
       GROUP BY c.id
       ORDER BY total_spent DESC`,
      [userId]
    );
    
    return result.rows;
  }
}

module.exports = Category;