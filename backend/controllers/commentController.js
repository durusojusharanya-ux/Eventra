const Comment = require('../models/Comment');
const Event = require('../models/Event');

// @desc    Add a comment to an event
// @route   POST /api/events/:id/comments
exports.addComment = async (req, res) => {
  try {
    const { content, rating, userName } = req.body;
    const eventId = req.params.id;
    const userId = req.user.id;

    const comment = await Comment.create({
      userId,
      eventId,
      userName: userName || req.user.name,
      content,
      rating
    });

    // Trigger Real-time Notification via Socket.io
    const io = req.app.get('io');
    io.emit('new-comment', {
      eventId,
      userName: comment.userName,
      content: content.substring(0, 50) + '...'
    });

    res.status(201).json({ success: true, data: comment });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Get all comments for an event
// @route   GET /api/events/:id/comments
exports.getComments = async (req, res) => {
  try {
    const comments = await Comment.find({ eventId: req.params.id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: comments });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};
