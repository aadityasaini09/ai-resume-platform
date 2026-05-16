const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: {
    type: String,
    enum: ['MERN', 'React', 'Node', 'JavaScript', 'Python', 'DSA', 'HR', 'System Design', 'General'],
    required: true
  },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  status: { type: String, enum: ['in-progress', 'completed', 'abandoned'], default: 'in-progress' },
  questions: [{
    question: { type: String, required: true },
    userAnswer: { type: String, default: '' },
    aiFeedback: { type: String, default: '' },
    score: { type: Number, default: 0 },
    maxScore: { type: Number, default: 10 },
    timeSpent: { type: Number, default: 0 },
  }],
  overallScore: { type: Number, default: 0 },
  totalQuestions: { type: Number, default: 5 },
  answeredQuestions: { type: Number, default: 0 },
  feedback: {
    strengths: [{ type: String }],
    improvements: [{ type: String }],
    overallComment: { type: String },
    confidenceScore: { type: Number },
    communicationScore: { type: Number },
    technicalScore: { type: Number },
  },
  duration: { type: Number, default: 0 },
  completedAt: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('Interview', interviewSchema);
