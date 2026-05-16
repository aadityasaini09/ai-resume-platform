const Interview = require('../models/Interview');
const Notification = require('../models/Notification');

// @desc Start new interview
exports.startInterview = async (req, res) => {
  try {
    const { type, difficulty, questions } = req.body;
    const interview = await Interview.create({
      user: req.user._id,
      type,
      difficulty: difficulty || 'medium',
      questions: questions.map(q => ({ question: q.question })),
      totalQuestions: questions.length,
      status: 'in-progress',
    });
    res.status(201).json({ success: true, interview });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Submit answer for a question
exports.submitAnswer = async (req, res) => {
  try {
    const { questionIndex, answer, evaluation, timeSpent } = req.body;
    const interview = await Interview.findOne({ _id: req.params.id, user: req.user._id });
    if (!interview) return res.status(404).json({ success: false, message: 'Interview not found' });
    if (interview.questions[questionIndex]) {
      interview.questions[questionIndex].userAnswer = answer;
      interview.questions[questionIndex].aiFeedback = evaluation?.betterAnswer || '';
      interview.questions[questionIndex].score = evaluation?.score || 0;
      interview.questions[questionIndex].timeSpent = timeSpent || 0;
      interview.answeredQuestions = interview.questions.filter(q => q.userAnswer).length;
    }
    await interview.save();
    res.json({ success: true, interview });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Complete interview
exports.completeInterview = async (req, res) => {
  try {
    const interview = await Interview.findOne({ _id: req.params.id, user: req.user._id });
    if (!interview) return res.status(404).json({ success: false, message: 'Interview not found' });
    const totalScore = interview.questions.reduce((sum, q) => sum + (q.score || 0), 0);
    const maxPossible = interview.questions.length * 10;
    interview.overallScore = Math.round((totalScore / maxPossible) * 10);
    interview.status = 'completed';
    interview.completedAt = new Date();
    interview.duration = req.body.duration || 0;
    interview.feedback = req.body.feedback || {};
    await interview.save();

    await Notification.create({
      user: req.user._id,
      title: 'Interview Completed!',
      message: `You scored ${interview.overallScore}/10 in ${interview.type} interview.`,
      type: 'success',
      link: `/interview/results/${interview._id}`
    });

    res.json({ success: true, interview });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get user interviews
exports.getInterviews = async (req, res) => {
  try {
    const interviews = await Interview.find({ user: req.user._id }).sort('-createdAt').limit(20);
    res.json({ success: true, interviews });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get single interview
exports.getInterview = async (req, res) => {
  try {
    const interview = await Interview.findOne({ _id: req.params.id, user: req.user._id });
    if (!interview) return res.status(404).json({ success: false, message: 'Interview not found' });
    res.json({ success: true, interview });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Delete interview
exports.deleteInterview = async (req, res) => {
  try {
    await Interview.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ success: true, message: 'Interview deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
