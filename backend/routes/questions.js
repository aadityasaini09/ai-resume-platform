const express = require('express');
const router = express.Router();
const { getQuestions, toggleSave, getSavedQuestions, createQuestion, deleteQuestion } = require('../controllers/questionController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', protect, getQuestions);
router.get('/saved', protect, getSavedQuestions);
router.put('/:id/save', protect, toggleSave);
router.post('/', protect, adminOnly, createQuestion);
router.delete('/:id', protect, adminOnly, deleteQuestion);

module.exports = router;
