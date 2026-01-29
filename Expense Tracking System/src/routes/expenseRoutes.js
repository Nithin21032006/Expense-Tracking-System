const express = require('express');
const router = express.Router();
const ExpenseController = require('../controllers/expenseController');
const { authenticate } = require('../middleware/auth');
const { expenseValidation } = require('../middleware/validation');
const upload = require('../config/multer');

// All routes are protected
router.use(authenticate);

// CRUD operations
router.post('/', 
  upload.single('attachment'),
  expenseValidation.create,
  ExpenseController.createExpense
);

router.get('/', 
  expenseValidation.query,
  ExpenseController.getExpenses
);

router.get('/recent', ExpenseController.getRecentExpenses);

router.get('/:id', 
  expenseValidation.idParam,
  ExpenseController.getExpense
);

router.put('/:id',
  upload.single('attachment'),
  expenseValidation.idParam,
  expenseValidation.update,
  ExpenseController.updateExpense
);

router.delete('/:id',
  expenseValidation.idParam,
  ExpenseController.deleteExpense
);

// Bulk operations
router.post('/bulk/delete',
  expenseValidation.bulkDelete,
  ExpenseController.bulkDeleteExpenses
);

router.post('/bulk/update',
  expenseValidation.bulkUpdate,
  ExpenseController.bulkUpdateExpenses
);

module.exports = router;