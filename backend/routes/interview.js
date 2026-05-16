const express = require('express');
const router = express.Router();
const {
  startInterview, submitAnswer, completeInterview,
  getInterviews, getInterview, deleteInterview
} = require('../controllers/interviewController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', getInterviews);
router.post('/', startInterview);
router.get('/:id', getInterview);
router.delete('/:id', deleteInterview);
router.put('/:id/answer', submitAnswer);
router.put('/:id/complete', completeInterview);

module.exports = router;
