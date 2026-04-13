const express = require('express');
const { registerForEvent, getMyRegistrations } = require('../controllers/registrationController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', protect, registerForEvent);
router.get('/my-events', protect, getMyRegistrations);

module.exports = router;
