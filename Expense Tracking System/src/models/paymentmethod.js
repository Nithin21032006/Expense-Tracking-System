const db = require('../config/database');

class PaymentMethod {
  static async create({ userId, name, type, lastFour }) {
    // Check if payment method with same name exists for user
    const existing = await db.query(
      'SELECT id FROM payment_methods WHERE user_id = $1 AND name = $2',
      [userId, name]
    );
    
    if (existing.rows.length > 0) {
      throw new Error('Payment method with this name already exists');
    }
    
    const result = await db.query(
      `INSERT INTO payment_methods (user_id, name, type, last_four)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [userId, name, type, lastFour]
    );
    
    return result.rows[0];
  }
  
  static async findById(userId, paymentMethodId) {
    const result = await db.query(
      `SELECT pm.*, 
              COALESCE(COUNT(e.id), 0) as usage_count,
              COALESCE(SUM(e.amount), 0) as total_spent
       FROM payment_methods pm
       LEFT JOIN expenses e ON pm.id = e.payment_method_id
       WHERE pm.id = $1 AND pm.user_id = $2
       GROUP BY pm.id`,
      [paymentMethodId, userId]
    );
    
    return result.rows[0];
  }
  
  static async findAll(userId) {
    const result = await db.query(
      `SELECT pm.*, 
              COALESCE(COUNT(e.id), 0) as usage_count,
              COALESCE(SUM(e.amount), 0) as total_spent
       FROM payment_methods pm
       LEFT JOIN expenses e ON pm.id = e.payment_method_id
       WHERE pm.user_id = $1
       GROUP BY pm.id
       ORDER BY pm.name ASC`,
      [userId]
    );
    
    return result.rows;
  }
  
  static async update(userId, paymentMethodId, updates) {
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
    
    values.push(paymentMethodId, userId);
    
    const query = `
      UPDATE payment_methods 
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${paramCount} AND user_id = $${paramCount + 1}
      RETURNING *
    `;
    
    const result = await db.query(query, values);
    return result.rows[0];
  }
  
  static async delete(userId, paymentMethodId) {
    // Check if payment method has expenses
    const expenseCheck = await db.query(
      'SELECT id FROM expenses WHERE payment_method_id = $1 AND user_id = $2 LIMIT 1',
      [paymentMethodId, userId]
    );
    
    if (expenseCheck.rows.length > 0) {
      throw new Error('Cannot delete payment method with existing expenses');
    }
    
    const result = await db.query(
      'DELETE FROM payment_methods WHERE id = $1 AND user_id = $2 RETURNING id',
      [paymentMethodId, userId]
    );
    
    return result.rows[0];
  }
  
  static async getPaymentMethodStats(userId, period = 'month') {
    let dateCondition = '';
    const params = [userId];
    
    if (period !== 'all') {
      const startDate = new Date();
      switch (period) {
        case 'today':
          startDate.setHours(0, 0, 0, 0);
          break;
        case 'week':
          startDate.setDate(startDate.getDate() - 7);
          break;
        case 'month':
          startDate.setMonth(startDate.getMonth() - 1);
          break;
        case 'year':
          startDate.setFullYear(startDate.getFullYear() - 1);
          break;
      }
      dateCondition = 'AND e.date >= $2';
      params.push(startDate);
    }
    
    const result = await db.query(
      `SELECT 
        pm.name,
        pm.type,
        COUNT(e.id) as usage_count,
        COALESCE(SUM(e.amount), 0) as total_spent,
        ROUND((COALESCE(SUM(e.amount), 0) / 
               (SELECT COALESCE(SUM(amount), 1) 
                FROM expenses WHERE user_id = $1 ${dateCondition})) * 100, 2) as percentage
       FROM payment_methods pm
       LEFT JOIN expenses e ON pm.id = e.payment_method_id ${dateCondition ? 'AND e.user_id = $1' : ''}
       WHERE pm.user_id = $1
       GROUP BY pm.id, pm.name, pm.type
       ORDER BY total_spent DESC`,
      params
    );
    
    return result.rows;
  }
}

module.exports = PaymentMethod;