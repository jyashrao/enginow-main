const Offer = require('../models/Offer');

/**
 * @desc    Send a new offer to a student (Admin/Recruiter)
 * @route   POST /api/offers
 * @access  Private/Admin
 */
const sendOffer = async (req, res) => {
  const { userId, company, role, stipend, duration, expiryDate } = req.body;

  try {
    const offer = await Offer.create({
      user: userId,
      company,
      role,
      stipend,
      duration,
      expiryDate,
    });
    res.status(201).json(offer);
  } catch (error) {
    res.status(500).json({ message: 'Error sending offer' });
  }
};

/**
 * @desc    Get all offers for the logged-in student
 * @route   GET /api/offers/my-offers
 * @access  Private
 */
const getMyOffers = async (req, res) => {
  try {
    const offers = await Offer.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(offers);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching offers' });
  }
};

/**
 * @desc    Update offer status (Accept/Reject)
 * @route   PUT /api/offers/:id/status
 * @access  Private
 */
const updateOfferStatus = async (req, res) => {
  try {
    const { status } = req.body; // 'Accepted' or 'Rejected'
    const offer = await Offer.findById(req.params.id);

    if (!offer) return res.status(404).json({ message: 'Offer not found' });
    if (offer.user.toString() !== req.user.id) return res.status(401).json({ message: 'Not authorized' });

    offer.status = status;
    await offer.save();
    res.json(offer);
  } catch (error) {
    res.status(500).json({ message: 'Error updating offer' });
  }
};

module.exports = { sendOffer, getMyOffers, updateOfferStatus };
