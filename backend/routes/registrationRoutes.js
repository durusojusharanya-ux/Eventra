const express = require('express');
const { registerForEvent, getMyRegistrations, verifyAttendance, getAllRegistrations } = require('../controllers/registrationController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', protect, registerForEvent);
router.get('/my-events', protect, getMyRegistrations);
router.post('/verify-attendance', verifyAttendance);

// Admin Global Ledger
router.get('/', protect, restrictTo('admin', 'organizer'), getAllRegistrations);

module.exports = router;
