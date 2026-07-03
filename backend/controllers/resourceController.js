const Resource = require('../models/Resource');

/**
 * @desc    Get all resources
 * @route   GET /api/resources
 * @access  Private
 */
const getResources = async (req, res) => {
  try {
    const resources = await Resource.find()
      .populate('uploadedBy', 'name email role')
      .sort({ createdAt: -1 });
    res.json(resources);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching resources' });
  }
};

/**
 * @desc    Create a new resource (Admin & Educator Only)
 * @route   POST /api/resources
 * @access  Private/Admin/Educator
 */
const createResource = async (req, res) => {
  try {
    const { name, url, type } = req.body;
    if (!name || !url) {
      return res.status(400).json({ message: 'Please provide name and url' });
    }

    const resource = await Resource.create({
      name,
      url,
      type: type || 'PDF',
      uploadedBy: req.user.id,
    });

    const populatedResource = await Resource.findById(resource._id).populate('uploadedBy', 'name email role');
    res.status(201).json(populatedResource);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Error creating resource' });
  }
};

/**
 * @desc    Delete a resource (Admin & Educator Only)
 * @route   DELETE /api/resources/:id
 * @access  Private/Admin/Educator
 */
const deleteResource = async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    // Optional: educator can only delete their own resources (or both Admin and Educator can delete any resource as per the requirement)
    // The requirement says: "and for the admin as well as educator uploading the particular resources must be present , along with viewing and deleting."
    // So we will allow both admin and educator to delete.
    await resource.deleteOne();
    res.json({ message: 'Resource deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting resource' });
  }
};

module.exports = {
  getResources,
  createResource,
  deleteResource,
};
