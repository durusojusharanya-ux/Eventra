require('dns').setServers(['8.8.8.8', '8.8.4.4']);
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Event = require('./models/Event');
const User = require('./models/User');
const { connectDB } = require('./config/db');

dotenv.config();

const seedData = async () => {
  await connectDB();

  try {
    await Event.deleteMany();
    await User.deleteMany();

    // Create a mock organizer
    const organizer = await User.create({
      name: 'Global Organizer Admin',
      email: 'admin@eventra.global',
      password: 'password123',
      role: 'organizer',
      branch: 'Management',
      year: 'Graduate'
    });

    const events = [
      {
        title: 'Global Hackathon 2026',
        description: 'A 48-hour global hackathon covering AI, Web3, and Open Source. Join hackers from around the world to build the future.',
        category: 'technical',
        date: new Date('2026-06-15T09:00:00Z'),
        venue: 'Main Campus / Online',
        capacity: 1000,
        organizerId: organizer._id,
        isPaid: false,
        price: 0,
        status: 'upcoming'
      },
      {
        title: 'TechX Symposium',
        description: 'Annual technology symposium featuring talks by industry veterans on cloud computing and scaling systems.',
        category: 'technical',
        date: new Date('2026-05-20T10:00:00Z'),
        venue: 'Auditorium A',
        capacity: 300,
        organizerId: organizer._id,
        isPaid: true,
        price: 250,
        status: 'upcoming'
      },
      {
        title: 'Cultural Night: Aurora',
        description: 'A vibrant night of music, dance, and art. Experience the cultural diversity of our campus community with bands and DJs.',
        category: 'cultural',
        date: new Date('2026-05-10T18:00:00Z'),
        venue: 'Open Air Theatre',
        capacity: 2000,
        organizerId: organizer._id,
        isPaid: true,
        price: 150,
        status: 'upcoming'
      },
      {
        title: 'Varsity Sports Meet',
        description: 'Inter-college sports tournament spanning tracks, football, and basketball. Witness the clash of the best athletes.',
        category: 'sports',
        date: new Date('2026-04-28T08:00:00Z'),
        venue: 'University Stadium',
        capacity: 5000,
        organizerId: organizer._id,
        isPaid: false,
        price: 0,
        status: 'upcoming'
      },
      {
        title: 'AI & Robotics Workshop',
        description: 'Hands-on workshop teaching the fundamentals of Machine Learning and autonomous robotics using Python and TensorFlow.',
        category: 'workshop',
        date: new Date('2026-05-02T10:00:00Z'),
        venue: 'Lab 4B',
        capacity: 50,
        organizerId: organizer._id,
        isPaid: true,
        price: 400,
        status: 'upcoming'
      },
      {
        title: 'Startup Pitch Fest',
        description: 'Pitch your breakthrough startup idea to a panel of global venture capitalists and angel investors.',
        category: 'other',
        date: new Date('2026-06-05T14:00:00Z'),
        venue: 'Innovation Hub',
        capacity: 200,
        organizerId: organizer._id,
        isPaid: false,
        price: 0,
        status: 'upcoming'
      },
      {
        title: 'Web3 & Blockchain Summit',
        description: 'Deep dive into decentralized technologies, smart contract development, and dApps with leading developers.',
        category: 'technical',
        date: new Date('2026-07-10T09:00:00Z'),
        venue: 'Virtual',
        capacity: 10000,
        organizerId: organizer._id,
        isPaid: false,
        price: 0,
        status: 'upcoming'
      },
      {
        title: 'Electronic Music Festival',
        description: 'A spectacular evening featuring top electronic DJs, laser shows, and food trucks.',
        category: 'cultural',
        date: new Date('2026-08-20T20:00:00Z'),
        venue: 'City Arena',
        capacity: 3000,
        organizerId: organizer._id,
        isPaid: true,
        price: 500,
        status: 'upcoming'
      }
    ];

    await Event.insertMany(events);
    console.log('Database Seeded Successfully!');
    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seedData();
