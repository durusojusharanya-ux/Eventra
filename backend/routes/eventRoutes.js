const express = require('express');
const { getEvents, getEvent, createEvent, updateEvent, deleteEvent, getAnalytics } = require('../controllers/eventController');
const { addComment, getComments } = require('../controllers/commentController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/analytics/summary', protect, restrictTo('organizer', 'admin'), getAnalytics);

router.route('/')
  .get(getEvents)
  .post(protect, restrictTo('organizer', 'admin'), createEvent);

router.route('/:id')
  .get(getEvent)
  .put(protect, restrictTo('organizer', 'admin'), updateEvent)
  .delete(protect, restrictTo('organizer', 'admin'), deleteEvent);

// Discussion / Commenting Routes
router.route('/:id/comments')
  .get(getComments)
  .post(protect, addComment);

module.exports = router;
