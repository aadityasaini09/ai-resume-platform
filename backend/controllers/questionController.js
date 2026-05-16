const Question = require('../models/Question');

// @desc Get questions with filters
exports.getQuestions = async (req, res) => {
  try {
    const { category, difficulty, search, page = 1, limit = 20 } = req.query;
    const query = { isActive: true };
    if (category) query.category = category;
    if (difficulty) query.difficulty = difficulty;
    if (search) query.$text = { $search: search };

    const total = await Question.countDocuments(query);
    const questions = await Question.find(query)
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate('createdBy', 'name');

    res.json({
      success: true, questions,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Save/unsave a question
exports.toggleSave = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) return res.status(404).json({ success: false, message: 'Question not found' });
    const userId = req.user._id;
    const isSaved = question.savedBy.includes(userId);
    if (isSaved) {
      question.savedBy.pull(userId);
    } else {
      question.savedBy.push(userId);
    }
    await question.save();
    res.json({ success: true, saved: !isSaved });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get saved questions
exports.getSavedQuestions = async (req, res) => {
  try {
    const questions = await Question.find({ savedBy: req.user._id, isActive: true });
    res.json({ success: true, questions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Admin: Create question
exports.createQuestion = async (req, res) => {
  try {
    const question = await Question.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ success: true, question });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Admin: Delete question
exports.deleteQuestion = async (req, res) => {
  try {
    await Question.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ success: true, message: 'Question removed' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
