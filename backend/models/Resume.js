const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, default: 'My Resume' },
  template: { type: String, enum: ['modern', 'ats', 'classic', 'minimal'], default: 'modern' },
  themeColor: { type: String, default: '#6366f1' },
  isPublic: { type: Boolean, default: false },
  publicId: { type: String, unique: true, sparse: true },
  personalInfo: {
    fullName: { type: String, default: '' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    location: { type: String, default: '' },
    website: { type: String, default: '' },
    linkedIn: { type: String, default: '' },
    github: { type: String, default: '' },
    summary: { type: String, default: '' },
  },
  education: [{
    institution: { type: String },
    degree: { type: String },
    field: { type: String },
    startDate: { type: String },
    endDate: { type: String },
    gpa: { type: String },
    description: { type: String },
    current: { type: Boolean, default: false },
  }],
  experience: [{
    company: { type: String },
    position: { type: String },
    location: { type: String },
    startDate: { type: String },
    endDate: { type: String },
    current: { type: Boolean, default: false },
    description: { type: String },
    bullets: [{ type: String }],
  }],
  skills: [{
    category: { type: String },
    items: [{ type: String }],
  }],
  projects: [{
    name: { type: String },
    description: { type: String },
    technologies: [{ type: String }],
    liveUrl: { type: String },
    githubUrl: { type: String },
    startDate: { type: String },
    endDate: { type: String },
  }],
  certifications: [{
    name: { type: String },
    issuer: { type: String },
    date: { type: String },
    url: { type: String },
  }],
  languages: [{
    language: { type: String },
    proficiency: { type: String },
  }],
  sectionOrder: [{
    type: String,
    enum: ['personalInfo', 'education', 'experience', 'skills', 'projects', 'certifications', 'languages'],
  }],
  atsScore: { type: Number, default: null },
  aiAnalysis: { type: Object, default: null },
  lastAnalyzed: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('Resume', resumeSchema);
