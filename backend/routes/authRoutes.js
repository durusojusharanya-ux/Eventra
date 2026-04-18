const express = require('express');
const { registerUser, loginUser, getAllUsers, updateUserRole } = require('../controllers/authController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);

// Admin User Management
router.get('/users', protect, restrictTo('admin'), getAllUsers);
router.put('/users/:id/role', protect, restrictTo('admin'), updateUserRole);

module.exports = router;
