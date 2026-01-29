const db = require('../config/database');

class Expense {
  static async create({
    userId,
    description,
    amount,
    date,
    time,
    categoryId,
    paymentMethodId,
    notes,
    isRecurring,
    recurringType,
    recurringEnd,
    tags = [],
    attachmentUrl
  }) {
    const result = await db.query(
      `INSERT INTO expenses (
        user_id, description, amount, date, time, category_id, 
        payment_method_id, notes, is_recurring, recurring_type, 
        recurring_end, tags, attachment_url
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING *`,
      [
        userId,
        description,
        amount,
        date,
        time,
        categoryId,
        paymentMethodId,
        notes,
        isRecurring || false,
        recurringType,
        recurringEnd,
        tags,
        attachmentUrl
      ]
    );
    
    return result.rows[0];
  }
  
  static async findById(userId, expenseId) {
    const result = await db.query(
      `SELECT e.*, 
              c.name as category_name, c.color as category_color, c.icon as category_icon,
              pm.name as payment_method_name, pm.type as payment_method_type
       FROM expenses e
       LEFT JOIN categories c ON e.category_id = c.id
       LEFT JOIN payment_methods pm ON e.payment_method_id = pm.id
       WHERE e.id = $1 AND e.user_id = $2`,
      [expenseId, userId]
    );
    
    return result.rows[0];
  }
  
  static async findAll(userId, filters = {}) {
    let query = `
      SELECT e.*, 
             c.name as category_name, c.color as category_color, c.icon as category_icon,
             pm.name as payment_method_name, pm.type as payment_method_type
      FROM expenses e
      LEFT JOIN categories c ON e.category_id = c.id
      LEFT JOIN payment_methods pm ON e.payment_method_id = pm.id
      WHERE e.user_id = $1
    `;
    
    const params = [userId];
    let paramCount = 2;
    const conditions = [];
    
    // Apply filters
    if (filters.search) {
      conditions.push(`(e.description ILIKE $${paramCount} OR e.notes ILIKE $${paramCount})`);
      params.push(`%${filters.search}%`);
      paramCount++;
    }
    
    if (filters.categoryId) {
      conditions.push(`e.category_id = $${paramCount}`);
      params.push(filters.categoryId);
      paramCount++;
    }
    
    if (filters.paymentMethodId) {
      conditions.push(`e.payment_method_id = $${paramCount}`);
      params.push(filters.paymentMethodId);
      paramCount++;
    }
    
    if (filters.dateFrom) {
      conditions.push(`e.date >= $${paramCount}`);
      params.push(filters.dateFrom);
      paramCount++;
    }
    
    if (filters.dateTo) {
      conditions.push(`e.date <= $${paramCount}`);
      params.push(filters.dateTo);
      paramCount++;
    }
    
    if (filters.minAmount) {
      conditions.push(`e.amount >= $${paramCount}`);
      params.push(filters.minAmount);
      paramCount++;
    }
    
    if (filters.maxAmount) {
      conditions.push(`e.amount <= $${paramCount}`);
      params.push(filters.maxAmount);
      paramCount++;
    }
    
    if (conditions.length > 0) {
      query += ' AND ' + conditions.join(' AND ');
    }
    
    // Sorting
    const sortBy = filters.sortBy || 'date';
    const sortOrder = filters.sortOrder || 'desc';
    query += ` ORDER BY e.${sortBy} ${sortOrder}`;
    
    // Pagination
    const page = Math.max(parseInt(filters.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(filters.limit) || 25, 1), 100);
    const offset = (page - 1) * limit;
    
    query += ` LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    params.push(limit, offset);
    
    const [expensesResult, countResult] = await Promise.all([
      db.query(query, params),
      db.query(
        `SELECT COUNT(*) FROM expenses e WHERE e.user_id = $1 ${
          conditions.length > 0 ? 'AND ' + conditions.join(' AND ') : ''
        }`,
        [userId, ...params.slice(1, -2)]
      )
    ]);
    
    const total = parseInt(countResult.rows[0].count);
    const pages = Math.ceil(total / limit);
    
    return {
      expenses: expensesResult.rows,
      pagination: {
        page,
        limit,
        total,
        pages,
        hasNext: page < pages,
        hasPrev: page > 1
      }
    };
  }
  
  static async update(userId, expenseId, updates) {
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
    
    values.push(expenseId, userId);
    
    const query = `
      UPDATE expenses 
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${paramCount} AND user_id = $${paramCount + 1}
      RETURNING *
    `;
    
    const result = await db.query(query, values);
    return result.rows[0];
  }
  
  static async delete(userId, expenseId) {
    const result = await db.query(
      'DELETE FROM expenses WHERE id = $1 AND user_id = $2 RETURNING id',
      [expenseId, userId]
    );
    return result.rows[0];
  }
  
  static async getStats(userId, period = 'month') {
    let dateCondition = '';
    const params = [userId];
    
    const now = new Date();
    const startDate = new Date();
    
    switch (period) {
      case 'today':
        startDate.setHours(0, 0, 0, 0);
        dateCondition = 'AND e.date >= $2';
        params.push(startDate);
        break;
      case 'week':
        startDate.setDate(startDate.getDate() - 7);
        dateCondition = 'AND e.date >= $2';
        params.push(startDate);
        break;
      case 'month':
        startDate.setMonth(startDate.getMonth() - 1);
        dateCondition = 'AND e.date >= $2';
        params.push(startDate);
        break;
      case 'quarter':
        startDate.setMonth(startDate.getMonth() - 3);
        dateCondition = 'AND e.date >= $2';
        params.push(startDate);
        break;
      case 'year':
        startDate.setFullYear(startDate.getFullYear() - 1);
        dateCondition = 'AND e.date >= $2';
        params.push(startDate);
        break;
    }
    
    const statsQuery = `
      SELECT 
        COUNT(*) as transaction_count,
        COALESCE(SUM(amount), 0) as total_amount,
        COALESCE(AVG(amount), 0) as average_amount,
        COALESCE(MAX(amount), 0) as max_amount,
        COALESCE(MIN(amount), 0) as min_amount
      FROM expenses e
      WHERE e.user_id = $1 ${dateCondition}
    `;
    
    const categoryQuery = `
      SELECT 
        c.name,
        c.color,
        COALESCE(SUM(e.amount), 0) as total,
        COUNT(e.id) as count,
        ROUND((COALESCE(SUM(e.amount), 0) / (SELECT COALESCE(SUM(amount), 1) 
               FROM expenses WHERE user_id = $1 ${dateCondition})) * 100, 2) as percentage
      FROM categories c
      LEFT JOIN expenses e ON c.id = e.category_id AND e.user_id = $1 ${dateCondition}
      WHERE c.user_id = $1
      GROUP BY c.id, c.name, c.color
      ORDER BY total DESC
      LIMIT 10
    `;
    
    const [statsResult, categoryResult] = await Promise.all([
      db.query(statsQuery, params),
      db.query(categoryQuery, params)
    ]);
    
    return {
      stats: statsResult.rows[0],
      topCategories: categoryResult.rows
    };
  }
  
  static async getMonthlyTrends(userId, months = 12) {
    const result = await db.query(
      `SELECT 
        DATE_TRUNC('month', date) as month,
        COUNT(*) as count,
        COALESCE(SUM(amount), 0) as total,
        COALESCE(AVG(amount), 0) as average
       FROM expenses
       WHERE user_id = $1 
         AND date >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '${months} months')
       GROUP BY DATE_TRUNC('month', date)
       ORDER BY month DESC
       LIMIT $2`,
      [userId, months]
    );
    
    return result.rows;
  }
}

module.exports = Expense;