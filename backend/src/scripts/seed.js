const crypto = require('crypto');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const env = require('../config/env');
const College = require('../modules/users/college.model');
const User = require('../modules/users/user.model');
const Category = require('../modules/events/category.model');
const Event = require('../modules/events/event.model');
const Registration = require('../modules/registrations/registration.model');
const Notification = require('../modules/notifications/notification.model');
const Announcement = require('../modules/notifications/announcement.model');
const Feedback = require('../modules/feedback/feedback.model');

const seed = async () => {
  await connectDB();
  console.log('Seeding College Event Hub database...');

  // Clear existing collections for clean demo state
  await Promise.all([
    Feedback.deleteMany({}),
    Announcement.deleteMany({}),
    Notification.deleteMany({}),
    Registration.deleteMany({}),
    Event.deleteMany({}),
    Category.deleteMany({}),
    User.deleteMany({}),
    College.deleteMany({}),
  ]);

  // 1. College
  const college = await College.create({
    name: 'National Institute of Technology & Design',
    code: 'NITD',
    city: 'Bengaluru',
    state: 'Karnataka',
    website: 'https://nitd.edu.example',
  });

  // 2. Admin account
  const admin = await User.create({
    name: env.adminSeed.name,
    email: env.adminSeed.email,
    password: env.adminSeed.password,
    role: 'admin',
    collegeId: college._id,
    department: 'Student Affairs & Events',
  });

  // 3. Five student accounts
  const studentData = [
    { name: 'Aarav Sharma', email: 'aarav@student.edu', department: 'Computer Science', yearOfStudy: '3rd Year', rollNumber: 'CS2301' },
    { name: 'Priya Nair', email: 'priya@student.edu', department: 'Electronics', yearOfStudy: '2nd Year', rollNumber: 'EC2408' },
    { name: 'Rohan Verma', email: 'rohan@student.edu', department: 'Mechanical', yearOfStudy: '4th Year', rollNumber: 'ME2214' },
    { name: 'Sneha Patel', email: 'sneha@student.edu', department: 'Computer Science', yearOfStudy: '2nd Year', rollNumber: 'CS2419' },
    { name: 'Vikram Reddy', email: 'vikram@student.edu', department: 'Data Science', yearOfStudy: '3rd Year', rollNumber: 'DS2305' },
  ];

  const students = [];
  for (const s of studentData) {
    const u = await User.create({
      ...s,
      password: 'Password@123',
      role: 'student',
      collegeId: college._id,
      phone: '9876543210',
    });
    students.push(u);
  }

  // 4. Five categories
  const categoryDocs = await Category.insertMany([
    { name: 'Hackathon', description: 'Coding marathons and innovation sprints', color: '#4f46e5', icon: 'Code2', createdBy: admin._id },
    { name: 'Workshop', description: 'Hands-on technical and design workshops', color: '#0284c7', icon: 'Wrench', createdBy: admin._id },
    { name: 'Symposium', description: 'Conferences, paper presentations, and talks', color: '#7c3aed', icon: 'Mic', createdBy: admin._id },
    { name: 'Cultural', description: 'Music, dance, drama, and campus festivals', color: '#db2777', icon: 'Music', createdBy: admin._id },
    { name: 'Sports', description: 'Inter-college tournaments and athletic meets', color: '#059669', icon: 'Trophy', createdBy: admin._id },
    { name: 'Seminar', description: 'Career, leadership, and entrepreneurship sessions', color: '#d97706', icon: 'Briefcase', createdBy: admin._id },
  ]);

  const catMap = {};
  categoryDocs.forEach((c) => { catMap[c.name] = c._id; });

  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;

  // 5. Eight sample events
  const eventsData = [
    {
      title: 'Hackathon 2027',
      description: 'A 36-hour flagship campus hackathon bringing together developers, designers, and innovators to build real-world solutions across AI, FinTech, HealthTech, and Sustainability.',
      category: catMap.Hackathon,
      venue: 'Innovation Center Auditorium',
      startTime: new Date(now + 14 * day),
      endTime: new Date(now + 16 * day),
      registrationDeadline: new Date(now + 12 * day),
      maxSeats: 120,
      fee: 0,
      isFeatured: true,
      banner: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80',
      status: 'published',
    },
    {
      title: 'AI and Machine Learning Workshop',
      description: 'Hands-on bootcamp covering PyTorch fundamentals, transformer architectures, and deploying practical ML models with FastAPI and Docker.',
      category: catMap.Workshop,
      venue: 'AI Research Lab, Block B',
      startTime: new Date(now + 7 * day),
      endTime: new Date(now + 7 * day + 6 * 3600000),
      registrationDeadline: new Date(now + 6 * day),
      maxSeats: 60,
      fee: 150,
      isFeatured: true,
      banner: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1200&q=80',
      status: 'published',
    },
    {
      title: 'Technical Symposium',
      description: 'Annual national technical symposium featuring keynote speakers from leading tech companies, paper presentations, and poster exhibitions.',
      category: catMap.Symposium,
      venue: 'Main Seminar Hall',
      startTime: new Date(now + 21 * day),
      endTime: new Date(now + 22 * day),
      registrationDeadline: new Date(now + 19 * day),
      maxSeats: 200,
      fee: 100,
      isFeatured: false,
      banner: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
      status: 'published',
    },
    {
      title: 'Cultural Fest',
      description: 'Celebrate music, dance, theatre, and art at our biggest annual campus festival with live band performances and food stalls.',
      category: catMap.Cultural,
      venue: 'Open Air Amphitheatre',
      startTime: new Date(now + 30 * day),
      endTime: new Date(now + 32 * day),
      registrationDeadline: new Date(now + 28 * day),
      maxSeats: 500,
      fee: 0,
      isFeatured: true,
      banner: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80',
      status: 'published',
    },
    {
      title: 'Web Development Bootcamp',
      description: 'Intensive full-stack MERN workshop covering React, Tailwind CSS, Node.js, Express, MongoDB, and deployment best practices.',
      category: catMap.Workshop,
      venue: 'Computer Lab 3, Block A',
      startTime: new Date(now - 10 * day),
      endTime: new Date(now - 9 * day),
      registrationDeadline: new Date(now - 11 * day),
      maxSeats: 50,
      fee: 0,
      isFeatured: false,
      banner: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80',
      status: 'completed',
    },
    {
      title: 'Sports Meet',
      description: 'Inter-department athletic championship featuring track events, badminton, basketball, and football tournaments.',
      category: catMap.Sports,
      venue: 'University Sports Complex',
      startTime: new Date(now + 18 * day),
      endTime: new Date(now + 20 * day),
      registrationDeadline: new Date(now + 15 * day),
      maxSeats: 250,
      fee: 50,
      isFeatured: false,
      banner: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1200&q=80',
      status: 'published',
    },
    {
      title: 'Coding Competition',
      description: 'Timed algorithmic problem-solving contest with exciting cash prizes, internships, and certificates for top performers.',
      category: catMap.Hackathon,
      venue: 'Placement Cell Lab 1',
      startTime: new Date(now + 5 * day),
      endTime: new Date(now + 5 * day + 4 * 3600000),
      registrationDeadline: new Date(now + 4 * day),
      maxSeats: 80,
      fee: 0,
      isFeatured: false,
      banner: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=1200&q=80',
      status: 'published',
    },
    {
      title: 'Entrepreneurship Seminar',
      description: 'Fireside chat with alumni founders discussing fundraising, product-market fit, and building resilient startups straight out of college.',
      category: catMap.Seminar,
      venue: 'Conference Room C',
      startTime: new Date(now - 5 * day),
      endTime: new Date(now - 5 * day + 3 * 3600000),
      registrationDeadline: new Date(now - 6 * day),
      maxSeats: 100,
      fee: 0,
      isFeatured: false,
      banner: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1200&q=80',
      status: 'completed',
    },
  ];

  const events = await Event.insertMany(
    eventsData.map((e) => ({
      ...e,
      collegeId: college._id,
      organizerName: 'College Event Hub Committee',
      organizerEmail: admin.email,
      createdBy: admin._id,
    }))
  );

  // 6. Sample registrations
  const makeTicket = () => `TKT-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;
  const regsToCreate = [
    // Completed Web Dev Bootcamp (attended)
    { eventId: events[4]._id, studentId: students[0]._id, status: 'attended', checkInTime: new Date(now - 10 * day), checkedInBy: admin._id },
    { eventId: events[4]._id, studentId: students[1]._id, status: 'attended', checkInTime: new Date(now - 10 * day), checkedInBy: admin._id },
    { eventId: events[4]._id, studentId: students[2]._id, status: 'attended', checkInTime: new Date(now - 10 * day), checkedInBy: admin._id },
    // Completed Entrepreneurship Seminar (attended)
    { eventId: events[7]._id, studentId: students[0]._id, status: 'attended', checkInTime: new Date(now - 5 * day), checkedInBy: admin._id },
    { eventId: events[7]._id, studentId: students[3]._id, status: 'attended', checkInTime: new Date(now - 5 * day), checkedInBy: admin._id },
    // Upcoming Hackathon 2027 (registered)
    { eventId: events[0]._id, studentId: students[0]._id, status: 'registered' },
    { eventId: events[0]._id, studentId: students[1]._id, status: 'registered' },
    { eventId: events[0]._id, studentId: students[4]._id, status: 'registered' },
    // Upcoming AI Workshop (registered)
    { eventId: events[1]._id, studentId: students[0]._id, status: 'registered' },
    { eventId: events[1]._id, studentId: students[3]._id, status: 'registered' },
  ];

  await Registration.insertMany(
    regsToCreate.map((r) => ({ ...r, ticketId: makeTicket(), registeredAt: new Date(now - 12 * day) }))
  );

  // Sync registeredCount on each event
  for (const ev of events) {
    const count = regsToCreate.filter((r) => String(r.eventId) === String(ev._id)).length;
    await Event.findByIdAndUpdate(ev._id, { registeredCount: count });
  }

  // 7. Sample announcements & notifications
  await Announcement.create({
    eventId: events[0]._id,
    title: 'Team Formation Guidelines Released',
    message: 'Teams of 2 to 4 members are allowed for Hackathon 2027. Bring your college ID card and laptop charger.',
    createdBy: admin._id,
  });

  await Notification.insertMany([
    {
      userId: students[0]._id,
      eventId: events[0]._id,
      title: 'Team Formation Guidelines Released',
      message: 'Teams of 2 to 4 members are allowed for Hackathon 2027. Bring your college ID card and laptop charger.',
      type: 'announcement',
      isRead: false,
    },
    {
      userId: students[0]._id,
      eventId: events[1]._id,
      title: 'Registration Confirmed',
      message: 'You are registered for AI and Machine Learning Workshop. Please arrive 15 minutes early for QR check-in.',
      type: 'registration',
      isRead: true,
    },
    {
      userId: students[1]._id,
      eventId: events[0]._id,
      title: 'Welcome to Hackathon 2027!',
      message: 'Your seat is confirmed. Stay tuned for mentor schedules and problem statements.',
      type: 'announcement',
      isRead: false,
    },
  ]);

  // 8. Sample feedback for completed events
  await Feedback.insertMany([
    {
      eventId: events[4]._id,
      studentId: students[0]._id,
      rating: 5,
      comment: 'Fantastic hands-on session! Built a full MERN app from scratch.',
    },
    {
      eventId: events[4]._id,
      studentId: students[1]._id,
      rating: 4,
      comment: 'Very clear explanations and helpful mentors throughout.',
    },
    {
      eventId: events[7]._id,
      studentId: students[3]._id,
      rating: 5,
      comment: 'Inspiring talk from the founders. Loved the Q&A session.',
    },
  ]);

  await Event.findByIdAndUpdate(events[4]._id, { averageRating: 4.5, ratingsCount: 2 });
  await Event.findByIdAndUpdate(events[7]._id, { averageRating: 5, ratingsCount: 1 });

  console.log('Seed completed successfully!');
  console.log(`Admin Login: ${env.adminSeed.email} / ${env.adminSeed.password}`);
  console.log('Student Login: aarav@student.edu / Password@123');
  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
