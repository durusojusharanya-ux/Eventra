const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const REG_FILE = path.join(DATA_DIR, 'registrations.json');

// Ensure directory and file exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

if (!fs.existsSync(REG_FILE)) {
  fs.writeFileSync(REG_FILE, JSON.stringify([]));
}

exports.saveRegistration = (data) => {
  try {
    const registrations = JSON.parse(fs.readFileSync(REG_FILE, 'utf8'));
    // Simulate some MongoDB-like metadata
    const newReg = {
      ...data,
      _id: `local_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isLocal: true // Tag to identify local-only data
    };
    registrations.push(newReg);
    fs.writeFileSync(REG_FILE, JSON.stringify(registrations, null, 2));
    return newReg;
  } catch (err) {
    console.error('Local Store Save Error:', err);
    return null;
  }
};

exports.getRegistrations = (query = {}) => {
  try {
    const registrations = JSON.parse(fs.readFileSync(REG_FILE, 'utf8'));
    
    // Simple filter simulation
    return registrations.filter(reg => {
      let match = true;
      if (query.userId && reg.userId !== query.userId) match = false;
      if (query.eventId && reg.eventId !== query.eventId) match = false;
      return match;
    });
  } catch (err) {
    console.error('Local Store Read Error:', err);
    return [];
  }
};

exports.getAllRegistrations = () => {
    try {
      return JSON.parse(fs.readFileSync(REG_FILE, 'utf8'));
    } catch (err) {
      return [];
    }
};
