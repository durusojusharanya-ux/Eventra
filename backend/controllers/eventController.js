const Event = require('../models/Event');
const Registration = require('../models/Registration');
const { getDbStatus } = require('../config/db');
const localStore = require('../utils/localStore');

const fs = require('fs');
const path = require('path');

// @desc    Get all events
// @route   GET /api/events
exports.getEvents = async (req, res) => {
  const isOffline = !getDbStatus();
  
  try {
    const filters = {};
    if (req.query.category) filters.category = req.query.category;
    if (req.query.isPaid) filters.isPaid = req.query.isPaid === 'true';

    let events = [];
    let total = 0;

    if (!isOffline) {
      try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const startIndex = (page - 1) * limit;

        events = await Event.find(filters)
          .populate('organizerId', 'name email')
          .skip(startIndex)
          .limit(limit)
          .sort(req.query.sort || '-createdAt')
          .maxTimeMS(2000); // Fast-Fail: Stop waiting after 2 seconds

        total = await Event.countDocuments(filters).maxTimeMS(2000);
      } catch (dbErr) {
        console.warn('DB Error fetching events (Timeout or Auth), falling back to local ledger.');
      }
    }

    // Resilience Fallback: If DB is offline OR returned 0 results, use local ledger
    if (events.length === 0) {
      try {
        const localPath = path.join(__dirname, '../data/events.json');
        let localEvents = JSON.parse(fs.readFileSync(localPath, 'utf8'));
        
        // Apply filters to local data if needed
        if (req.query.category) {
          localEvents = localEvents.filter(e => e.category === req.query.category);
        }
        
        events = localEvents;
        total = localEvents.length;
      } catch (loadErr) {
        console.error('Failed to load resilience ledger events.');
      }
    }

    res.status(200).json({
      success: true,
      count: events.length,
      pagination: {
        page: parseInt(req.query.page, 10) || 1,
        limit: parseInt(req.query.limit, 10) || 10,
        total
      },
      data: events
    });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Get single event
// @route   GET /api/events/:id
exports.getEvent = async (req, res) => {
  const isOffline = !getDbStatus();
  
  try {
    let event = null;

    if (!isOffline) {
      try {
        event = await Event.findById(req.params.id)
          .populate('organizerId', 'name email')
          .maxTimeMS(2000); // Fast-Fail: Stop waiting after 2 seconds
      } catch (dbErr) {
        console.warn('DB Error fetching event detail (Timeout or Auth), trying local ledger.');
      }
    }

    // Fallback to local ledger if not found in DB
    if (!event) {
      try {
        const localPath = path.join(__dirname, '../data/events.json');
        const localEvents = JSON.parse(fs.readFileSync(localPath, 'utf8'));
        event = localEvents.find(e => e._id === req.params.id);
        
        if (event) {
          // Add a mock organizer if missing
          if (!event.organizerId) {
            event.organizerId = { name: 'Global Organizer', email: 'admin@eventra.global' };
          }
        }
      } catch (loadErr) {
        console.error('Failed to search local events ledger.');
      }
    }

    if (!event) return res.status(404).json({ success: false, error: 'Event not found' });
    res.status(200).json({ success: true, data: event });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Create new event
// @route   POST /api/events
exports.createEvent = async (req, res) => {
  try {
    req.body.organizerId = req.user.id;
    const event = await Event.create(req.body);
    res.status(201).json({ success: true, data: event });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Update event
// @route   PUT /api/events/:id
exports.updateEvent = async (req, res) => {
  try {
    let event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, error: 'Event not found' });

    // Make sure user is event owner or admin
    if (event.organizerId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ success: false, error: 'Not authorized to update this event' });
    }

    event = await Event.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({ success: true, data: event });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Delete event
// @route   DELETE /api/events/:id
exports.deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, error: 'Event not found' });

    if (event.organizerId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ success: false, error: 'Not authorized to delete this event' });
    }

    await event.deleteOne();
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Get Analytics for Admin Panel
// @route   GET /api/events/analytics/summary
exports.getAnalytics = async (req, res) => {
  try {
    const isOffline = !getDbStatus();
    let events = [];

    if (!isOffline) {
      try {
        events = await Event.find().maxTimeMS(2000);
      } catch (dbErr) {
        console.warn('DB Analytics fetch failed.');
      }
    }

    // Fallback: Use local events if DB is empty or offline
    if (events.length === 0) {
      try {
        const localEvents = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/events.json'), 'utf8'));
        events = localEvents;
      } catch (loadErr) {}
    }
    
    // Aggregating Category distribution
    const categoryDist = events.reduce((acc, event) => {
      acc[event.category] = (acc[event.category] || 0) + event.registeredCount;
      return acc;
    }, {});

    const chartData = Object.keys(categoryDist).map(name => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value: categoryDist[name]
    }));

    // Calculate Database Revenue
    let totalRev = events.reduce((acc, event) => acc + (event.registeredCount * (event.price || 0)), 0);

    // Synergy: Add Local Registrations to Analytics
    const localRegs = localStore.getAllRegistrations();
    const localCount = localRegs.length;
    
    // Crude local revenue estimate (if price wasn't saved, we use fallback)
    const localRev = localRegs.reduce((acc, reg) => {
      // If paymentOrderId exists, assume it was a paid event (this is a heuristic)
      return acc + (reg.paymentOrderId ? 250 : 0); 
    }, 0);

    res.status(200).json({
      success: true,
      data: {
        categoryDistribution: chartData,
        totalRevenue: totalRev + localRev,
        totalRegistrations: events.reduce((acc, e) => acc + (e.registeredCount || 0), 0) + localCount,
        activeEvents: events.length
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};
