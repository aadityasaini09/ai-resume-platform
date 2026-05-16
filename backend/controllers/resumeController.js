const Resume = require('../models/Resume');
const { v4: uuidv4 } = require('uuid');

// @desc Get all resumes for user
exports.getResumes = async (req, res) => {
  try {
    const resumes = await Resume.find({ user: req.user._id }).sort('-updatedAt');
    res.json({ success: true, resumes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Create new resume
exports.createResume = async (req, res) => {
  try {
    const resume = await Resume.create({
      user: req.user._id,
      title: req.body.title || 'My Resume',
      sectionOrder: ['personalInfo', 'education', 'experience', 'skills', 'projects'],
    });
    res.status(201).json({ success: true, resume });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get single resume
exports.getResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });
    if (!resume) return res.status(404).json({ success: false, message: 'Resume not found' });
    res.json({ success: true, resume });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Update resume
exports.updateResume = async (req, res) => {
  try {
    const resume = await Resume.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { ...req.body, updatedAt: new Date() },
      { new: true, runValidators: true }
    );
    if (!resume) return res.status(404).json({ success: false, message: 'Resume not found' });
    res.json({ success: true, resume });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Delete resume
exports.deleteResume = async (req, res) => {
  try {
    const resume = await Resume.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!resume) return res.status(404).json({ success: false, message: 'Resume not found' });
    res.json({ success: true, message: 'Resume deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Make resume public and get shareable link
exports.shareResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });
    if (!resume) return res.status(404).json({ success: false, message: 'Resume not found' });
    if (!resume.publicId) resume.publicId = uuidv4();
    resume.isPublic = true;
    await resume.save();
    const shareUrl = `${process.env.CLIENT_URL}/resume/public/${resume.publicId}`;
    res.json({ success: true, shareUrl, publicId: resume.publicId });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get public resume
exports.getPublicResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({ publicId: req.params.publicId, isPublic: true })
      .populate('user', 'name avatar');
    if (!resume) return res.status(404).json({ success: false, message: 'Resume not found or is private' });
    res.json({ success: true, resume });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Duplicate resume
exports.duplicateResume = async (req, res) => {
  try {
    const original = await Resume.findOne({ _id: req.params.id, user: req.user._id });
    if (!original) return res.status(404).json({ success: false, message: 'Resume not found' });
    const copy = original.toObject();
    delete copy._id;
    copy.title = `${original.title} (Copy)`;
    copy.isPublic = false;
    copy.publicId = undefined;
    copy.createdAt = undefined;
    copy.updatedAt = undefined;
    const newResume = await Resume.create(copy);
    res.status(201).json({ success: true, resume: newResume });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
