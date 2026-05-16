const express = require('express');
const router = express.Router();
const {
  analyzeResume, generateContent, generateInterviewQuestions,
  evaluateAnswer, chat, createChatSession, getChatSessions, getChatSession
} = require('../controllers/aiController');
const { protect } = require('../middleware/auth');
const { uploadResume } = require('../middleware/upload');

router.use(protect);
router.post('/analyze-resume', uploadResume.single('resume'), analyzeResume);
router.post('/generate-content', generateContent);
router.post('/generate-questions', generateInterviewQuestions);
router.post('/evaluate-answer', evaluateAnswer);
router.post('/chat', chat);
router.post('/chat/sessions', createChatSession);
router.get('/chat/sessions', getChatSessions);
router.get('/chat/sessions/:id', getChatSession);

module.exports = router;
