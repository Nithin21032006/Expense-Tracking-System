const express = require('express');
const router = express.Router();
const CategoryController = require('../controllers/categoryController');
const { authenticate } = require('../middleware/auth');
const { categoryValidation } = require('../middleware/validation');

// All routes are protected
router.use(authenticate);

// CRUD operations
router.post('/',
  categoryValidation.create,
  CategoryController.createCategory
);

router.get('/', CategoryController.getCategories);

router.get('/stats', CategoryController.getCategoryStats);

router.get('/:id',
  categoryValidation.idParam,
  CategoryController.getCategory
);

router.put('/:id',
  categoryValidation.idParam,
  categoryValidation.update,
  CategoryController.updateCategory
);

router.delete('/:id',
  categoryValidation.idParam,
  CategoryController.deleteCategory
);

// Bulk operations
router.post('/bulk/update',
  categoryValidation.bulkUpdate,
  CategoryController.bulkUpdateCategories
);

module.exports = router;