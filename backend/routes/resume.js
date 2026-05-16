const express = require('express');
const router = express.Router();
const {
  getResumes, createResume, getResume, updateResume, deleteResume,
  shareResume, getPublicResume, duplicateResume
} = require('../controllers/resumeController');
const { protect } = require('../middleware/auth');

router.get('/public/:publicId', getPublicResume);
router.use(protect);
router.get('/', getResumes);
router.post('/', createResume);
router.get('/:id', getResume);
router.put('/:id', updateResume);
router.delete('/:id', deleteResume);
router.post('/:id/share', shareResume);
router.post('/:id/duplicate', duplicateResume);

module.exports = router;
