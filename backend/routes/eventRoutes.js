const express = require('express');
const { getEvents, getEvent, createEvent, updateEvent, deleteEvent } = require('../controllers/eventController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();

router.route('/')
  .get(getEvents)
  .post(protect, restrictTo('organizer', 'admin'), createEvent);

router.route('/:id')
  .get(getEvent)
  .put(protect, restrictTo('organizer', 'admin'), updateEvent)
  .delete(protect, restrictTo('organizer', 'admin'), deleteEvent);

module.exports = router;
