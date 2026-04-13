const Registration = require('../models/Registration');
const Event = require('../models/Event');

// @desc    Register for event
// @route   POST /api/register
exports.registerForEvent = async (req, res) => {
  try {
    const { eventId, paymentOrderId, paymentId } = req.body;
    const userId = req.user.id;

    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ success: false, error: 'Event not found' });

    if (event.capacity <= event.registeredCount) {
      return res.status(400).json({ success: false, error: 'Event is at full capacity' });
    }

    // Check if already registered
    const existingRegistration = await Registration.findOne({ userId, eventId });
    if (existingRegistration) {
      return res.status(400).json({ success: false, error: 'You are already registered for this event' });
    }

    // Placeholder QR Code logic
    const qrCode = `QR_CODE_${eventId}_${userId}`;

    const paymentStatus = event.isPaid ? 'pending' : 'na';

    const registration = await Registration.create({
      userId,
      eventId,
      status: 'confirmed',
      paymentStatus: event.isPaid ? (paymentId ? 'paid' : 'pending') : 'na',
      paymentOrderId,
      paymentId,
      qrCode
    });

    // Update event count
    event.registeredCount += 1;
    await event.save();

    res.status(201).json({ success: true, data: registration });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Get user's registrations
// @route   GET /api/register/my-events
exports.getMyRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find({ userId: req.user.id }).populate('eventId');
    res.status(200).json({ success: true, data: registrations });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};
