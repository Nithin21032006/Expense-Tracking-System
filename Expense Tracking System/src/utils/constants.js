module.exports = {
  // HTTP Status Codes
  HTTP_STATUS: {
    OK: 200,
    CREATED: 201,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    INTERNAL_SERVER_ERROR: 500
  },

  // Expense Categories (default)
  DEFAULT_CATEGORIES: [
    {
      name: 'Food & Dining',
      color: '#ef4444',
      icon: 'fa-utensils',
      description: 'Restaurants, groceries, snacks'
    },
    {
      name: 'Transportation',
      color: '#3b82f6',
      icon: 'fa-car',
      description: 'Fuel, public transport, taxis'
    },
    {
      name: 'Shopping',
      color: '#8b5cf6',
      icon: 'fa-shopping-cart',
      description: 'Clothes, electronics, household items'
    },
    {
      name: 'Entertainment',
      color: '#ec4899',
      icon: 'fa-film',
      description: 'Movies, concerts, games'
    },
    {
      name: 'Bills & Utilities',
      color: '#10b981',
      icon: 'fa-file-invoice-dollar',
      description: 'Electricity, water, internet'
    },
    {
      name: 'Health & Fitness',
      color: '#06b6d4',
      icon: 'fa-heartbeat',
      description: 'Medical, gym, supplements'
    },
    {
      name: 'Education',
      color: '#f59e0b',
      icon: 'fa-graduation-cap',
      description: 'Courses, books, training'
    },
    {
      name: 'Travel',
      color: '#84cc16',
      icon: 'fa-plane',
      description: 'Flights, hotels, vacation'
    },
    {
      name: 'Gifts & Donations',
      color: '#f97316',
      icon: 'fa-gift',
      description: 'Presents, charity'
    },
    {
      name: 'Other',
      color: '#64748b',
      icon: 'fa-ellipsis-h',
      description: 'Miscellaneous expenses'
    }
  ],

  // Payment Methods (default)
  DEFAULT_PAYMENT_METHODS: [
    { name: 'Cash', type: 'cash' },
    { name: 'Credit Card', type: 'card' },
    { name: 'Debit Card', type: 'card' },
    { name: 'Bank Transfer', type: 'bank' },
    { name: 'Digital Wallet', type: 'digital_wallet' }
  ],

  // Date Formats
  DATE_FORMATS: {
    DISPLAY: 'MMM DD, YYYY',
    DATABASE: 'YYYY-MM-DD',
    TIME: 'HH:mm',
    DATETIME: 'YYYY-MM-DD HH:mm:ss'
  },

  // File Upload Limits
  UPLOAD_LIMITS: {
    MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
    ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf']
  },

  // Pagination Defaults
  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 20,
    MAX_LIMIT: 100
  },

  // Budget Status
  BUDGET_STATUS: {
    GOOD: 'good',      // < 80%
    WARNING: 'warning', // 80-100%
    EXCEEDED: 'exceeded' // > 100%
  }
};