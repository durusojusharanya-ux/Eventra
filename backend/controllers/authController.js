const User = require('../models/User');
const jwt = require('jsonwebtoken');

const generateToken = (user) => {
  return jwt.sign({ 
    id: user._id, 
    name: user.name, 
    email: user.email, 
    role: user.role 
  }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// @desc    Register new user
// @route   POST /api/auth/register
exports.registerUser = async (req, res) => {
  const { name, email, password, role, branch, year, interests } = req.body;
  try {
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: 'User already exists' });

    const user = await User.create({ name, email, password, role, branch, year, interests });
    res.status(201).json({
      _id: user._id, name: user.name, email: user.email, role: user.role, token: generateToken(user)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const { getDbStatus } = require('../config/db');

// @desc    Auth user & get token
// @route   POST /api/auth/login
exports.loginUser = async (req, res) => {
  const { email, password } = req.body;
  const isOffline = !getDbStatus();

  try {
    if (isOffline) {
      // Indestructible Mode: Allow demo logins even if DB is unreachable
      if (password === 'password123') {
        const demoUser = {
          _id: email.includes('admin') ? '65f1a2b3c4d5e6f7a8b9c0d1' : '65f1a2b3c4d5e6f7a8b9c0d2',
          name: email.includes('admin') ? 'Global Admin (Offline)' : 'Resilient Student',
          email: email,
          role: email.includes('admin') ? 'admin' : 'student'
        };
        
        return res.json({
          _id: demoUser._id,
          name: demoUser.name,
          email: demoUser.email,
          role: demoUser.role,
          token: generateToken(demoUser),
          isOffline: true
        });
      }
      return res.status(503).json({ message: 'Database offline. Use demo credentials.' });
    }

    const user = await User.findOne({ email });
    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id, name: user.name, email: user.email, role: user.role, token: generateToken(user)
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// @desc    Get all users (Admin only)
// @route   GET /api/auth/users
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.json({ success: true, count: users.length, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update user role (Admin only)
// @route   PUT /api/auth/users/:id/role
exports.updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.role = role;
    await user.save();

    res.json({ success: true, message: `User role updated to ${role}`, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
