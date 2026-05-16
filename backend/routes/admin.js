const express = require('express');
const router = express.Router();
const { getUsers, toggleBan, deleteUser, getAnalytics, broadcastNotification } = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);
router.get('/users', getUsers);
router.put('/users/:id/ban', toggleBan);
router.delete('/users/:id', deleteUser);
router.get('/analytics', getAnalytics);
router.post('/notify', broadcastNotification);

module.exports = router;
