const Ticket = require('../models/Ticket');

/**
 * @desc    Get all tickets (Everyone: Student, Educator, Admin)
 * @route   GET /api/support-shared/all
 * @access  Private
 */
const getAllTicketsShared = async (req, res) => {
  try {
    const tickets = await Ticket.find()
      .populate('user', 'name email picture')
      .populate('replies.sender', 'name email role picture')
      .sort({ createdAt: -1 });
    res.json(tickets);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching shared tickets' });
  }
};

/**
 * @desc    Update ticket status (Admin & Educator Only)
 * @route   PUT /api/support-shared/status/:id
 * @access  Private
 */
const updateTicketStatusShared = async (req, res) => {
  try {
    const { status } = req.body;
    const ticket = await Ticket.findByIdAndUpdate(
      req.params.id,
      { status },
      { returnDocument: 'after' }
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
      console.error('Failed to create notification for shared ticket status change:', notifError);
    }

    res.json(ticket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllTicketsShared,
  updateTicketStatusShared,
};
