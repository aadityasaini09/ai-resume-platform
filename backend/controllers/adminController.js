const User = require('../models/User');
const Resume = require('../models/Resume');
const Interview = require('../models/Interview');
const Question = require('../models/Question');
const Notification = require('../models/Notification');

// @desc Get all users
exports.getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const query = {};
    if (search) query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } }
    ];
    const total = await User.countDocuments(query);
    const users = await User.find(query).select('-password')
      .sort('-createdAt').skip((page - 1) * limit).limit(parseInt(limit));
    res.json({ success: true, users, pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Ban / unban user
exports.toggleBan = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (user.role === 'admin') return res.status(403).json({ success: false, message: 'Cannot ban admin' });
    user.isBanned = !user.isBanned;
    await user.save({ validateBeforeSave: false });
    res.json({ success: true, isBanned: user.isBanned, message: `User ${user.isBanned ? 'banned' : 'unbanned'}` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Delete user
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (user.role === 'admin') return res.status(403).json({ success: false, message: 'Cannot delete admin' });
    await Promise.all([
      User.findByIdAndDelete(req.params.id),
      Resume.deleteMany({ user: req.params.id }),
      Interview.deleteMany({ user: req.params.id }),
    ]);
    res.json({ success: true, message: 'User and all data deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Platform analytics
exports.getAnalytics = async (req, res) => {
  try {
    const [totalUsers, totalResumes, totalInterviews, bannedUsers, recentUsers] = await Promise.all([
      User.countDocuments(),
      Resume.countDocuments(),
      Interview.countDocuments({ status: 'completed' }),
      User.countDocuments({ isBanned: true }),
      User.find().sort('-createdAt').limit(5).select('name email createdAt isEmailVerified'),
    ]);
    const aiUsageTotal = await User.aggregate([{ $group: { _id: null, total: { $sum: '$aiUsageCount' } } }]);
    res.json({
      success: true,
      analytics: {
        totalUsers, totalResumes, totalInterviews, bannedUsers,
        aiUsageTotal: aiUsageTotal[0]?.total || 0,
        recentUsers,
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Send notification to all users
exports.broadcastNotification = async (req, res) => {
  try {
    const { title, message, type } = req.body;
    const users = await User.find({ isActive: true, isBanned: false }).select('_id');
    const notifications = users.map(u => ({ user: u._id, title, message, type: type || 'info' }));
    await Notification.insertMany(notifications);
    res.json({ success: true, message: `Notification sent to ${users.length} users` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
