const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const { createTicket, getTickets, getTicketById, getAllTickets, updateTicketStatus, deleteTicket, replyTicket } = require('../controllers/ticketController');
const { protect, authorize } = require('../middleware/authMiddleware');

/**
 * TICKET ROUTES
 * Handled by Yash (Week 2 Task)
 */

router.route('/')
  .post([
    protect,
    [
      check('subject', 'Subject is required').not().isEmpty(),
      check('subject', 'Subject should be between 5 and 100 characters').isLength({ min: 5, max: 100 }),
      check('message', 'Message is required').not().isEmpty(),
      check('message', 'Message should be at least 10 characters').isLength({ min: 10 }),
    ]
  ], createTicket)
  .get(protect, getTickets);

router.route('/admin/all')
  .get(protect, authorize('Admin'), getAllTickets);

router.route('/:id')
  .get(protect, getTicketById)
  .delete(protect, authorize('Admin'), deleteTicket);

router.route('/:id/status')
  .put(protect, authorize('Admin'), updateTicketStatus);

router.route('/:id/reply')
  .post(protect, replyTicket);

module.exports = router;
