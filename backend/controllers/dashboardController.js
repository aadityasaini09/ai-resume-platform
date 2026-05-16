const Resume = require('../models/Resume');
const Interview = require('../models/Interview');
const User = require('../models/User');

// @desc Get user dashboard stats
exports.getDashboard = async (req, res) => {
  try {
    const userId = req.user._id;
    const [resumes, interviews] = await Promise.all([
      Resume.find({ user: userId }).select('title atsScore createdAt updatedAt'),
      Interview.find({ user: userId, status: 'completed' }).select('type overallScore createdAt difficulty'),
    ]);

    const avgResumeScore = resumes.length > 0
      ? Math.round(resumes.filter(r => r.atsScore).reduce((s, r) => s + r.atsScore, 0) / resumes.filter(r => r.atsScore).length)
      : 0;

    const avgInterviewScore = interviews.length > 0
      ? Math.round(interviews.reduce((s, i) => s + i.overallScore, 0) / interviews.length * 10)
      : 0;

    // Score history (last 10 interviews)
    const interviewHistory = interviews.slice(0, 10).map(i => ({
      date: i.createdAt,
      score: i.overallScore * 10,
      type: i.type,
    }));

    // Category breakdown
    const categoryBreakdown = {};
    interviews.forEach(i => {
      if (!categoryBreakdown[i.type]) categoryBreakdown[i.type] = { count: 0, totalScore: 0 };
      categoryBreakdown[i.type].count++;
      categoryBreakdown[i.type].totalScore += i.overallScore;
    });

    const weakAreas = Object.entries(categoryBreakdown)
      .map(([type, data]) => ({ type, avgScore: Math.round(data.totalScore / data.count * 10), count: data.count }))
      .filter(a => a.avgScore < 60)
      .sort((a, b) => a.avgScore - b.avgScore);

    res.json({
      success: true,
      stats: {
        totalResumes: resumes.length,
        totalInterviews: interviews.length,
        avgResumeScore,
        avgInterviewScore,
        aiUsageCount: req.user.aiUsageCount,
      },
      interviewHistory,
      weakAreas,
      recentResumes: resumes.slice(0, 5),
      recentInterviews: interviews.slice(0, 5),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
