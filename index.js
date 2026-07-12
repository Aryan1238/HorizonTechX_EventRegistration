const express = require('express');
const mongoose = require('mongoose');

const app = express();
app.use(express.json());

// Test route check karne ke liye ki server sahi chal raha hai ya nahi
app.get('/', (req, res) => {
  res.send('Event Registration Backend is Running Successfully!');
});

// MongoDB Connection
const MONGO_URI = 'mongodb://localhost:27017/eventRegistration';
mongoose.connect(MONGO_URI)
  .then(() => console.log('MongoDB Connected for Event Registration...'))
  .catch(err => console.log(err));

// --- Database Models ---
const EventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  date: { type: Date, required: true },
  location: String,
  capacity: Number
});
const Event = mongoose.model('Event', EventSchema);

const RegistrationSchema = new mongoose.Schema({
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  userName: { type: String, required: true },
  userEmail: { type: String, required: true },
  registeredAt: { type: Date, default: Date.now }
});
const Registration = mongoose.model('Registration', RegistrationSchema);

// --- API Endpoints ---

// 1. New Event Create karne ki API
app.post('/api/events', async (req, res) => {
  try {
    const { title, description, date, location, capacity } = req.body;
    const newEvent = new Event({ title, description, date, location, capacity });
    const savedEvent = await newEvent.save();
    res.status(201).json(savedEvent);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Saare Events dekhne ki API
app.get('/api/events', async (req, res) => {
  try {
    const events = await Event.find();
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Kisi ek Specific Event ke details dekhne ki API
app.get('/api/events/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    res.json(event);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Event ke liye User Register karne ki API (With Capacity Check)
app.post('/api/register', async (req, res) => {
  try {
    const { eventId, userName, userEmail } = req.body;

    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    const currentRegistrations = await Registration.countDocuments({ eventId });
    if (event.capacity && currentRegistrations >= event.capacity) {
      return res.status(400).json({ message: 'Event is already full!' });
    }

    const newRegistration = new Registration({ eventId, userName, userEmail });
    const savedRegistration = await newRegistration.save();
    res.status(201).json(savedRegistration);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5. Kisi specific event ke saare registered users dekhne ki API
app.get('/api/events/:id/registrations', async (req, res) => {
  try {
    const registrations = await Registration.find({ eventId: req.params.id });
    res.json(registrations);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = 5001; // Isko alag port 5001 par chala rahe hain taaki pichla server conflict na kare
app.listen(PORT, () => console.log(`Event Server running on port ${PORT}`));