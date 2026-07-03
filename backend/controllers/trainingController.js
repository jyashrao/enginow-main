const Training = require('../models/Training');

/**
 * @desc    Get all training programs
 * @route   GET /api/training
 * @access  Public
 */
const getTrainings = async (req, res) => {
  try {
    const trainings = await Training.find({ isOpen: true }).populate('instructor', 'name');
    const formatted = trainings.map(t => {
      const tObj = t.toObject();
      if (tObj.instructor && typeof tObj.instructor === 'object' && tObj.instructor.name) {
        tObj.instructor = tObj.instructor.name;
      } else if (!tObj.instructor) {
        tObj.instructor = 'Lead Mentor';
      }
      return tObj;
    });
    res.json(formatted);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

/**
 * @desc    Create a training program (Admin only)
 * @route   POST /api/training
 * @access  Private/Admin
 */
const createTraining = async (req, res) => {
  try {
    const training = await Training.create(req.body);
    res.status(201).json(training);
  } catch (error) {
    res.status(500).json({ message: 'Error creating training' });
  }
};

/**
 * @desc    Update training program (Admin)
 * @route   PUT /api/training/:id
 */
const updateTraining = async (req, res) => {
  try {
    const training = await Training.findByIdAndUpdate(
      req.params.id,
      req.body,
      { returnDocument: 'after', runValidators: true }
    );
    if (!training) return res.status(404).json({ message: 'Training not found' });
    res.json(training);
  } catch (error) {
    res.status(500).json({ message: 'Error updating training' });
  }
};

/**
 * @desc    Delete training program (Admin)
 * @route   DELETE /api/training/:id
 */
const deleteTraining = async (req, res) => {
  try {
    const training = await Training.findById(req.params.id);
    if (!training) return res.status(404).json({ message: 'Training not found' });
    await training.deleteOne();
    res.json({ message: 'Training removed' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

module.exports = { getTrainings, createTraining, updateTraining, deleteTraining };
