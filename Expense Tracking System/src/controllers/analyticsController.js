const Expense = require('../models/Expense');
const Category = require('../models/Category');
const PaymentMethod = require('../models/PaymentMethod');

class AnalyticsController {
  static async getDashboardStats(req, res) {
    try {
      const period = req.query.period || 'month';
      
      // Get expense stats
      const expenseStats = await Expense.getStats(req.userId, period);
      
      // Get category stats
      const categoryStats = await Category.getCategoryStats(req.userId);
      
      // Get top category
      let topCategory = null;
      if (categoryStats.length > 0) {
        topCategory = {
          name: categoryStats[0].name,
          amount: parseFloat(categoryStats[0].total_spent) || 0,
          percentage: parseFloat(categoryStats[0].percentage) || 0
        };
      }
      
      // Calculate budget status (simplified)
      const budgetStatus = {
        used: parseFloat(expenseStats.stats.total_amount) || 0,
        total: 3000, // Default budget - replace with actual user budget
        percentage: Math.min(Math.round((parseFloat(expenseStats.stats.total_amount) || 0) / 3000 * 100), 100),
        status: 'good'
      };
      
      if (budgetStatus.percentage > 80) {
        budgetStatus.status = 'warning';
      }
      if (budgetStatus.percentage > 100) {
        budgetStatus.status = 'exceeded';
      }
      
      // Calculate monthly change (simplified - you'd compare with previous period)
      const monthlyChange = 12.5; // Replace with actual calculation
      
      res.json({
        success: true,
        data: {
          totalExpenses: parseFloat(expenseStats.stats.total_amount) || 0,
          averageDaily: parseFloat(expenseStats.stats.average_amount) || 0,
          transactionCount: parseInt(expenseStats.stats.transaction_count) || 0,
          monthlyChange,
          topCategory,
          recentExpenses: 5, // Replace with actual count
          budgetStatus
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch dashboard stats',
        error: error.message
      });
    }
  }
  
  static async getCategorySpending(req, res) {
    try {
      const period = req.query.period || 'month';
      
      const expenseStats = await Expense.getStats(req.userId, period);
      const categories = expenseStats.topCategories;
      
      // Format response
      const categorySpending = categories.map(cat => ({
        category: cat.name,
        amount: parseFloat(cat.total) || 0,
        percentage: parseFloat(cat.percentage) || 0,
        color: cat.color,
        icon: cat.icon,
        count: parseInt(cat.count) || 0
      }));
      
      res.json({
        success: true,
        data: categorySpending
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch category spending',
        error: error.message
      });
    }
  }
  
  static async getMonthlyTrends(req, res) {
    try {
      const months = parseInt(req.query.months) || 12;
      
      const trends = await Expense.getMonthlyTrends(req.userId, months);
      
      // Format response
      const monthlyTrends = trends.map(trend => ({
        month: trend.month.toISOString().slice(0, 7), // YYYY-MM
        total: parseFloat(trend.total) || 0,
        average: parseFloat(trend.average) || 0,
        count: parseInt(trend.count) || 0
      }));
      
      res.json({
        success: true,
        data: monthlyTrends
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch monthly trends',
        error: error.message
      });
    }
  }
  
  static async getPaymentMethodStats(req, res) {
    try {
      const period = req.query.period || 'month';
      
      const stats = await PaymentMethod.getPaymentMethodStats(req.userId, period);
      
      // Format response
      const paymentStats = stats.map(stat => ({
        method: stat.name,
        type: stat.type,
        amount: parseFloat(stat.total_spent) || 0,
        percentage: parseFloat(stat.percentage) || 0,
        count: parseInt(stat.usage_count) || 0
      }));
      
      res.json({
        success: true,
        data: paymentStats
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch payment method stats',
        error: error.message
      });
    }
  }
  
  static async getDailySpending(req, res) {
    try {
      const days = parseInt(req.query.days) || 30;
      
      // Query for daily spending
      const result = await db.query(
        `SELECT 
          DATE(date) as day,
          COUNT(*) as count,
          COALESCE(SUM(amount), 0) as total
         FROM expenses
         WHERE user_id = $1 
           AND date >= CURRENT_DATE - INTERVAL '${days} days'
         GROUP BY DATE(date)
         ORDER BY day ASC`,
        [req.userId]
      );
      
      // Fill in missing days with zero values
      const dailySpending = [];
      const today = new Date();
      const startDate = new Date(today);
      startDate.setDate(startDate.getDate() - days);
      
      const resultMap = {};
      result.rows.forEach(row => {
        resultMap[row.day.toISOString().split('T')[0]] = row;
      });
      
      for (let d = new Date(startDate); d <= today; d.setDate(d.getDate() + 1)) {
        const dateStr = d.toISOString().split('T')[0];
        const row = resultMap[dateStr];
        
        dailySpending.push({
          date: dateStr,
          total: row ? parseFloat(row.total) : 0,
          count: row ? parseInt(row.count) : 0
        });
      }
      
      res.json({
        success: true,
        data: dailySpending
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch daily spending',
        error: error.message
      });
    }
  }
  
  static async getTimeOfDayStats(req, res) {
    try {
      const period = req.query.period || 'month';
      let dateCondition = '';
      const params = [req.userId];
      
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
        dateCondition = 'AND date >= $2';
        params.push(startDate);
      }
      
      const result = await db.query(
        `SELECT 
          CASE 
            WHEN EXTRACT(HOUR FROM time) BETWEEN 6 AND 11 THEN 'Morning'
            WHEN EXTRACT(HOUR FROM time) BETWEEN 12 AND 17 THEN 'Afternoon'
            WHEN EXTRACT(HOUR FROM time) BETWEEN 18 AND 22 THEN 'Evening'
            ELSE 'Night'
          END as time_of_day,
          COUNT(*) as count,
          COALESCE(SUM(amount), 0) as total
         FROM expenses
         WHERE user_id = $1 
           AND time IS NOT NULL
           ${dateCondition}
         GROUP BY time_of_day
         ORDER BY total DESC`,
        params
      );
      
      // Ensure all time slots are present
      const timeSlots = ['Morning', 'Afternoon', 'Evening', 'Night'];
      const timeStats = timeSlots.map(slot => {
        const row = result.rows.find(r => r.time_of_day === slot);
        return {
          timeOfDay: slot,
          total: row ? parseFloat(row.total) : 0,
          count: row ? parseInt(row.count) : 0,
          percentage: 0 // Will calculate after total sum
        };
      });
      
      // Calculate total and percentages
      const totalAmount = timeStats.reduce((sum, stat) => sum + stat.total, 0);
      timeStats.forEach(stat => {
        stat.percentage = totalAmount > 0 ? Math.round((stat.total / totalAmount) * 100) : 0;
      });
      
      res.json({
        success: true,
        data: timeStats
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch time of day stats',
        error: error.message
      });
    }
  }
  
  static async getDayOfWeekStats(req, res) {
    try {
      const period = req.query.period || 'month';
      let dateCondition = '';
      const params = [req.userId];
      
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
        dateCondition = 'AND date >= $2';
        params.push(startDate);
      }
      
      const result = await db.query(
        `SELECT 
          EXTRACT(DOW FROM date) as day_number,
          CASE EXTRACT(DOW FROM date)
            WHEN 0 THEN 'Sunday'
            WHEN 1 THEN 'Monday'
            WHEN 2 THEN 'Tuesday'
            WHEN 3 THEN 'Wednesday'
            WHEN 4 THEN 'Thursday'
            WHEN 5 THEN 'Friday'
            WHEN 6 THEN 'Saturday'
          END as day_name,
          COUNT(*) as count,
          COALESCE(SUM(amount), 0) as total
         FROM expenses
         WHERE user_id = $1 
           ${dateCondition}
         GROUP BY day_number, day_name
         ORDER BY day_number`,
        params
      );
      
      // Ensure all days are present
      const days = [
        { number: 0, name: 'Sunday' },
        { number: 1, name: 'Monday' },
        { number: 2, name: 'Tuesday' },
        { number: 3, name: 'Wednesday' },
        { number: 4, name: 'Thursday' },
        { number: 5, name: 'Friday' },
        { number: 6, name: 'Saturday' }
      ];
      
      const dayStats = days.map(day => {
        const row = result.rows.find(r => parseInt(r.day_number) === day.number);
        return {
          day: day.name,
          total: row ? parseFloat(row.total) : 0,
          count: row ? parseInt(row.count) : 0,
          percentage: 0 // Will calculate after total sum
        };
      });
      
      // Calculate total and percentages
      const totalAmount = dayStats.reduce((sum, stat) => sum + stat.total, 0);
      dayStats.forEach(stat => {
        stat.percentage = totalAmount > 0 ? Math.round((stat.total / totalAmount) * 100) : 0;
      });
      
      res.json({
        success: true,
        data: dayStats
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch day of week stats',
        error: error.message
      });
    }
  }
  
  static async getInsights(req, res) {
    try {
      // This is a simplified insights generator
      // In a real application, you'd use more sophisticated algorithms
      
      const expenseStats = await Expense.getStats(req.userId, 'month');
      const categoryStats = await Category.getCategoryStats(req.userId);
      
      const insights = [];
      
      // Check for high spending categories
      categoryStats.forEach(cat => {
        const budget = parseFloat(cat.budget) || 0;
        const spent = parseFloat(cat.total_spent) || 0;
        
        if (budget > 0 && spent > budget) {
          insights.push({
            type: 'warning',
            title: 'Budget Exceeded',
            category: cat.name,
            message: `Your spending on ${cat.name} ($${spent.toFixed(2)}) exceeds your budget ($${budget.toFixed(2)})`,
            stats: { current: spent, budget: budget }
          });
        } else if (budget > 0 && spent > budget * 0.8) {
          insights.push({
            type: 'warning',
            title: 'Approaching Budget Limit',
            category: cat.name,
            message: `You've used ${Math.round((spent / budget) * 100)}% of your ${cat.name} budget`,
            stats: { current: spent, budget: budget }
          });
        }
      });
      
      // Check for spending trends
      const monthlyTrends = await Expense.getMonthlyTrends(req.userId, 3);
      if (monthlyTrends.length >= 2) {
        const currentMonth = monthlyTrends[0].total;
        const lastMonth = monthlyTrends[1].total;
        
        if (currentMonth > lastMonth * 1.2) { // 20% increase
          insights.push({
            type: 'info',
            title: 'Spending Increase',
            category: 'Overall',
            message: `Your spending increased by ${Math.round((currentMonth / lastMonth - 1) * 100)}% compared to last month`,
            stats: { current: currentMonth, previous: lastMonth }
          });
        } else if (currentMonth < lastMonth * 0.8) { // 20% decrease
          insights.push({
            type: 'good',
            title: 'Spending Decrease',
            category: 'Overall',
            message: `Great job! Your spending decreased by ${Math.round((1 - currentMonth / lastMonth) * 100)}% compared to last month`,
            stats: { current: currentMonth, previous: lastMonth }
          });
        }
      }
      
      // Check for transaction frequency
      const transactionCount = parseInt(expenseStats.stats.transaction_count) || 0;
      if (transactionCount > 50) {
        insights.push({
          type: 'info',
          title: 'High Transaction Volume',
          category: 'Overall',
          message: `You've made ${transactionCount} transactions this month. Consider consolidating smaller purchases.`,
          stats: { transactions: transactionCount }
        });
      }
      
      // Add budget status insight
      const totalSpent = parseFloat(expenseStats.stats.total_amount) || 0;
      const defaultBudget = 3000; // Replace with user's actual budget
      const budgetUsed = Math.min(Math.round((totalSpent / defaultBudget) * 100), 100);
      
      insights.push({
        type: budgetUsed > 100 ? 'warning' : budgetUsed > 80 ? 'info' : 'good',
        title: 'Budget Status',
        category: 'Overall',
        message: `You've used ${budgetUsed}% of your monthly budget`,
        stats: { used: totalSpent, total: defaultBudget, percentage: budgetUsed }
      });
      
      res.json({
        success: true,
        data: insights
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to generate insights',
        error: error.message
      });
    }
  }
  
  static async exportReport(req, res) {
    try {
      const format = req.query.format || 'json';
      const period = req.query.period || 'month';
      
      // Gather all data
      const [dashboardStats, categorySpending, monthlyTrends, paymentStats] = await Promise.all([
        Expense.getStats(req.userId, period),
        Expense.getStats(req.userId, period).then(stats => stats.topCategories),
        Expense.getMonthlyTrends(req.userId, 12),
        PaymentMethod.getPaymentMethodStats(req.userId, period)
      ]);
      
      const reportData = {
        period,
        generatedAt: new Date().toISOString(),
        dashboardStats,
        categorySpending,
        monthlyTrends,
        paymentStats
      };
      
      if (format === 'csv') {
        // Convert to CSV format (simplified)
        let csv = 'Category,Amount,Percentage,Count\n';
        categorySpending.forEach(cat => {
          csv += `${cat.name},${cat.total},${cat.percentage},${cat.count}\n`;
        });
        
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename=expense-report-${period}.csv`);
        return res.send(csv);
      }
      
      // Default JSON response
      res.json({
        success: true,
        data: reportData
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to export report',
        error: error.message
      });
    }
  }
}

module.exports = AnalyticsController;