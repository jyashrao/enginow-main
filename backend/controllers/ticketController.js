const Ticket = require('../models/Ticket');
const { validationResult } = require('express-validator');

/**
 * @desc    Create new support ticket
 * @route   POST /api/tickets
 * @access  Private
 */
const createTicket = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { subject, message, priority } = req.body;

  try {
    const ticket = await Ticket.create({
      user: req.user.id,
      subject,
      message,
      priority,
    });

    res.status(201).json(ticket);
  } catch (error) {
    console.error("Ticket Creation Error:", error);
    res.status(500).json({ message: error.message || 'Server Error: Unable to create ticket' });
  }
};

/**
 * @desc    Get user tickets with pagination
 * @route   GET /api/tickets
 * @access  Private
 */
const getTickets = async (req, res) => {
  try {
    // Industry Pattern: Pagination & Filtering
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const query = { user: req.user.id };
    
    // Optional filtering by status
    if (req.query.status) {
      query.status = req.query.status;
    }

    const tickets = await Ticket.find(query)
      .populate('replies.sender', 'name email role picture')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Ticket.countDocuments(query);

    res.json({
      success: true,
      count: tickets.length,
      pagination: {
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        totalResults: total
      },
      data: tickets
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error: Unable to fetch tickets' });
  }
};

/**
 * @desc    Get all tickets (Admin only)
 * @route   GET /api/tickets/admin/all
 * @access  Private/Admin
 */
const getAllTickets = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const tickets = await Ticket.find()
      .populate('user', 'name email')
      .populate('replies.sender', 'name email role picture')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Ticket.countDocuments();

    res.json({
      success: true,
      count: tickets.length,
      pagination: { page, limit, totalPages: Math.ceil(total / limit), totalResults: total },
      data: tickets
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error: Unable to fetch all tickets' });
  }
};

/**
 * @desc    Update ticket status (Admin only)
 * @route   PUT /api/tickets/:id/status
 * @access  Private/Admin
 */
const updateTicketStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const ticket = await Ticket.findByIdAndUpdate(
      req.params.id,
      { status },
      { returnDocument: 'after', runValidators: true }
    );

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    try {
      const Notification = require('../models/Notification');
      await Notification.create({
        user: ticket.user,
        title: `Ticket ${status}`,
        message: `Your support ticket "${ticket.subject}" has been ${status.toLowerCase()} by the admin.`,
        type: 'Ticket',
        relatedId: ticket._id,
      });
    } catch (notifError) {
      console.error('Failed to create notification for ticket status change:', notifError);
    }

    res.json(ticket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Delete ticket (Admin only)
 * @route   DELETE /api/tickets/:id
 * @access  Private/Admin
 */
const deleteTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    await ticket.deleteOne();
    res.json({ message: 'Ticket removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get single ticket
 * @route   GET /api/tickets/:id
 * @access  Private
 */
const getTicketById = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id)
      .populate('user', 'name email')
      .populate('replies.sender', 'name email role picture');

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    // Check if ticket belongs to user OR user is Admin OR Educator
    if (
      ticket.user._id.toString() !== req.user.id &&
      req.user.role !== 'Admin' &&
      req.user.role !== 'Educator'
    ) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    res.json(ticket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Add reply message to ticket
 * @route   POST /api/tickets/:id/reply
 * @access  Private
 */
const replyTicket = async (req, res) => {
  const { message } = req.body;
  if (!message || message.trim() === '') {
    return res.status(400).json({ message: 'Reply message cannot be empty' });
  }

  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    // Check authorization: Owner, Admin, or Educator
    if (
      ticket.user.toString() !== req.user.id &&
      req.user.role !== 'Admin' &&
      req.user.role !== 'Educator'
    ) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    // Append reply
    ticket.replies.push({
      sender: req.user.id,
      message,
    });

    // Auto update status to In-Progress if Admin or Educator replies to an Open ticket
    if (
      (req.user.role === 'Admin' || req.user.role === 'Educator') &&
      ticket.status === 'Open'
    ) {
      ticket.status = 'In-Progress';
    }

    await ticket.save();

    // Return populated ticket
    const updatedTicket = await Ticket.findById(req.params.id)
      .populate('user', 'name email')
      .populate('replies.sender', 'name email role picture');

    res.json(updatedTicket);
  } catch (error) {
    console.error("Ticket Reply Error:", error);
    res.status(500).json({ message: error.message || 'Server Error: Unable to post reply' });
  }
};

module.exports = {
  createTicket,
  getTickets,
  getTicketById,
  getAllTickets,
  updateTicketStatus,
  deleteTicket,
  replyTicket,
};
