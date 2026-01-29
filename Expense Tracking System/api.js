// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';
let authToken = localStorage.getItem('token');

// API Utility Functions
class API {
  static async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    
    // Set default headers
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };
    
    // Add auth token if available
    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }
    
    // Prepare request config
    const config = {
      ...options,
      headers
    };
    
    try {
      const response = await fetch(url, config);
      
      // Handle 401 Unauthorized (token expired)
      if (response.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = 'auth.html';
        throw new Error('Session expired. Please login again.');
      }
      
      // Parse response
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || `HTTP ${response.status}`);
      }
      
      return data;
    } catch (error) {
      console.error('API Request Error:', error);
      throw error;
    }
  }
  
  // Auth endpoints
  static async register(userData) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
  }
  
  static async login(credentials) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
  }
  
  static async logout() {
    return this.request('/auth/logout', {
      method: 'POST'
    });
  }
  
  static async getProfile() {
    return this.request('/auth/profile');
  }
  
  static async updateProfile(updates) {
    return this.request('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
  }
  
  // Expense endpoints
  static async createExpense(expenseData) {
    // Handle file upload if present
    if (expenseData.file) {
      return this.uploadExpenseWithReceipt(expenseData);
    }
    
    return this.request('/expenses', {
      method: 'POST',
      body: JSON.stringify(expenseData)
    });
  }
  
  static async getExpenses(filters = {}) {
    const queryString = new URLSearchParams(filters).toString();
    return this.request(`/expenses?${queryString}`);
  }
  
  static async getExpense(id) {
    return this.request(`/expenses/${id}`);
  }
  
  static async updateExpense(id, updates) {
    if (updates.file) {
      return this.uploadExpenseWithReceipt(updates, id);
    }
    
    return this.request(`/expenses/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
  }
  
  static async deleteExpense(id) {
    return this.request(`/expenses/${id}`, {
      method: 'DELETE'
    });
  }
  
  static async bulkDeleteExpenses(ids) {
    return this.request('/expenses/bulk/delete', {
      method: 'POST',
      body: JSON.stringify({ ids })
    });
  }
  
  static async bulkUpdateExpenses(ids, updates) {
    return this.request('/expenses/bulk/update', {
      method: 'POST',
      body: JSON.stringify({ ids, updates })
    });
  }
  
  // Category endpoints
  static async getCategories(type) {
    const query = type ? `?type=${type}` : '';
    return this.request(`/categories${query}`);
  }
  
  static async createCategory(categoryData) {
    return this.request('/categories', {
      method: 'POST',
      body: JSON.stringify(categoryData)
    });
  }
  
  static async updateCategory(id, updates) {
    return this.request(`/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
  }
  
  static async deleteCategory(id) {
    return this.request(`/categories/${id}`, {
      method: 'DELETE'
    });
  }
  
  // Analytics endpoints
  static async getDashboardStats(period = 'month') {
    return this.request(`/analytics/dashboard?period=${period}`);
  }
  
  static async getCategorySpending(period = 'month') {
    return this.request(`/analytics/category-spending?period=${period}`);
  }
  
  static async getMonthlyTrends(months = 12) {
    return this.request(`/analytics/monthly-trends?months=${months}`);
  }
  
  static async getPaymentMethodStats(period = 'month') {
    return this.request(`/analytics/payment-methods?period=${period}`);
  }
  
  static async getDailySpending(days = 30) {
    return this.request(`/analytics/daily-spending?days=${days}`);
  }
  
  static async getTimeOfDayStats(period = 'month') {
    return this.request(`/analytics/time-of-day?period=${period}`);
  }
  
  static async getDayOfWeekStats(period = 'month') {
    return this.request(`/analytics/day-of-week?period=${period}`);
  }
  
  static async getInsights() {
    return this.request('/analytics/insights');
  }
  
  // Payment method endpoints
  static async getPaymentMethods() {
    return this.request('/payment-methods');
  }
  
  // File upload for expense with receipt
  static async uploadExpenseWithReceipt(expenseData, expenseId = null) {
    const formData = new FormData();
    
    // Add expense data
    Object.keys(expenseData).forEach(key => {
      if (key !== 'file' && expenseData[key] !== undefined) {
        if (Array.isArray(expenseData[key])) {
          expenseData[key].forEach(item => formData.append(key, item));
        } else {
          formData.append(key, expenseData[key]);
        }
      }
    });
    
    // Add file if present
    if (expenseData.file) {
      formData.append('attachment', expenseData.file);
    }
    
    const endpoint = expenseId ? `/expenses/${expenseId}` : '/expenses';
    const method = expenseId ? 'PUT' : 'POST';
    
    // Remove Content-Type header for FormData
    const token = localStorage.getItem('token');
    
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      body: formData,
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    return await response.json();
  }
  
  // Export analytics report
  static async exportReport(format = 'json', period = 'month') {
    const response = await fetch(`${API_BASE_URL}/analytics/export?format=${format}&period=${period}`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });
    
    if (format === 'csv') {
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `expense-report-${period}.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      return { success: true };
    }
    
    return await response.json();
  }
}

// Update auth token
function updateAuthToken(token) {
  authToken = token;
  if (token) {
    localStorage.setItem('token', token);
  } else {
    localStorage.removeItem('token');
  }
}

// Check if user is authenticated
function isAuthenticated() {
  return !!localStorage.getItem('token');
}

// Get current user
function getCurrentUser() {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
}

// Set current user
function setCurrentUser(user) {
  localStorage.setItem('user', JSON.stringify(user));
}

// Clear auth data
function clearAuthData() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  authToken = null;
}

// Global error handler
window.handleApiError = (error) => {
  console.error('API Error:', error);
  
  // Show error message to user
  const errorMessage = error.message || 'An error occurred. Please try again.';
  
  // Use your existing toast notification system
  if (window.showToast) {
    window.showToast(errorMessage, 'error');
  } else {
    alert(errorMessage);
  }
  
  // If unauthorized, redirect to login
  if (error.message.includes('Session expired') || error.message.includes('Unauthorized')) {
    clearAuthData();
    window.location.href = 'auth.html';
  }
};

// Make API available globally
window.API = API;
window.updateAuthToken = updateAuthToken;
window.isAuthenticated = isAuthenticated;
window.getCurrentUser = getCurrentUser;
window.setCurrentUser = setCurrentUser;
window.clearAuthData = clearAuthData;