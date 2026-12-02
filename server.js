const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const crypto = require('crypto');
require('dotenv').config();

const app = express();
const PORT = process.argv.includes('--dev')
  ? (process.env.DEV_API_PORT || 3001)
  : (process.env.PORT || 3000);
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/studentKnowledgeHub';
const JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');

const defaultNotes = [
  {
    subject: 'Web Development',
    title: 'HTML & CSS Basics',
    summary: 'Learn the fundamentals of HTML, CSS and webpage structure.',
    author: 'Rahul',
    likes: 12,
    content: 'HTML gives every webpage structure. Tags such as header, section, article, and button help organize content clearly. CSS then styles those elements with colors, spacing, typography, and layouts. A complete beginner note should explain box model, margins, padding, classes, selectors, and responsive design. Practicing with real examples helps you connect theory with building clean web pages.',
    topics: ['HTML structure and semantic tags', 'CSS selectors, colors and spacing', 'Flexbox and layout design', 'Mobile-first responsive styling', 'Working with forms and buttons']
  },
  {
    subject: 'JavaScript',
    title: 'JavaScript Fundamentals',
    summary: 'Variables, functions, arrays, objects and DOM manipulation.',
    author: 'Priya',
    likes: 18,
    content: 'JavaScript is the scripting language that makes web pages interactive. Use variables to store values, functions to organize code, and arrays or objects to manage data efficiently. With the DOM API, you can access page elements, listen for user actions, and update content without reloading the page. Understanding events, loops, scope, and asynchronous code is essential for building dynamic applications.',
    topics: ['Variables and data types', 'Functions and scope', 'Arrays and objects', 'DOM events and manipulation', 'Async JavaScript and APIs']
  },
  {
    subject: 'Database',
    title: 'MongoDB Notes',
    summary: 'Introduction to MongoDB, collections, documents and queries.',
    author: 'Arjun',
    likes: 10,
    content: 'MongoDB stores data in collections of flexible JSON-like documents. Each document can have different fields, which makes it a good fit for applications that evolve quickly. Common operations include inserting documents, finding matching records, updating fields, and deleting entries. Indexes help speed up searches, while schema design decides how related data is grouped and queried in practical projects.',
    topics: ['Collections and documents', 'CRUD operations', 'Querying and filtering', 'Schema design', 'Indexes and performance']
  },
  {
    subject: 'Cloud Computing',
    title: 'Cloud Computing Basics',
    summary: 'Learn cloud services, virtualization, deployment models and SaaS.',
    author: 'Sneha',
    likes: 15,
    content: 'Cloud computing delivers computing services such as storage, networking, databases, and software over the Internet. Providers offer IaaS, PaaS, and SaaS depending on how much infrastructure or application management the user needs. Virtualization allows multiple workloads to run on a single hardware resource, making cloud systems scalable and cost-efficient. Security, backups, and resource monitoring are important when deploying applications in the cloud.',
    topics: ['Virtualization basics', 'IaaS, PaaS and SaaS', 'Cloud deployment models', 'Security and identity', 'Real-world cloud use cases']
  }
];

const defaultQuestions = [
  {
    id: 'q-1',
    studentName: 'Rahul',
    question: 'What is the difference between HTML and CSS?',
    answers: [
      'HTML gives the page structure while CSS controls the design and layout.'
    ],
    createdAt: new Date().toISOString()
  },
  {
    id: 'q-2',
    studentName: 'Priya',
    question: 'What is MongoDB used for?',
    answers: [
      'MongoDB is used for storing JSON-like documents and building scalable apps.'
    ],
    createdAt: new Date().toISOString()
  }
];

function createId(prefix = 'item') {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) {
    return false;
  }

  const [salt, hash] = storedHash.split(':');
  if (!salt || !hash) {
    return false;
  }

  const derived = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');

  try {
    return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(derived, 'hex'));
  } catch (error) {
    return false;
  }
}

function signToken(payload) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${signature}`;
}

function verifyToken(token) {
  if (!token) {
    return null;
  }

  const parts = token.split('.');
  if (parts.length !== 3) {
    return null;
  }

  const [header, payloadPart, signature] = parts;
  const expectedSignature = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${payloadPart}`).digest('base64url');

  try {
    if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))) {
      return null;
    }
  } catch (error) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(payloadPart, 'base64url').toString('utf8'));
    if (payload.exp && Date.now() > payload.exp) {
      return null;
    }
    return payload;
  } catch (error) {
    return null;
  }
}

function getTokenFromRequest(req) {
  const headerValue = req.headers.authorization || '';
  const match = headerValue.match(/^Bearer\s+(.+)$/i);
  return match ? match[1] : (req.headers['x-auth-token'] || null);
}

function requireAuth(req, res, next) {
  const token = getTokenFromRequest(req);
  const payload = verifyToken(token);

  if (!payload) {
    return res.status(401).json({ message: 'Authentication required.' });
  }

  req.user = payload;
  next();
}

function requireAdmin(req, res, next) {
  requireAuth(req, res, async () => {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        message: 'Admin access required.'
      });
    }

    try {
      const adminId = String(req.user.id || '');
      const adminExists = mongoose.connection.readyState === 1
        ? Boolean(adminId && await Admin.exists({ _id: adminId }))
        : inMemoryAdmins.some((admin) => String(admin._id || admin.id) === adminId);

      if (!adminExists) {
        return res.status(401).json({ message: 'Admin account no longer exists.' });
      }

      return next();
    } catch (error) {
      console.error('Error validating admin account:', error);
      return res.status(500).json({ message: 'Failed to validate admin account.' });
    }
  });
}

const noteSchema = new mongoose.Schema({
  subject: String,
  title: String,
  summary: String,
  author: String,
  likes: Number,
  content: String,
  topics: [String]
}, {
  timestamps: true
});

const questionSchema = new mongoose.Schema({
  studentName: String,
  question: String,
  answers: [String],
  createdAt: { type: Date, default: Date.now }
}, {
  timestamps: true
});

const studentSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  passwordHash: String,
  department: String,
  bio: String,
  createdAt: { type: Date, default: Date.now }
}, {
  timestamps: true
});

const adminSchema = new mongoose.Schema({
  _id: String,
  name: String,
  email: { type: String, unique: true },
  passwordHash: String,
  createdAt: { type: Date, default: Date.now }
});

const commentSchema = new mongoose.Schema({
  noteId: String,
  questionId: String,
  authorName: String,
  authorEmail: String,
  text: String,
  createdAt: { type: Date, default: Date.now }
}, {
  timestamps: true
});

const Note = mongoose.model('Note', noteSchema);
const Question = mongoose.model('Question', questionSchema);
const User = mongoose.model('Student', studentSchema);
const Admin = mongoose.model('Admin', adminSchema);
const Comment = mongoose.model('Comment', commentSchema);

let inMemoryNotes = defaultNotes.map((note) => ({ ...note, id: note.id || createId('note') }));
let inMemoryQuestions = defaultQuestions.map((question) => ({ ...question, answers: question.answers || [], id: question.id || createId('q') }));
let inMemoryStudents = [];
let inMemoryAdmins = [];
let inMemoryComments = [];

function normalizeNote(note) {
  return {
    id: note.id || note._id || createId('note'),
    subject: note.subject || 'General',
    title: note.title || 'Untitled Note',
    summary: note.summary || '',
    author: note.author || 'Student',
    likes: Number(note.likes) || 0,
    content: note.content || note.summary || '',
    topics: Array.isArray(note.topics) ? note.topics : [],
    createdAt: note.createdAt || new Date().toISOString(),
    updatedAt: note.updatedAt || new Date().toISOString()
  };
}

function normalizeQuestion(question) {
  return {
    id: question.id || question._id || createId('q'),
    studentName: question.studentName || 'Anonymous',
    question: question.question || '',
    answers: Array.isArray(question.answers) ? question.answers : [],
    createdAt: question.createdAt || new Date().toISOString()
  };
}

function normalizeStudent(student) {
  return {
    id: student.id || student._id || createId('user'),
    name: student.name || 'Student',
    email: student.email || '',
    department: student.department || 'General',
    bio: student.bio || '',
    createdAt: student.createdAt || new Date().toISOString()
  };
}

function normalizeComment(comment) {
  return {
    id: comment.id || comment._id || createId('comment'),
    noteId: comment.noteId || null,
    questionId: comment.questionId || null,
    authorName: comment.authorName || 'Student',
    authorEmail: comment.authorEmail || '',
    text: comment.text || '',
    createdAt: comment.createdAt || new Date().toISOString()
  };
}

async function connectToDatabase() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ MongoDB connected successfully');

    const existingNotes = await Note.find({}).lean();
    if (existingNotes.length === 0) {
      await Note.insertMany(defaultNotes.map(normalizeNote));
      console.log('✅ Seed notes inserted into MongoDB');
    }

    const existingQuestions = await Question.find({}).lean();
    if (existingQuestions.length === 0) {
      await Question.insertMany(defaultQuestions.map(normalizeQuestion));
      console.log('✅ Seed questions inserted into MongoDB');
    }

    await User.deleteOne({ name: 'Demo Student', email: 'demo@studenthub.com' });
  } catch (error) {
    console.warn('⚠️ MongoDB not available, continuing in fallback mode:', error.message);
  }
}

function getNotesFromSource() {
  if (mongoose.connection.readyState === 1) {
    return Note.find({}).sort({ createdAt: -1 }).lean();
  }

  return Promise.resolve(inMemoryNotes);
}

function getUserFromSourceByEmail(email) {
  if (mongoose.connection.readyState === 1) {
    return User.findOne({ email: String(email).trim().toLowerCase() }).lean();
  }

  return Promise.resolve(inMemoryStudents.find((student) => student.email.toLowerCase() === String(email).trim().toLowerCase()));
}

function getUserFromSourceById(id) {
  if (mongoose.connection.readyState === 1) {
    return User.findById(id).lean();
  }

  return Promise.resolve(inMemoryStudents.find((student) => String(student.id) === String(id)) || null);
}

async function getAdminFromSourceByEmail(email) {
  const normalizedEmail = String(email || '').trim().toLowerCase();

  if (mongoose.connection.readyState === 1) {
    return Admin.findOne({ email: normalizedEmail }).lean();
  }

  return Promise.resolve(inMemoryAdmins.find((account) => String(account.email || '').trim().toLowerCase() === normalizedEmail) || null);
}

async function createAdminRecord(adminData) {
  if (mongoose.connection.readyState === 1) {
    const createdAdmin = await Admin.create({ _id: createId('admin'), ...adminData });
    return createdAdmin.toObject ? createdAdmin.toObject() : createdAdmin;
  }

  const createdAdmin = { id: createId('admin'), ...adminData };
  inMemoryAdmins.push(createdAdmin);
  return createdAdmin;
}

app.use(express.json());
const frontendDist = path.join(__dirname, 'dist');
app.use(express.static(frontendDist));

app.get('/api/health', async (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  const counts = connected
    ? await Promise.all([Note.countDocuments(), Question.countDocuments(), User.countDocuments()])
    : [inMemoryNotes.length, inMemoryQuestions.length, inMemoryStudents.length];

  res.json({
    status: 'ok',
    database: connected ? 'connected' : 'fallback',
    notesCount: counts[0],
    questionsCount: counts[1],
    studentsCount: counts[2]
  });
});

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, department, bio } = req.body;

  const trimmedName = String(name || '').trim();
  const trimmedEmail = String(email).trim().toLowerCase();
  const submittedPassword = String(password || '');

  if (!trimmedName || !trimmedEmail || !submittedPassword) {
    return res.status(400).json({ message: 'Name, email and password are required.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    return res.status(400).json({ message: 'Enter a valid email address.' });
  }
  if (submittedPassword.length < 8) {
    return res.status(400).json({ message: 'Password must be at least 8 characters.' });
  }

  try {
    const existingUser = await getUserFromSourceByEmail(trimmedEmail);
    if (existingUser) {
      return res.status(409).json({ message: 'A user with this email already exists.' });
    }

    const userData = {
      id: createId('user'),
      name: trimmedName,
      email: trimmedEmail,
      passwordHash: hashPassword(submittedPassword),
      department: department || 'General',
      bio: bio || ''
    };

    if (mongoose.connection.readyState === 1) {
      const createdUser = await User.create({
        name: userData.name,
        email: userData.email,
        passwordHash: userData.passwordHash,
        department: userData.department,
        bio: userData.bio
      });

      const token = signToken({
        id: String(createdUser._id),
        name: createdUser.name,
        email: createdUser.email,
        exp: Date.now() + (7 * 24 * 60 * 60 * 1000)
      });

      return res.status(201).json({
        message: 'Registration successful.',
        token,
        user: normalizeStudent(createdUser.toObject())
      });
    }

    inMemoryStudents.unshift(userData);
    const token = signToken({
      id: userData.id,
      name: userData.name,
      email: userData.email,
      exp: Date.now() + (7 * 24 * 60 * 60 * 1000)
    });

    return res.status(201).json({
      message: 'Registration successful.',
      token,
      user: normalizeStudent(userData)
    });
  } catch (error) {
    console.error('Error registering user:', error);
    return res.status(500).json({ message: 'Failed to register user.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const normalizedPassword = String(password);

  try {
    const user = await getUserFromSourceByEmail(normalizedEmail);
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const storedHash = user.passwordHash || '';
    if (!verifyPassword(normalizedPassword, storedHash)) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const userId = user.id || String(user._id);
    const token = signToken({
      id: userId,
      name: user.name,
      email: user.email,
      exp: Date.now() + (7 * 24 * 60 * 60 * 1000)
    });

    return res.json({
      message: 'Login successful.',
      token,
      user: normalizeStudent(user)
    });
  } catch (error) {
    console.error('Error logging in user:', error);
    return res.status(500).json({ message: 'Failed to login user.' });
  }
});

app.get('/api/auth/me', requireAuth, async (req, res) => {
  try {
    const user = await getUserFromSourceById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    return res.json({ user: normalizeStudent(user) });
  } catch (error) {
    console.error('Error fetching current user:', error);
    return res.status(500).json({ message: 'Failed to fetch current user.' });
  }
});

app.get('/api/admin/setup-status', async (req, res) => {
  try {
    const configured = mongoose.connection.readyState === 1
      ? Boolean(await Admin.exists({}))
      : inMemoryAdmins.length > 0;
    return res.json({ setupRequired: !configured });
  } catch (error) {
    console.error('Error checking admin setup:', error);
    return res.status(500).json({ message: 'Failed to check admin setup.' });
  }
});

app.post('/api/admin/setup', async (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email and password are required.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: 'Enter a valid email address.' });
  }
  if (password.length < 8) {
    return res.status(400).json({ message: 'Password must be at least 8 characters.' });
  }

  try {
    const admin = {
      name,
      email,
      passwordHash: hashPassword(password)
    };

    const existingAdmin = await getAdminFromSourceByEmail(email);
    if (existingAdmin) {
      return res.status(409).json({ message: 'Admin setup has already been completed.' });
    }

    const createdAdmin = await createAdminRecord(admin);

    const token = signToken({
      id: String(createdAdmin._id || createdAdmin.id || 'admin'),
      name,
      email,
      role: 'admin',
      exp: Date.now() + 60 * 60 * 1000
    });
    return res.status(201).json({
      message: 'Admin account created.',
      token,
      user: { name, email, role: 'admin' }
    });
  } catch (error) {
    console.error('Error creating admin account:', error);
    return res.status(500).json({ message: 'Failed to create admin account.' });
  }
});

app.post('/api/admin/login', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  try {
    const admin = await getAdminFromSourceByEmail(email);
    if (!admin) {
      return res.status(409).json({ message: 'Create the admin account before signing in.' });
    }
    if (!verifyPassword(password, admin.passwordHash)) {
      return res.status(401).json({ message: 'Invalid admin email or password.' });
    }

    const token = signToken({
      id: String(admin._id || admin.id),
      name: admin.name,
      email: admin.email,
      role: 'admin',
      exp: Date.now() + 60 * 60 * 1000
    });

    return res.json({
      message: 'Admin login successful.',
      token,
      user: { name: admin.name, email: admin.email, role: 'admin' }
    });
  } catch (error) {
    console.error('Error logging in admin:', error);
    return res.status(500).json({ message: 'Failed to login admin.' });
  }
});

app.post('/api/admin/accounts', requireAdmin, async (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email and password are required.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: 'Enter a valid email address.' });
  }
  if (password.length < 8) {
    return res.status(400).json({ message: 'Password must be at least 8 characters.' });
  }

  try {
    const admin = {
      name,
      email,
      passwordHash: hashPassword(password)
    };

    const existingAdmin = await getAdminFromSourceByEmail(email);
    if (existingAdmin) {
      return res.status(409).json({ message: 'An admin account with this email already exists.' });
    }

    const createdAdmin = await createAdminRecord(admin);

    return res.status(201).json({
      message: 'Admin account created.',
      user: { name: createdAdmin.name, email: createdAdmin.email, role: 'admin' }
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'An admin account with this email already exists.' });
    }
    console.error('Error creating additional admin account:', error);
    return res.status(500).json({ message: 'Failed to create admin account.' });
  }
});

app.get('/api/admin/content', requireAdmin, async (req, res) => {
  try {
    const [notes, questions] = await Promise.all([
      getNotesFromSource(),
      mongoose.connection.readyState === 1
        ? Question.find({}).sort({ createdAt: -1 }).lean()
        : Promise.resolve(inMemoryQuestions)
    ]);

    return res.json({
      notes: notes.map(normalizeNote),
      questions: questions.map(normalizeQuestion)
    });
  } catch (error) {
    console.error('Error fetching admin content:', error);
    return res.status(500).json({ message: 'Failed to fetch admin content.' });
  }
});

app.post('/api/admin/notes', requireAdmin, async (req, res) => {
  const { subject, title, summary, author, content, topics } = req.body;

  if (!subject || !title || !summary || !author) {
    return res.status(400).json({ message: 'Subject, title, summary and author are required.' });
  }

  if (topics !== undefined && !Array.isArray(topics)) {
    return res.status(400).json({ message: 'Topics must be an array.' });
  }

  const newNote = normalizeNote({
    subject: String(subject).trim(),
    title: String(title).trim(),
    summary: String(summary).trim(),
    author: String(author).trim(),
    content: String(content || summary).trim(),
    topics: topics || []
  });

  try {
    if (mongoose.connection.readyState === 1) {
      const savedNote = await Note.create(newNote);
      return res.status(201).json(normalizeNote(savedNote.toObject()));
    }

    inMemoryNotes.unshift(newNote);
    return res.status(201).json(newNote);
  } catch (error) {
    console.error('Error creating admin note:', error);
    return res.status(500).json({ message: 'Failed to create note.' });
  }
});

app.get('/api/notes', async (req, res) => {
  const { subject, search } = req.query;

  try {
    let notes = await getNotesFromSource();

    if (subject) {
      notes = notes.filter((note) => note.subject === subject);
    }

    if (search) {
      const value = String(search).toLowerCase();
      notes = notes.filter((note) => {
        const haystack = `${note.title} ${note.summary} ${note.author} ${note.subject} ${note.content}`.toLowerCase();
        return haystack.includes(value);
      });
    }

    return res.json(notes.map(normalizeNote));
  } catch (error) {
    console.error('Error fetching notes:', error);
    return res.status(500).json({ message: 'Failed to fetch notes' });
  }
});

app.get('/api/notes/summary', async (req, res) => {
  try {
    const notes = await getNotesFromSource();
    const summary = notes.reduce((acc, note) => {
      const key = note.subject || 'General';
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});

    const topSubject = Object.entries(summary).sort((a, b) => b[1] - a[1])[0] || ['General', 0];

    return res.json({
      totalNotes: notes.length,
      subjectBreakdown: summary,
      topSubject
    });
  } catch (error) {
    console.error('Error generating note summary:', error);
    return res.status(500).json({ message: 'Failed to calculate summary' });
  }
});

app.get('/api/notes/:id', async (req, res) => {
  try {
    const notes = await getNotesFromSource();
    const note = notes.find((item) => String(item.id || item._id) === String(req.params.id));

    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    return res.json(normalizeNote(note));
  } catch (error) {
    console.error('Error fetching note by id:', error);
    return res.status(500).json({ message: 'Failed to fetch note' });
  }
});

app.post('/api/notes', async (req, res) => {
  const { subject, title, summary, author, likes, content, topics } = req.body;

  if (!subject || !title || !summary || !author) {
    return res.status(400).json({ message: 'Subject, title, summary and author are required.' });
  }

  const newNote = normalizeNote({
    subject,
    title,
    summary,
    author,
    likes: likes || 0,
    content: content || summary,
    topics: topics || []
  });

  try {
    if (mongoose.connection.readyState === 1) {
      const savedNote = await Note.create(newNote);
      return res.status(201).json(normalizeNote(savedNote.toObject ? savedNote.toObject() : savedNote));
    }

    inMemoryNotes.unshift(newNote);
    return res.status(201).json(newNote);
  } catch (error) {
    console.error('Error creating note:', error);
    return res.status(500).json({ message: 'Failed to create note' });
  }
});

app.put('/api/notes/:id', requireAdmin, async (req, res) => {
  const allowedFields = ['subject', 'title', 'summary', 'author', 'likes', 'content', 'topics'];
  const updates = Object.fromEntries(
    allowedFields
      .filter((field) => Object.prototype.hasOwnProperty.call(req.body, field))
      .map((field) => [field, req.body[field]])
  );

  if (updates.topics !== undefined && !Array.isArray(updates.topics)) {
    return res.status(400).json({ message: 'Topics must be an array.' });
  }

  try {
    if (mongoose.connection.readyState === 1) {
      const updatedNote = await Note.findByIdAndUpdate(
        req.params.id,
        updates,
        { new: true, runValidators: true }
      );

      if (!updatedNote) {
        return res.status(404).json({ message: 'Note not found' });
      }

      return res.json(normalizeNote(updatedNote.toObject()));
    }

    const noteIndex = inMemoryNotes.findIndex((note) => String(note.id) === String(req.params.id));
    if (noteIndex === -1) {
      return res.status(404).json({ message: 'Note not found' });
    }

    const updated = normalizeNote({
      ...inMemoryNotes[noteIndex],
      ...updates,
      likes: updates.likes !== undefined ? Number(updates.likes) : inMemoryNotes[noteIndex].likes
    });

    inMemoryNotes[noteIndex] = updated;
    return res.json(updated);
  } catch (error) {
    console.error('Error updating note:', error);
    return res.status(500).json({ message: 'Failed to update note' });
  }
});

app.delete('/api/notes/:id', requireAdmin, async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const deletedNote = await Note.findByIdAndDelete(req.params.id);
      if (!deletedNote) {
        return res.status(404).json({ message: 'Note not found' });
      }
      return res.json({ message: 'Note deleted successfully' });
    }

    const noteIndex = inMemoryNotes.findIndex((note) => String(note.id) === String(req.params.id));
    if (noteIndex === -1) {
      return res.status(404).json({ message: 'Note not found' });
    }

    inMemoryNotes.splice(noteIndex, 1);
    return res.json({ message: 'Note deleted successfully' });
  } catch (error) {
    console.error('Error deleting note:', error);
    return res.status(500).json({ message: 'Failed to delete note' });
  }
});

app.patch('/api/notes/:id/like', async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const targetNote = await Note.findById(req.params.id);
      if (!targetNote) {
        return res.status(404).json({ message: 'Note not found' });
      }

      targetNote.likes = Number(targetNote.likes || 0) + 1;
      await targetNote.save();
      return res.json(normalizeNote(targetNote.toObject()));
    }

    const noteIndex = inMemoryNotes.findIndex((note) => String(note.id) === String(req.params.id));
    if (noteIndex === -1) {
      return res.status(404).json({ message: 'Note not found' });
    }

    inMemoryNotes[noteIndex].likes = Number(inMemoryNotes[noteIndex].likes || 0) + 1;
    return res.json(inMemoryNotes[noteIndex]);
  } catch (error) {
    console.error('Error liking note:', error);
    return res.status(500).json({ message: 'Failed to like note' });
  }
});

app.get('/api/notes/:id/comments', async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const comments = await Comment.find({ noteId: req.params.id }).sort({ createdAt: -1 }).lean();
      return res.json(comments.map(normalizeComment));
    }

    const comments = inMemoryComments.filter((comment) => String(comment.noteId) === String(req.params.id));
    return res.json(comments.map(normalizeComment));
  } catch (error) {
    console.error('Error fetching note comments:', error);
    return res.status(500).json({ message: 'Failed to fetch comments' });
  }
});

app.post('/api/notes/:id/comments', requireAuth, async (req, res) => {
  const { text } = req.body;

  if (!text || !String(text).trim()) {
    return res.status(400).json({ message: 'Comment text is required.' });
  }

  try {
    const comment = {
      noteId: req.params.id,
      authorName: req.user.name,
      authorEmail: req.user.email,
      text: String(text).trim()
    };

    if (mongoose.connection.readyState === 1) {
      const savedComment = await Comment.create(comment);
      return res.status(201).json(normalizeComment(savedComment.toObject ? savedComment.toObject() : savedComment));
    }

    inMemoryComments.unshift({ ...comment, id: createId('comment') });
    return res.status(201).json(normalizeComment(inMemoryComments[0]));
  } catch (error) {
    console.error('Error creating note comment:', error);
    return res.status(500).json({ message: 'Failed to add comment.' });
  }
});

app.get('/api/questions', async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const questions = await Question.find({}).sort({ createdAt: -1 }).lean();
      return res.json(questions.map(normalizeQuestion));
    }

    return res.json(inMemoryQuestions.map(normalizeQuestion));
  } catch (error) {
    console.error('Error fetching questions:', error);
    return res.status(500).json({ message: 'Failed to fetch questions' });
  }
});

app.post('/api/questions', async (req, res) => {
  const { studentName, question } = req.body;

  if (!studentName || !question) {
    return res.status(400).json({ message: 'Student name and question are required.' });
  }

  const newQuestion = normalizeQuestion({
    studentName,
    question,
    answers: []
  });

  try {
    if (mongoose.connection.readyState === 1) {
      const savedQuestion = await Question.create(newQuestion);
      return res.status(201).json(normalizeQuestion(savedQuestion.toObject ? savedQuestion.toObject() : savedQuestion));
    }

    inMemoryQuestions.unshift(newQuestion);
    return res.status(201).json(newQuestion);
  } catch (error) {
    console.error('Error creating question:', error);
    return res.status(500).json({ message: 'Failed to create question' });
  }
});

app.post('/api/admin/questions', requireAdmin, async (req, res) => {
  const studentName = String(req.body.studentName || '').trim();
  const questionText = String(req.body.question || '').trim();
  const answers = req.body.answers === undefined ? [] : req.body.answers;

  if (!studentName || !questionText) {
    return res.status(400).json({ message: 'Student name and question are required.' });
  }

  if (!Array.isArray(answers) || answers.some((answer) => typeof answer !== 'string')) {
    return res.status(400).json({ message: 'Answers must be an array of text.' });
  }

  const newQuestion = normalizeQuestion({ studentName, question: questionText, answers });

  try {
    if (mongoose.connection.readyState === 1) {
      const savedQuestion = await Question.create(newQuestion);
      return res.status(201).json(normalizeQuestion(savedQuestion.toObject()));
    }

    inMemoryQuestions.unshift(newQuestion);
    return res.status(201).json(newQuestion);
  } catch (error) {
    console.error('Error creating admin question:', error);
    return res.status(500).json({ message: 'Failed to create question.' });
  }
});

app.put('/api/questions/:id', requireAdmin, async (req, res) => {
  const updates = {};
  if (Object.prototype.hasOwnProperty.call(req.body, 'studentName')) {
    updates.studentName = String(req.body.studentName).trim();
  }
  if (Object.prototype.hasOwnProperty.call(req.body, 'question')) {
    updates.question = String(req.body.question).trim();
  }
  if (Object.prototype.hasOwnProperty.call(req.body, 'answers')) {
    if (!Array.isArray(req.body.answers) || req.body.answers.some((answer) => typeof answer !== 'string')) {
      return res.status(400).json({ message: 'Answers must be an array of text.' });
    }
    updates.answers = req.body.answers;
  }

  try {
    if (mongoose.connection.readyState === 1) {
      const updatedQuestion = await Question.findByIdAndUpdate(
        req.params.id,
        updates,
        { new: true, runValidators: true }
      );

      if (!updatedQuestion) {
        return res.status(404).json({ message: 'Question not found.' });
      }

      return res.json(normalizeQuestion(updatedQuestion.toObject()));
    }

    const questionIndex = inMemoryQuestions.findIndex((question) => String(question.id) === String(req.params.id));
    if (questionIndex === -1) {
      return res.status(404).json({ message: 'Question not found.' });
    }

    inMemoryQuestions[questionIndex] = normalizeQuestion({
      ...inMemoryQuestions[questionIndex],
      ...updates
    });
    return res.json(inMemoryQuestions[questionIndex]);
  } catch (error) {
    console.error('Error updating admin question:', error);
    return res.status(500).json({ message: 'Failed to update question.' });
  }
});

app.delete('/api/questions/:id', requireAdmin, async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const deletedQuestion = await Question.findByIdAndDelete(req.params.id);
      if (!deletedQuestion) {
        return res.status(404).json({ message: 'Question not found.' });
      }
      return res.json({ message: 'Question deleted successfully.' });
    }

    const questionIndex = inMemoryQuestions.findIndex((question) => String(question.id) === String(req.params.id));
    if (questionIndex === -1) {
      return res.status(404).json({ message: 'Question not found.' });
    }

    inMemoryQuestions.splice(questionIndex, 1);
    return res.json({ message: 'Question deleted successfully.' });
  } catch (error) {
    console.error('Error deleting admin question:', error);
    return res.status(500).json({ message: 'Failed to delete question.' });
  }
});

app.post('/api/questions/:id/answer', requireAuth, async (req, res) => {
  const { answer } = req.body;

  if (!answer || !answer.trim()) {
    return res.status(400).json({ message: 'Answer is required.' });
  }

  try {
    if (mongoose.connection.readyState === 1) {
      const targetQuestion = await Question.findById(req.params.id);
      if (!targetQuestion) {
        return res.status(404).json({ message: 'Question not found' });
      }

      targetQuestion.answers = targetQuestion.answers || [];
      targetQuestion.answers.push(answer.trim());
      await targetQuestion.save();
      return res.json(normalizeQuestion(targetQuestion.toObject()));
    }

    const questionIndex = inMemoryQuestions.findIndex((question) => String(question.id) === String(req.params.id));
    if (questionIndex === -1) {
      return res.status(404).json({ message: 'Question not found' });
    }

    inMemoryQuestions[questionIndex].answers = inMemoryQuestions[questionIndex].answers || [];
    inMemoryQuestions[questionIndex].answers.push(answer.trim());
    return res.json(inMemoryQuestions[questionIndex]);
  } catch (error) {
    console.error('Error answering question:', error);
    return res.status(500).json({ message: 'Failed to add answer' });
  }
});

app.get('/', (req, res) => {
  res.sendFile(path.join(frontendDist, 'index.html'));
});

app.get(['/notes', '/questions', '/login', '/account', '/test', '/upload', '/admin'], (req, res) => {
  res.sendFile(path.join(frontendDist, 'index.html'));
});

app.get('*.html', (req, res) => {
  res.sendFile(path.join(frontendDist, 'index.html'));
});

function startServer() {
  return app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
}

if (require.main === module) {
  connectToDatabase();
  startServer();
}

module.exports = app;
module.exports.app = app;
module.exports.startServer = startServer;
module.exports.connectToDatabase = connectToDatabase;
