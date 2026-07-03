const express = require('express');
const router = express.Router();
const { getResources, createResource, deleteResource } = require('../controllers/resourceController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/')
  .get(getResources)
  .post(authorize('Admin', 'Educator'), createResource);

router.route('/:id')
  .delete(authorize('Admin', 'Educator'), deleteResource);

module.exports = router;
