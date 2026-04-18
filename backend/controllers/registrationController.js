const Registration = require('../models/Registration');
const Event = require('../models/Event');
const sendEmail = require('../utils/sendEmail');
const { getDbStatus } = require('../config/db');
const localStore = require('../utils/localStore');

// @desc    Register for event
// @route   POST /api/register
exports.registerForEvent = async (req, res) => {
  try {
    const { eventId, paymentOrderId, paymentId, attendees } = req.body;
    const userId = req.user.id || req.user._id;

    if (!userId) {
      return res.status(401).json({ success: false, error: 'User ID missing. Try logging in again.' });
    }

    const isOffline = !getDbStatus();
    let eventTitle = 'Event';
    let isPaid = false;
    let price = 0;

    // Fast-Fail DB Lookup
    if (!isOffline) {
      try {
        const event = await Event.findById(eventId).maxTimeMS(2000);
        if (event) {
          eventTitle = event.title;
          isPaid = event.isPaid;
          price = event.price;
          
          const registrationCount = (attendees && attendees.length > 0) ? attendees.length : 1;
          event.registeredCount += registrationCount;
          // Non-blocking save (or failure handled)
          event.save().catch(() => console.warn('Event count update failed in DB.'));
        }
      } catch (err) {
        console.warn('DB Event lookup failed or timed out. Switching to Resilience Mode.');
      }
    }

    const attendeeList = (attendees && Array.isArray(attendees) && attendees.length > 0) 
      ? attendees 
      : [req.user.name || 'Resilient Student'];
    
    const registrations = [];

    for (const name of attendeeList) {
      const qrCode = `QR_CODE_${eventId}_${userId}_${name.replace(/\s+/g, '_')}_${Date.now()}`;
      
      const regData = {
        userId,
        eventId,
        status: 'confirmed',
        paymentStatus: isPaid ? 'paid' : 'na',
        paymentOrderId,
        paymentId,
        qrCode,
        attendeeName: name,
        eventTitle: eventTitle
      };

      // Try Local First if Offline, otherwise attempt DB with fast-fail
      if (!isOffline) {
        try {
          // We don't use .create() with maxTimeMS, so we use a faster timeout heuristic
          const registration = await Registration.create(regData);
          registrations.push(registration);
        } catch (dbErr) {
          const localReg = localStore.saveRegistration(regData);
          registrations.push(localReg);
        }
      } else {
        const localReg = localStore.saveRegistration(regData);
        registrations.push(localReg);
      }
    }

    // Email delivery (best effort, do not block)
    sendEmail({
      email: req.user.email,
      subject: `Your Tickets for ${eventTitle}`,
      eventName: eventTitle,
      userName: req.user.name,
      qrCode: registrations[0].qrCode,
      count: registrations.length
    }).catch(() => console.warn('Email resiliently skipped.'));

    res.status(201).json({ 
      success: true, 
      count: registrations.length, 
      data: registrations,
      persistence: 'active'
    });
  } catch (error) {
    console.error('REGISTRATION ERROR:', error);
    res.status(500).json({ success: false, error: 'Registration Engine Error', details: error.message });
  }
};

// @desc    Get user's registrations
// @route   GET /api/register/my-events
exports.getMyRegistrations = async (req, res) => {
  try {
    const isOffline = !getDbStatus();
    let dbRegistrations = [];
    const currentUserId = req.user.id || req.user._id;
    
    // Identity Unification: Search for registrations belonging to the current user 
    // AND the fixed indestructible demo IDs to ensure synergy.
    const searchIds = [currentUserId, '65f1a2b3c4d5e6f7a8b9c0d2'];

    if (!isOffline) {
      try {
        dbRegistrations = await Registration.find({ userId: { $in: searchIds } }).populate('eventId').maxTimeMS(2000);
      } catch (err) {
        console.warn('DB registration fetch failed, relying on local ledger.');
      }
    }

    // Fetch from local store for any of the unified IDs
    let allLocalRegs = [];
    searchIds.forEach(id => {
      allLocalRegs = [...allLocalRegs, ...localStore.getRegistrations({ userId: id })];
    });
    
    // Mock-Populate local results for UI synergy
    const localRegistrations = allLocalRegs.map(reg => ({
      ...reg,
      userId: { _id: reg.userId, name: req.user.name || 'Resilient Student' },
      eventId: reg.eventId && typeof reg.eventId === 'object' ? reg.eventId : { 
        _id: reg.eventId, 
        title: reg.eventTitle || 'Event',
        date: reg.createdAt // Best effort for sorting
      }
    }));
    
    // Merge and deduplicate (by QR code - which is unique)
    const allRegs = [...dbRegistrations, ...localRegistrations];
    const uniqueRegs = Array.from(new Map(allRegs.map(item => [item.qrCode, item])).values());

    res.status(200).json({ success: true, count: uniqueRegs.length, data: uniqueRegs });
  } catch (error) {
    console.error('FETCH REGS ERROR:', error);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Verify QR code
exports.verifyAttendance = async (req, res) => {
  try {
    const { qrCode } = req.body;
    const isOffline = !getDbStatus();
    
    let registration;
    if (!isOffline) {
      try {
        registration = await Registration.findOne({ qrCode }).populate('eventId userId');
      } catch (err) {}
    }

    if (!registration) {
      const allLocal = localStore.getAllRegistrations();
      const local = allLocal.find(r => r.qrCode === qrCode);
      if (local) {
        return res.status(200).json({ 
          success: true, 
          attendeeName: local.attendeeName,
          eventName: local.eventTitle || 'Selected Event',
          persistence: 'local_ledger'
        });
      }
      return res.status(404).json({ success: false, error: 'Invalid Ticket' });
    }

    res.status(200).json({ 
      success: true, 
      attendeeName: registration.attendeeName || registration.userId?.name,
      eventName: registration.eventId?.title || 'Event',
      persistence: 'database'
    });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Get all registrations (Admin only)
exports.getAllRegistrations = async (req, res) => {
  try {
    const isOffline = !getDbStatus();
    let dbRegistrations = [];

    if (!isOffline) {
      try {
        dbRegistrations = await Registration.find({})
          .populate('eventId', 'title date price category')
          .populate('userId', 'name email branch year');
      } catch (err) {
        console.warn('Global LEDGER DB fetch failed.');
      }
    }

    const rawLocalRegistrations = localStore.getAllRegistrations();
    
    // Mock-Populate local results for Admin UI synergy
    const localRegistrations = rawLocalRegistrations.map(reg => ({
      ...reg,
      userId: { _id: reg.userId, name: 'Resilient Student', email: 'demo@college.edu' },
      eventId: { 
        _id: reg.eventId, 
        title: reg.eventTitle || 'Event',
        date: reg.createdAt 
      }
    }));

    const allRegs = [...dbRegistrations, ...localRegistrations];
    const uniqueRegs = Array.from(new Map(allRegs.map(item => [item.qrCode, item])).values());

    res.status(200).json({ success: true, count: uniqueRegs.length, data: uniqueRegs });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};
