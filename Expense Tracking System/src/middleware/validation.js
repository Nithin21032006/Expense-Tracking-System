const { body, query, param, validationResult } = require('express-validator');

// Common validation rules
const commonRules = {
  email: body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  
  password: body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  
  name: body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  
  amount: body('amount')
    .isFloat({ min: 0.01 })
    .withMessage('Amount must be a positive number'),
  
  date: body('date')
    .isISO8601()
    .withMessage('Please provide a valid date in ISO format'),
  
  page: query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  
  limit: query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  
  idParam: param('id')
    .isUUID()
    .withMessage('Invalid ID format')
};

// Validation middleware
const validate = (validations) => {
  return async (req, res, next) => {
    await Promise.all(validations.map(validation => validation.run(req)));
    
    const errors = validationResult(req);
    if (errors.isEmpty()) {
      return next();
    }
    
    res.status(400).json({
      success: false,
      errors: errors.array()
    });
  };
};

// Specific validation schemas
const authValidation = {
  register: validate([
    commonRules.email,
    commonRules.password,
    commonRules.name,
    body('currency').optional().isString().isLength({ min: 3, max: 3 }),
    body('rememberMe').optional().isBoolean()
  ]),
  
  login: validate([
    commonRules.email,
    body('password').notEmpty().withMessage('Password is required'),
    body('rememberMe').optional().isBoolean()
  ]),
  
  updateProfile: validate([
    commonRules.name.optional(),
    body('currency').optional().isString().isLength({ min: 3, max: 3 }),
    body('avatarUrl').optional().isURL().withMessage('Invalid URL')
  ]),
  
  changePassword: validate([
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters')
  ])
};

const expenseValidation = {
  create: validate([
    body('description').trim().notEmpty().withMessage('Description is required'),
    commonRules.amount,
    commonRules.date,
    body('time').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Invalid time format'),
    body('categoryId').isUUID().withMessage('Invalid category ID'),
    body('paymentMethodId').isUUID().withMessage('Invalid payment method ID'),
    body('notes').optional().trim(),
    body('isRecurring').optional().isBoolean(),
    body('recurringType').optional().isIn(['daily', 'weekly', 'monthly', 'yearly']),
    body('recurringEnd').optional().isISO8601(),
    body('tags').optional().isArray(),
    body('tags.*').optional().isString()
  ]),
  
  update: validate([
    body('description').optional().trim().notEmpty(),
    body('amount').optional().isFloat({ min: 0.01 }),
    body('date').optional().isISO8601(),
    body('time').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
    body('categoryId').optional().isUUID(),
    body('paymentMethodId').optional().isUUID(),
    body('notes').optional().trim(),
    body('isRecurring').optional().isBoolean(),
    body('recurringType').optional().isIn(['daily', 'weekly', 'monthly', 'yearly']),
    body('recurringEnd').optional().isISO8601(),
    body('tags').optional().isArray(),
    body('tags.*').optional().isString()
  ]),
  
  query: validate([
    commonRules.page,
    commonRules.limit,
    query('search').optional().trim(),
    query('category').optional().isUUID(),
    query('paymentMethod').optional().isUUID(),
    query('dateFrom').optional().isISO8601(),
    query('dateTo').optional().isISO8601(),
    query('minAmount').optional().isFloat({ min: 0 }),
    query('maxAmount').optional().isFloat({ min: 0 }),
    query('sortBy').optional().isIn(['date', 'amount', 'description']),
    query('sortOrder').optional().isIn(['asc', 'desc'])
  ]),
  
  bulkDelete: validate([
    body('ids').isArray().withMessage('IDs must be an array'),
    body('ids.*').isUUID().withMessage('Invalid ID format')
  ]),
  
  bulkUpdate: validate([
    body('ids').isArray().withMessage('IDs must be an array'),
    body('ids.*').isUUID().withMessage('Invalid ID format'),
    body('updates').isObject().withMessage('Updates must be an object')
  ])
};

const categoryValidation = {
  create: validate([
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('description').optional().trim(),
    body('color').optional().matches(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/).withMessage('Invalid color format'),
    body('icon').optional().trim(),
    body('type').optional().isIn(['system', 'custom', 'income', 'investment']),
    body('budget').optional().isFloat({ min: 0 })
  ]),
  
  update: validate([
    body('name').optional().trim().notEmpty(),
    body('description').optional().trim(),
    body('color').optional().matches(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/),
    body('icon').optional().trim(),
    body('type').optional().isIn(['system', 'custom', 'income', 'investment']),
    body('budget').optional().isFloat({ min: 0 })
  ]),
  
  bulkUpdate: validate([
    body('ids').isArray().withMessage('IDs must be an array'),
    body('ids.*').isUUID().withMessage('Invalid ID format'),
    body('updates').isObject().withMessage('Updates must be an object')
  ])
};

module.exports = {
  validate,
  commonRules,
  authValidation,
  expenseValidation,
  categoryValidation
};