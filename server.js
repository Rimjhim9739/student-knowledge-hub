const express = require('express');
const mongoose = require('mongoose');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/studentKnowledgeHub';

const defaultNotes = [
  {
    subject: 'Web Development',
    title: 'HTML & CSS Basics',
    summary: 'Learn the fundamentals of HTML, CSS and webpage structure.',
    author: 'Rahul',
    likes: 12,
    topics: ['HTML structure and semantic tags', 'CSS selectors, colors and spacing', 'Flexbox and layout design', 'Mobile-first responsive styling', 'Working with forms and buttons']
  },
  {
    subject: 'JavaScript',
    title: 'JavaScript Fundamentals',
    summary: 'Variables, functions, arrays, objects and DOM manipulation.',
    author: 'Priya',
    likes: 18,
    topics: ['Variables and data types', 'Functions and scope', 'Arrays and objects', 'DOM events and manipulation', 'Async JavaScript and APIs']
  },
  {
    subject: 'Database',
    title: 'MongoDB Notes',
    summary: 'Introduction to MongoDB, collections, documents and queries.',
    author: 'Arjun',
    likes: 10,
    topics: ['Collections and documents', 'CRUD operations', 'Querying and filtering', 'Schema design', 'Indexes and performance']
  },
  {
    subject: 'Cloud Computing',
    title: 'Cloud Computing Basics',
    summary: 'Learn cloud services, virtualization, deployment models and SaaS.',
    author: 'Sneha',
    likes: 15,
    topics: ['Virtualization basics', 'IaaS, PaaS and SaaS', 'Cloud deployment models', 'Security and identity', 'Real-world cloud use cases']
  }
];

let inMemoryNotes = [...defaultNotes];

const noteSchema = new mongoose.Schema({
  subject: String,
  title: String,
  summary: String,
  author: String,
  likes: Number,
  topics: [String]
}, {
  timestamps: true
});

const Note = mongoose.model('Note', noteSchema);

async function connectToDatabase() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ MongoDB connected successfully');

    const existingNotes = await Note.find({}).lean();
    if (existingNotes.length === 0) {
      await Note.insertMany(defaultNotes);
      console.log('✅ Seed notes inserted into MongoDB');
    }
  } catch (error) {
    console.warn('⚠️ MongoDB not available, continuing in fallback mode:', error.message);
  }
}

app.use(express.json());
app.use(express.static(path.join(__dirname)));

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'fallback'
  });
});

app.get('/api/notes', async (req, res) => {
  const { subject } = req.query;

  try {
    if (mongoose.connection.readyState === 1) {
      const query = subject ? { subject } : {};
      const notes = await Note.find(query).sort({ createdAt: -1 }).lean();
      return res.json(notes);
    }

    const filteredNotes = subject
      ? inMemoryNotes.filter((note) => note.subject === subject)
      : inMemoryNotes;

    return res.json(filteredNotes);
  } catch (error) {
    console.error('Error fetching notes:', error);
    return res.status(500).json({ message: 'Failed to fetch notes' });
  }
});

app.post('/api/notes', async (req, res) => {
  const { subject, title, summary, author, likes, topics } = req.body;

  if (!subject || !title || !summary || !author) {
    return res.status(400).json({ message: 'Subject, title, summary and author are required.' });
  }

  const newNote = {
    subject,
    title,
    summary,
    author,
    likes: likes || 0,
    topics: topics || []
  };

  try {
    if (mongoose.connection.readyState === 1) {
      const savedNote = await Note.create(newNote);
      return res.status(201).json(savedNote);
    }

    inMemoryNotes.unshift(newNote);
    return res.status(201).json(newNote);
  } catch (error) {
    console.error('Error creating note:', error);
    return res.status(500).json({ message: 'Failed to create note' });
  }
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/notes', (req, res) => {
  res.sendFile(path.join(__dirname, 'notes.html'));
});

app.get('/questions', (req, res) => {
  res.sendFile(path.join(__dirname, 'questions.html'));
});

app.get('/upload', (req, res) => {
  res.sendFile(path.join(__dirname, 'upload.html'));
});

connectToDatabase();

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
