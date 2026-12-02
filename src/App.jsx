import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Alert,
  AppBar,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  LinearProgress,
  Menu,
  MenuItem,
  Snackbar,
  Stack,
  TextField,
  Toolbar,
  Typography
} from '@mui/material';
import {
  AddRounded,
  AdminPanelSettingsRounded,
  AutoStoriesRounded,
  CheckCircleRounded,
  CloseRounded,
  ColorLensRounded,
  DarkModeRounded,
  DashboardRounded,
  DeleteOutlineRounded,
  EditRounded,
  FavoriteRounded,
  LightModeRounded,
  LoginRounded,
  LogoutRounded,
  MenuBookRounded,
  PlayArrowRounded,
  QuestionAnswerRounded,
  RestartAltRounded,
  SaveRounded,
  SchoolRounded,
  TimerRounded,
  UploadFileRounded
} from '@mui/icons-material';
import { Link, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom';

const AUTH_TOKEN = 'knowledgeHubToken';
const ADMIN_TOKEN = 'knowledgeHubAdminToken';
const ADMIN_NAME = 'knowledgeHubAdminName';
const STUDENT_NAME = 'knowledgeHubStudent';
const REMEMBERED_ACCOUNT = 'knowledgeHubRememberedAccount';
const TASKS_KEY = 'knowledgeHubTasks';
const STREAK_KEY = 'knowledgeHubStudyStreak';
const FOCUS_TOPIC_KEY = 'knowledgeHubFocusTopic';

function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function readStudyStreak() {
  try {
    const saved = JSON.parse(localStorage.getItem(STREAK_KEY) || '{}');
    if (Number.isInteger(saved.days) && saved.days > 0 && typeof saved.lastStudyDate === 'string') {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      if ([getLocalDateKey(), getLocalDateKey(yesterday)].includes(saved.lastStudyDate)) return saved;
      return { ...saved, days: 0 };
    }
  } catch {
    // Ignore an invalid saved value and start with a clean streak.
  }
  return { days: 0, lastStudyDate: '' };
}

function recordStudyDay() {
  const current = readStudyStreak();
  const today = getLocalDateKey();
  if (current.lastStudyDate === today) return current;

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const next = {
    days: current.lastStudyDate === getLocalDateKey(yesterday) ? current.days + 1 : 1,
    lastStudyDate: today
  };
  localStorage.setItem(STREAK_KEY, JSON.stringify(next));
  return next;
}

function getRememberedAccount() {
  try {
    const account = JSON.parse(localStorage.getItem(REMEMBERED_ACCOUNT) || '{}');
    return {
      name: typeof account.name === 'string' ? account.name : '',
      email: typeof account.email === 'string' ? account.email : ''
    };
  } catch {
    return { name: '', email: '' };
  }
}

const topics = [
  { name: 'HTML', color: '#ff9c66', icon: '🧱' },
  { name: 'CSS', color: '#8274f5', icon: '🎨' },
  { name: 'JavaScript', color: '#29b994', icon: '⚡' },
  { name: 'Database', color: '#ed75a8', icon: '🗃️' }
];

const quizQuestions = [
  { text: 'What is the main purpose of semantic HTML?', options: ['To make pages faster', 'To structure content meaningfully', 'To connect with database', 'To create animations'], answer: 1 },
  { text: 'Which JavaScript feature handles clicks and keypresses?', options: ['Variables', 'Functions', 'Event listeners', 'Arrays'], answer: 2 },
  { text: 'MongoDB stores data primarily as…', options: ['Tables', 'Documents', 'Files', 'XML tags'], answer: 1 },
  { text: 'Which cloud model provides ready-made software online?', options: ['IaaS', 'PaaS', 'SaaS', 'LAN'], answer: 2 }
];

async function api(path, options = {}) {
  const headers = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...options.headers
  };

  const method = String(options.method || 'GET').toUpperCase();
  const isAdminChange = path.startsWith('/api/admin/') ||
    ((path.startsWith('/api/notes/') || path.startsWith('/api/questions/')) &&
      (method === 'PUT' || method === 'DELETE'));

  const token = isAdminChange
    ? localStorage.getItem(ADMIN_TOKEN)
    : localStorage.getItem(AUTH_TOKEN);

  if (token) {
    headers.Authorization = ['Bearer', token].join(' ');
  }

  const response = await fetch(path, { ...options, headers });
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(payload.message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  return payload;
}


function PageMotion({ children }) {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.main
        key={location.pathname}
        className="page-motion"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.24, ease: 'easeOut' }}
      >
        {children}
      </motion.main>
    </AnimatePresence>
  );
}

function Header({ mode, onSelectTheme, signedIn }) {
  const [themeAnchor, setThemeAnchor] = React.useState(null);
  const name = localStorage.getItem(STUDENT_NAME) || 'Student';

  const navLinks = [
    ['Home', '/'],
    ['Notes', '/notes'],
    ['Questions', '/questions'],
    ['Practice', '/test'],
    ['Upload', '/upload'],
    ['Admin', '/admin']
  ];

  return (
    <AppBar position="sticky" elevation={0} className="topbar">
      <Container maxWidth="lg">
        <Toolbar disableGutters className="toolbar">
          <Link to="/" className="brand">
            <Avatar className="brand-mark"><SchoolRounded /></Avatar>
            <span>Knowledge<span className="brand-accent">Hub</span></span>
          </Link>
          <nav className="nav-links" aria-label="Main navigation">
            {navLinks.map(([label, to]) => (
              <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                {label}
              </NavLink>
            ))}
          </nav>
          <Stack direction="row" alignItems="center" spacing={1}>
            {signedIn && <span className="hello-user">Hi, {name}</span>}
            <IconButton aria-label="Choose appearance theme" aria-controls={themeAnchor ? 'theme-menu' : undefined} aria-haspopup="true" aria-expanded={Boolean(themeAnchor)} onClick={(event) => setThemeAnchor(event.currentTarget)} className="theme-toggle">
              <ColorLensRounded />
            </IconButton>
            <Menu id="theme-menu" anchorEl={themeAnchor} open={Boolean(themeAnchor)} onClose={() => setThemeAnchor(null)}>
              <MenuItem selected={mode === 'light'} onClick={() => { onSelectTheme('light'); setThemeAnchor(null); }}><LightModeRounded fontSize="small" sx={{ mr: 1 }} />Light</MenuItem>
              <MenuItem selected={mode === 'dark'} onClick={() => { onSelectTheme('dark'); setThemeAnchor(null); }}><DarkModeRounded fontSize="small" sx={{ mr: 1 }} />Dark</MenuItem>
            </Menu>
            <Button component={Link} to="/account" startIcon={signedIn ? <SchoolRounded /> : <LoginRounded />} className="auth-button">{signedIn ? 'Account' : 'Sign in'}</Button>
          </Stack>
        </Toolbar>
      </Container>
    </AppBar>
  );
}

function PageHeading({ eyebrow, title, subtitle, icon }) {
  return (
    <Box className="page-heading">
      <span className="heading-icon">{icon}</span>
      <Typography variant="overline" className="eyebrow">{eyebrow}</Typography>
      <Typography variant="h1">{title}</Typography>
      <Typography className="heading-subtitle">{subtitle}</Typography>
    </Box>
  );
}

function FeatureCard({ icon, title, description, to, action, tint, index }) {
  return (
    <motion.div className="motion-card" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.08 }}>
      <Card className="feature-card">
        <CardContent>
          <Avatar className="feature-icon" sx={{ bgcolor: tint }}>{icon}</Avatar>
          <Typography variant="h5">{title}</Typography>
          <Typography className="muted-copy">{description}</Typography>
          <Button component={Link} to={to} endIcon={<span aria-hidden="true">→</span>} className="text-action">{action}</Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function HomePage() {
  const [topic, setTopic] = React.useState(() => topics.find((item) => item.name === localStorage.getItem(FOCUS_TOPIC_KEY)) || topics[0]);
  const [streak, setStreak] = React.useState(readStudyStreak);
  const [remaining, setRemaining] = React.useState(25 * 60);
  const [running, setRunning] = React.useState(false);
  const [tasks, setTasks] = React.useState(() => {
    try {
      return JSON.parse(localStorage.getItem(TASKS_KEY)) || [true, true, false, false];
    } catch {
      return [true, true, false, false];
    }
  });
  const finished = tasks.filter(Boolean).length;
  const progress = Math.round((finished / tasks.length) * 100);
  const taskLabels = ['Revise HTML notes', 'Solve 2 JavaScript questions', 'Complete CSS practice', 'Read one database concept'];

  React.useEffect(() => {
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
  }, [tasks]);

  React.useEffect(() => {
    localStorage.setItem(FOCUS_TOPIC_KEY, topic.name);
  }, [topic]);

  React.useEffect(() => {
    if (!running) return undefined;
    const timerId = window.setInterval(() => setRemaining((seconds) => Math.max(seconds - 1, 0)), 1000);
    return () => window.clearInterval(timerId);
  }, [running]);

  React.useEffect(() => {
    if (remaining === 0) {
      setRunning(false);
      setStreak(recordStudyDay());
    }
  }, [remaining]);

  const updateTask = (taskIndex, complete) => {
    setTasks((current) => current.map((value, index) => index === taskIndex ? complete : value));
    if (complete) setStreak(recordStudyDay());
  };

  const time = `${String(Math.floor(remaining / 60)).padStart(2, '0')}:${String(remaining % 60).padStart(2, '0')}`;

  return (
    <Container maxWidth="lg" className="home-content">
      <section className="hero-panel">
        <div className="hero-copy">
          <Chip icon={<AutoStoriesRounded />} label="Your campus, connected" className="hero-badge" />
          <Typography variant="h1">Learn together.<br /><span>Grow further.</span></Typography>
          <Typography className="hero-description">A colorful corner of the internet to share notes, ask questions, and make your next study session count.</Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} className="hero-actions">
            <Button component={Link} to="/notes" variant="contained" size="large" endIcon={<MenuBookRounded />}>Explore notes</Button>
            <Button component={Link} to="/test" variant="outlined" size="large">Try a quick quiz</Button>
          </Stack>
          <div className="hero-social-proof"><AvatarGroup /> <span>Small steps. Shared progress.</span></div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="orbit orbit-one"></div><div className="orbit orbit-two"></div>
          <div className="hero-book">📚</div><div className="float-card float-card-top">✨ Learn something new</div>
          <div className="float-card float-card-bottom">🎯 Goal: one topic today</div>
        </div>
      </section>

      <section className="section-block">
        <div className="section-title"><div><Typography className="eyebrow">Make learning yours</Typography><Typography variant="h2">What would you like to do?</Typography></div></div>
        <div className="feature-grid">
          <FeatureCard index={0} icon={<MenuBookRounded />} title="Study notes" description="Discover bite-sized lessons and notes shared by students." to="/notes" action="Browse notes" tint="#ebe8ff" />
          <FeatureCard index={1} icon={<QuestionAnswerRounded />} title="Ask the community" description="Turn a tricky concept into a conversation and learn together." to="/questions" action="Ask a question" tint="#ffe6ef" />
          <FeatureCard index={2} icon={<UploadFileRounded />} title="Share knowledge" description="Add a useful resource and help a classmate get unstuck." to="/upload" action="Share a note" tint="#ddf8ef" />
        </div>
      </section>

      <section className="section-block dashboard-section">
        <div className="section-title"><div><Typography className="eyebrow">A little progress adds up</Typography><Typography variant="h2">Your study pulse</Typography></div><Stack direction="row" flexWrap="wrap" gap={1}><Chip label={streak.days ? `${streak.days} day${streak.days === 1 ? '' : 's'} streak` : 'Start a study streak'} icon={<span aria-hidden="true">🔥</span>} className="streak-chip" /><Chip label={`${finished}/${tasks.length} tasks done`} icon={<CheckCircleRounded />} className="progress-chip" /></Stack></div>
        <div className="dashboard-grid">
          <Card className="progress-card">
            <CardContent>
              <div className="card-topline"><Avatar className="small-icon peach">🎯</Avatar><Typography className="muted-copy">Today&apos;s goal</Typography></div>
              <Typography variant="h3">{progress}%</Typography>
              <LinearProgress variant="determinate" value={progress} className="goal-progress" />
              <Typography className="muted-copy">{finished} of {tasks.length} study tasks completed</Typography>
            </CardContent>
          </Card>
          <Card className="topic-card">
            <CardContent>
              <div className="card-topline"><Avatar className="small-icon lilac">📘</Avatar><Typography className="muted-copy">Focus subject</Typography></div>
              <div className="topic-focus-row">
                <div>
                  <Typography variant="h4">{topic.name}</Typography>
                  <Typography className="muted-copy">Pick a topic for your next focused session.</Typography>
                </div>
                <motion.div
                  key={topic.name}
                  className="topic-visual"
                  style={{ '--topic-color': topic.color }}
                  role="img"
                  aria-label={`${topic.name} focus illustration`}
                  initial={{ opacity: 0, scale: 0.75, rotate: -18 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 18 }}
                >
                  <span className="topic-visual-orbit topic-visual-orbit-one"></span>
                  <span className="topic-visual-orbit topic-visual-orbit-two"></span>
                  <span className="topic-visual-icon">{topic.icon}</span>
                  <span className="topic-visual-spark">✦</span>
                </motion.div>
              </div>
              <Stack direction="row" flexWrap="wrap" gap={1} className="topic-pills">
                {topics.map((item) => <Chip key={item.name} label={`${item.icon} ${item.name}`} onClick={() => setTopic(item)} aria-pressed={topic.name === item.name} style={{ '--topic-color': item.color }} className={`topic-chip${topic.name === item.name ? ' selected' : ''}`} />)}
              </Stack>
            </CardContent>
          </Card>
          <Card className="timer-card">
            <CardContent>
              <div className="card-topline"><Avatar className="small-icon mint"><TimerRounded /></Avatar><Typography className="muted-copy">Focus timer</Typography></div>
              <Typography variant="h3" className="timer-value">{remaining === 0 ? 'Done!' : time}</Typography>
              <Stack direction="row" spacing={1}>
                <Button variant="contained" startIcon={<PlayArrowRounded />} onClick={() => remaining === 0 ? (setRemaining(25 * 60), setRunning(true)) : setRunning((active) => !active)}>{running ? 'Pause' : remaining === 0 ? 'Again' : 'Start'}</Button>
                <Button variant="text" startIcon={<RestartAltRounded />} onClick={() => { setRunning(false); setRemaining(25 * 60); }}>Reset</Button>
              </Stack>
            </CardContent>
          </Card>
        </div>
        <Card className="tasks-card">
          <CardContent>
            <div className="section-title task-title"><div><Typography variant="h5">A few things for today</Typography><Typography className="muted-copy">Check things off as you go.</Typography></div></div>
            <div className="task-list">
              {taskLabels.map((label, index) => (
                <label className={`task-row${tasks[index] ? ' task-complete' : ''}`} key={label}>
                  <input type="checkbox" checked={tasks[index]} onChange={(event) => updateTask(index, event.target.checked)} />
                  <span>{label}</span>
                  {tasks[index] && <CheckCircleRounded className="task-check" />}
                </label>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>
    </Container>
  );
}

function AvatarGroup() {
  return <span className="avatar-group"><Avatar>R</Avatar><Avatar>P</Avatar><Avatar>A</Avatar></span>;
}

function NotesPage() {
  const [notes, setNotes] = React.useState([]);
  const [search, setSearch] = React.useState('');
  const [subject, setSubject] = React.useState('All');
  const [selected, setSelected] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState('');
  const [liked, setLiked] = React.useState({});
  const loadNotes = React.useCallback(async () => {
    setLoading(true);
    setError('');
    try { setNotes(await api('/api/notes')); } catch (err) { setError(err.message); } finally { setLoading(false); }
  }, []);

  React.useEffect(() => { loadNotes(); }, [loadNotes]);
  const subjects = ['All', ...new Set(notes.map((note) => note.subject).filter(Boolean))];
  const filtered = notes.filter((note) => {
    const searchable = `${note.title} ${note.subject} ${note.summary} ${note.author}`.toLowerCase();
    return (subject === 'All' || note.subject === subject) && searchable.includes(search.toLowerCase());
  });

  const likeNote = async (note) => {
    const id = note.id || note._id;
    try {
      const updated = await api(`/api/notes/${id}/like`, { method: 'PATCH' });
      setNotes((all) => all.map((item) => String(item.id || item._id) === String(id) ? updated : item));
      setLiked((all) => ({ ...all, [id]: true }));
    } catch (err) { setError(err.message); }
  };

  return (
    <Container maxWidth="lg" className="page-container">
      <PageHeading eyebrow="Find your next aha moment" title="Notes library" subtitle="Explore student-made notes and find the right study guide for you." icon="📚" />
      <Stack direction={{ xs: 'column', sm: 'row' }} className="notes-toolbar" spacing={1.5}>
        <TextField value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search titles, subjects, or authors..." fullWidth size="small" />
        <div className="filter-row">{subjects.map((name) => <Chip key={name} label={name} onClick={() => setSubject(name)} className={`filter-chip${subject === name ? ' selected' : ''}`} />)}</div>
      </Stack>
      {error && <Alert severity="error" className="feedback-alert">{error}</Alert>}
      {loading ? <LinearProgress /> : filtered.length === 0 ? <EmptyState title="No notes found" message="Try a different search or subject filter." /> : (
        <div className="notes-grid">
          {filtered.map((note, index) => {
            const id = note.id || note._id;
            return (
              <motion.div key={id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.04 }}>
                <Card className="note-card">
                  <CardContent>
                    <div className="note-meta"><Chip label={note.subject || 'General'} size="small" className="subject-tag" /><span>By {note.author || 'Student'}</span></div>
                    <Typography variant="h5">{note.title}</Typography>
                    <Typography className="muted-copy note-summary">{note.summary}</Typography>
                    <Divider />
                    <Stack direction="row" justifyContent="space-between" alignItems="center" className="note-actions">
                      <Button onClick={() => setSelected(note)} className="text-action">Read note <span>→</span></Button>
                      <Button onClick={() => likeNote(note)} startIcon={<FavoriteRounded />} className={liked[id] ? 'liked-button' : 'like-button'} aria-label={`Like ${note.title}`}>{Number(note.likes || 0)}</Button>
                    </Stack>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
      <Dialog open={Boolean(selected)} onClose={() => setSelected(null)} fullWidth maxWidth="sm">
        {selected && <><DialogTitle>{selected.title}<IconButton aria-label="Close" onClick={() => setSelected(null)} className="dialog-close"><CloseRounded /></IconButton></DialogTitle><DialogContent><Chip label={selected.subject} className="subject-tag" /><Typography className="muted-copy dialog-author">By {selected.author}</Typography><Typography className="dialog-content">{selected.content || selected.summary}</Typography></DialogContent></>}
      </Dialog>
    </Container>
  );
}

function QuestionsPage() {
  const [questions, setQuestions] = React.useState([]);
  const [questionText, setQuestionText] = React.useState('');
  const [answerDrafts, setAnswerDrafts] = React.useState({});
  const [answerOpen, setAnswerOpen] = React.useState({});
  const [feedback, setFeedback] = React.useState('');
  const [error, setError] = React.useState('');
  const [loading, setLoading] = React.useState(true);
  const signedIn = Boolean(localStorage.getItem(AUTH_TOKEN));

  React.useEffect(() => {
    api('/api/questions')
      .then(setQuestions)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const ask = async (event) => {
    event.preventDefault();
    const question = questionText.trim();
    if (!question) return;
    try {
      const created = await api('/api/questions', { method: 'POST', body: JSON.stringify({ studentName: localStorage.getItem(STUDENT_NAME) || 'Student', question }) });
      setQuestions((all) => [created, ...all]);
      setQuestionText('');
      setFeedback('Your question is up. The community can help!');
      setError('');
    } catch (err) { setError(err.message); }
  };

  const answer = async (item) => {
    const id = item.id || item._id;
    const text = (answerDrafts[id] || '').trim();
    if (!text) return;
    try {
      const updated = await api(`/api/questions/${id}/answer`, { method: 'POST', body: JSON.stringify({ answer: text }) });
      setQuestions((all) => all.map((question) => String(question.id || question._id) === String(id) ? updated : question));
      setAnswerDrafts((all) => ({ ...all, [id]: '' }));
      setAnswerOpen((all) => ({ ...all, [id]: false }));
      setFeedback('Thanks for sharing what you know!');
      setError('');
    } catch (err) { setError(err.message); }
  };

  return (
    <Container maxWidth="md" className="page-container">
      <PageHeading eyebrow="Curiosity belongs here" title="Questions & answers" subtitle="Ask a doubt, or share a helpful answer with another student." icon="💬" />
      <Card className="form-card"><CardContent>
        <Typography variant="h5">What are you wondering about?</Typography>
        <form onSubmit={ask} className="question-compose">
          <TextField value={questionText} onChange={(event) => setQuestionText(event.target.value)} placeholder="Type your question here..." multiline minRows={2} fullWidth />
          <div className="prompt-row">{['What is DOM?', 'How does flexbox work?', 'Why use MongoDB?'].map((text) => <Chip key={text} label={text} onClick={() => setQuestionText(text)} className="prompt-chip" />)}</div>
          <Button type="submit" variant="contained" endIcon={<QuestionAnswerRounded />}>Post question</Button>
        </form>
      </CardContent></Card>
      {error && <Alert severity="error" className="feedback-alert">{error}</Alert>}
      {feedback && <Alert severity="success" className="feedback-alert">{feedback}</Alert>}
      {loading ? <LinearProgress /> : questions.length === 0 ? <EmptyState title="No questions yet" message="Be the first to start a helpful study conversation." /> : <Stack spacing={2} className="question-list">
        {questions.map((item) => {
          const id = item.id || item._id;
          return <Card key={id} className="question-card"><CardContent>
            <div className="question-byline"><Avatar>{(item.studentName || 'S').slice(0, 1).toUpperCase()}</Avatar><span>Asked by <strong>{item.studentName}</strong></span></div>
            <Typography variant="h5">{item.question}</Typography>
            {(item.answers || []).map((text, index) => <div className="answer-item" key={`${id}-${index}`}><CheckCircleRounded /><p>{text}</p></div>)}
            {signedIn ? <Button onClick={() => setAnswerOpen((all) => ({ ...all, [id]: !all[id] }))} className="text-action">{answerOpen[id] ? 'Close answer' : 'Write an answer'}</Button> : <Button component={Link} to="/account" className="text-action">Sign in to answer</Button>}
            {answerOpen[id] && <div className="answer-compose"><TextField value={answerDrafts[id] || ''} onChange={(event) => setAnswerDrafts((all) => ({ ...all, [id]: event.target.value }))} placeholder="Share a clear, kind explanation..." fullWidth multiline minRows={2} /><Button variant="contained" onClick={() => answer(item)}>Submit answer</Button></div>}
          </CardContent></Card>;
        })}
      </Stack>}
    </Container>
  );
}

function AdminPage() {
  const [adminToken, setAdminToken] = React.useState(() => localStorage.getItem(ADMIN_TOKEN) || '');
  const [adminDisplayName, setAdminDisplayName] = React.useState(() => localStorage.getItem(ADMIN_NAME) || 'Administrator');
  const [credentials, setCredentials] = React.useState({ name: '', email: '', password: '' });
  const [newAdmin, setNewAdmin] = React.useState({ name: '', email: '', password: '' });
  const [setupRequired, setSetupRequired] = React.useState(null);
  const [notes, setNotes] = React.useState([]);
  const [questions, setQuestions] = React.useState([]);
  const [activeTab, setActiveTab] = React.useState('notes');
  const [activeSection, setActiveSection] = React.useState('overview');
  const [editingId, setEditingId] = React.useState('');
  const [form, setForm] = React.useState({ subject: '', title: '', summary: '', author: 'Administrator', content: '', topics: '', studentName: 'Administrator', question: '', answers: '' });
  const [error, setError] = React.useState('');
  const [feedback, setFeedback] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [addingAdmin, setAddingAdmin] = React.useState(false);

  React.useEffect(() => {
    if (adminToken) return;
    api('/api/admin/setup-status')
      .then((result) => setSetupRequired(result.setupRequired))
      .catch((err) => setError(err.message));
  }, [adminToken]);

  const loadContent = React.useCallback(async () => {
    try {
      const content = await api('/api/admin/content');
      setNotes(content.notes);
      setQuestions(content.questions);
      setError('');
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        localStorage.removeItem(ADMIN_TOKEN);
        setAdminToken('');
        setError('Your admin session has expired. Sign in again.');
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (!adminToken) return;
    setLoading(true);
    loadContent();
  }, [adminToken, loadContent]);

  const updateCredentials = (field) => (event) => {
    setCredentials((current) => ({ ...current, [field]: event.target.value }));
  };

  const updateForm = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const login = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const result = await api(setupRequired ? '/api/admin/setup' : '/api/admin/login', {
        method: 'POST',
        body: JSON.stringify(credentials)
      });
      localStorage.setItem(ADMIN_TOKEN, result.token);
      localStorage.setItem(ADMIN_NAME, result.user?.name || 'Administrator');
      setAdminToken(result.token);
      setAdminDisplayName(result.user?.name || 'Administrator');
      setCredentials({ name: '', email: '', password: '' });
      setFeedback(setupRequired ? 'Admin account created.' : 'Welcome to the admin dashboard.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const addAdmin = async (event) => {
    event.preventDefault();
    setAddingAdmin(true);
    setError('');
    setFeedback('');
    try {
      await api('/api/admin/accounts', {
        method: 'POST',
        body: JSON.stringify(newAdmin)
      });
      setNewAdmin({ name: '', email: '', password: '' });
      setFeedback('Admin account created. Share the initial password with your teammate privately.');
    } catch (err) {
      setError(err.message);
    } finally {
      setAddingAdmin(false);
    }
  };

  const resetForm = () => {
    setEditingId('');
    setForm({
      subject: '',
      title: '',
      summary: '',
      author: 'Administrator',
      content: '',
      topics: '',
      studentName: 'Administrator',
      question: '',
      answers: ''
    });
  };

  const editRecord = (record) => {
    setEditingId(String(record.id || record._id));
    if (activeTab === 'notes') {
      setForm({
        subject: record.subject || '',
        title: record.title || '',
        summary: record.summary || '',
        author: record.author || '',
        content: record.content || '',
        topics: (record.topics || []).join(', '),
        studentName: '',
        question: '',
        answers: ''
      });
    } else {
      setForm({
        subject: '',
        title: '',
        summary: '',
        author: '',
        content: '',
        topics: '',
        studentName: record.studentName || '',
        question: record.question || '',
        answers: (record.answers || []).join('\n')
      });
    }
  };

  const selectTab = (tab) => {
    setActiveTab(tab);
    setActiveSection(tab);
    resetForm();
    setError('');
    setFeedback('');
  };

  const openSection = (section) => {
    setActiveSection(section);
    if (section === 'notes' || section === 'questions') {
      setActiveTab(section);
      resetForm();
    }
    setError('');
    setFeedback('');
  };

  const saveRecord = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setFeedback('');
    try {
      const isNotes = activeTab === 'notes';
      const payload = isNotes
        ? {
            subject: form.subject.trim(),
            title: form.title.trim(),
            summary: form.summary.trim(),
            author: form.author.trim(),
            content: form.content.trim(),
            topics: form.topics.split(',').map((topic) => topic.trim()).filter(Boolean)
          }
        : {
            studentName: form.studentName.trim(),
            question: form.question.trim(),
            answers: form.answers.split('\n').map((answer) => answer.trim()).filter(Boolean)
          };
      const path = editingId
        ? `${isNotes ? '/api/notes' : '/api/questions'}/${editingId}`
        : `/api/admin/${activeTab}`;

      await api(path, {
        method: editingId ? 'PUT' : 'POST',
        body: JSON.stringify(payload)
      });
      resetForm();
      setFeedback(`${isNotes ? 'Note' : 'Question'} ${editingId ? 'updated' : 'added'} successfully.`);
      await loadContent();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const deleteRecord = async (record) => {
    const id = record.id || record._id;
    const label = activeTab === 'notes' ? record.title : record.question;
    if (!window.confirm(`Remove "${label}"? This cannot be undone.`)) return;

    setError('');
    setFeedback('');
    try {
      await api(`${activeTab === 'notes' ? '/api/notes' : '/api/questions'}/${id}`, { method: 'DELETE' });
      if (editingId === String(id)) resetForm();
      setFeedback(`${activeTab === 'notes' ? 'Note' : 'Question'} removed.`);
      await loadContent();
    } catch (err) {
      setError(err.message);
    }
  };

  const signOut = () => {
    localStorage.removeItem(ADMIN_TOKEN);
    localStorage.removeItem(ADMIN_NAME);
    setAdminToken('');
    setNotes([]);
    setQuestions([]);
    resetForm();
    setFeedback('');
    setError('');
  };

  if (!adminToken) {
    return <Container maxWidth="sm" className="page-container login-page">
      <PageHeading
        eyebrow="Restricted area"
        title={setupRequired ? 'Create admin account' : 'Admin sign in'}
        subtitle={setupRequired ? 'Set up the first admin account. Only one admin account can be created.' : 'Sign in with your admin account.'}
        icon="🔐"
      />
      <Card className="form-card login-card"><CardContent>
        {error && <Alert severity="error" className="feedback-alert">{error}</Alert>}
        {setupRequired === null ? <LinearProgress /> : <form onSubmit={login} className="login-form">
          {setupRequired && <TextField label="Admin name" value={credentials.name} onChange={updateCredentials('name')} required fullWidth autoComplete="name" />}
          <TextField label="Admin email" type="email" value={credentials.email} onChange={updateCredentials('email')} required fullWidth autoComplete="username" />
          <TextField label="Password" type="password" value={credentials.password} onChange={updateCredentials('password')} required fullWidth autoComplete={setupRequired ? 'new-password' : 'current-password'} inputProps={setupRequired ? { minLength: 8 } : undefined} />
          <Button type="submit" variant="contained" size="large" startIcon={<AdminPanelSettingsRounded />} disabled={saving}>{saving ? 'Please wait…' : setupRequired ? 'Create admin account' : 'Sign in as admin'}</Button>
        </form>}
      </CardContent></Card>
    </Container>;
  }

  const records = activeTab === 'notes' ? notes : questions;
  const noun = activeTab === 'notes' ? 'note' : 'question';

  const adminName = adminDisplayName;
  const dashboardSections = [
    { id: 'overview', label: 'Overview', icon: <DashboardRounded /> },
    { id: 'notes', label: 'Study notes', icon: <MenuBookRounded />, count: notes.length },
    { id: 'questions', label: 'Questions', icon: <QuestionAnswerRounded />, count: questions.length }
  ];
  const recentItems = [
    ...notes.slice(0, 4).map((item) => ({ id: item.id || item._id, type: 'Note', title: item.title, detail: item.subject || 'General', icon: <MenuBookRounded /> })),
    ...questions.slice(0, 4).map((item) => ({ id: item.id || item._id, type: 'Question', title: item.question, detail: `Asked by ${item.studentName || 'Student'}`, icon: <QuestionAnswerRounded /> }))
  ].slice(0, 5);

  return <div className="admin-app">
    <aside className="admin-sidebar">
      <Link to="/" className="admin-brand">
        <Avatar className="admin-brand-mark"><SchoolRounded /></Avatar>
        <span>Knowledge<span>Hub</span></span>
      </Link>
      <div className="admin-workspace-label">WORKSPACE</div>
      <nav className="admin-side-nav" aria-label="Admin dashboard">
        {dashboardSections.map((item) => (
          <button key={item.id} type="button" className={`admin-nav-item${activeSection === item.id ? ' active' : ''}`} onClick={() => openSection(item.id)}>
            {item.icon}<span>{item.label}</span>{item.count !== undefined && <span className="admin-nav-count">{item.count}</span>}
          </button>
        ))}
      </nav>
      <Link to="/" className="admin-nav-item admin-student-link"><SchoolRounded /><span>Student dashboard</span></Link>
      <div className="admin-sidebar-spacer" />
      <div className="admin-sidebar-note">
        <span className="admin-sidebar-note-icon"><AdminPanelSettingsRounded /></span>
        <strong>Admin workspace</strong>
        <span>Manage the learning hub in one place.</span>
      </div>
      <button type="button" className="admin-nav-item admin-signout" onClick={signOut}><LogoutRounded /><span>Sign out</span></button>
    </aside>

    <main className="admin-main">
      <header className="admin-topbar">
        <div>
          <span className="admin-breadcrumb">Workspace <span>/</span> {activeSection === 'overview' ? 'Overview' : activeSection === 'notes' ? 'Study notes' : 'Questions'}</span>
          <Typography className="admin-topbar-title">Admin dashboard</Typography>
        </div>
        <div className="admin-profile">
          <Avatar className="admin-profile-avatar">{adminName.slice(0, 1).toUpperCase()}</Avatar>
          <div><strong>{adminName}</strong><span>Administrator</span></div>
        </div>
      </header>

      <div className="admin-content">
        {error && <Alert severity="error" className="feedback-alert">{error}</Alert>}
        {feedback && <Alert severity="success" className="feedback-alert">{feedback}</Alert>}
        {activeSection === 'overview' ? <>
          <div className="admin-welcome-row">
            <div>
              <span className="admin-eyebrow">YOUR HUB AT A GLANCE</span>
              <Typography className="admin-page-title">Good to see you, {adminName.split(' ')[0]} <span>✦</span></Typography>
              <Typography className="admin-page-subtitle">Here’s what’s happening in your learning community.</Typography>
            </div>
            <Button variant="contained" startIcon={<AddRounded />} onClick={() => openSection('notes')}>Add content</Button>
          </div>

          <div className="admin-stats-grid">
            <Card className="admin-stat-card"><CardContent>
              <span className="admin-stat-icon notes"><MenuBookRounded /></span>
              <span className="admin-stat-label">Study notes</span>
              <strong>{notes.length}</strong>
              <span className="admin-stat-caption">Available in the library</span>
            </CardContent></Card>
            <Card className="admin-stat-card"><CardContent>
              <span className="admin-stat-icon questions"><QuestionAnswerRounded /></span>
              <span className="admin-stat-label">Community questions</span>
              <strong>{questions.length}</strong>
              <span className="admin-stat-caption">Open conversations</span>
            </CardContent></Card>
            <Card className="admin-stat-card"><CardContent>
              <span className="admin-stat-icon total"><DashboardRounded /></span>
              <span className="admin-stat-label">Total resources</span>
              <strong>{notes.length + questions.length}</strong>
              <span className="admin-stat-caption">Across your knowledge hub</span>
            </CardContent></Card>
          </div>

          <section className="admin-panel">
            <div className="admin-panel-heading">
              <div><Typography className="admin-section-title">Team access</Typography><Typography className="admin-section-copy">Create a separate admin sign-in for a teammate.</Typography></div>
            </div>
            <form onSubmit={addAdmin} className="admin-form">
              <TextField label="Teammate name" value={newAdmin.name} onChange={(event) => setNewAdmin((current) => ({ ...current, name: event.target.value }))} required fullWidth autoComplete="name" />
              <TextField label="Teammate email" type="email" value={newAdmin.email} onChange={(event) => setNewAdmin((current) => ({ ...current, email: event.target.value }))} required fullWidth autoComplete="email" />
              <TextField label="Initial password" type="password" value={newAdmin.password} onChange={(event) => setNewAdmin((current) => ({ ...current, password: event.target.value }))} required fullWidth autoComplete="new-password" inputProps={{ minLength: 8 }} helperText="Choose a password of at least 8 characters and share it privately." />
              <Button type="submit" variant="contained" disabled={addingAdmin}>{addingAdmin ? 'Creating account…' : 'Add admin teammate'}</Button>
            </form>
          </section>

          <section className="admin-panel">
            <div className="admin-panel-heading">
              <div><Typography className="admin-section-title">Recently available</Typography><Typography className="admin-section-copy">A quick look at content in your hub.</Typography></div>
              <Button className="admin-view-all" onClick={() => openSection('notes')}>Manage content <span aria-hidden="true">→</span></Button>
            </div>
            {loading ? <LinearProgress /> : recentItems.length === 0 ? <div className="admin-empty">Your hub is ready. Add a note or question to get started.</div> : (
              <div className="admin-recent-list">
                {recentItems.map((item) => <div className="admin-recent-row" key={`${item.type}-${item.id}`}>
                  <span className={`admin-recent-icon ${item.type === 'Note' ? 'notes' : 'questions'}`}>{item.icon}</span>
                  <div className="admin-recent-copy"><strong>{item.title}</strong><span>{item.detail}</span></div>
                  <span className="admin-recent-type">{item.type}</span>
                </div>)}
              </div>
            )}
          </section>
        </> : <>
          <div className="admin-welcome-row">
            <div>
              <span className="admin-eyebrow">CONTENT MANAGEMENT</span>
              <Typography className="admin-page-title">{activeSection === 'notes' ? 'Study notes' : 'Questions'}</Typography>
              <Typography className="admin-page-subtitle">Review, update, or add content for your learning community.</Typography>
            </div>
            <Button variant="contained" startIcon={<AddRounded />} onClick={() => { resetForm(); setFeedback(''); }}>Add {noun}</Button>
          </div>

          <div className="admin-management-grid">
            <Card className="admin-panel admin-editor"><CardContent>
              <div className="admin-panel-heading">
                <div><Typography className="admin-section-title">{editingId ? `Edit ${noun}` : `Add a ${noun}`}</Typography><Typography className="admin-section-copy">{editingId ? 'Update the selected entry.' : 'Share something useful with your students.'}</Typography></div>
              </div>
              <form onSubmit={saveRecord} className="admin-form">
                {activeTab === 'notes' ? <>
                  <TextField label="Subject" value={form.subject} onChange={updateForm('subject')} required fullWidth />
                  <TextField label="Title" value={form.title} onChange={updateForm('title')} required fullWidth />
                  <TextField label="Summary" value={form.summary} onChange={updateForm('summary')} required fullWidth multiline minRows={2} />
                  <TextField label="Author" value={form.author} onChange={updateForm('author')} required fullWidth />
                  <TextField label="Content" value={form.content} onChange={updateForm('content')} fullWidth multiline minRows={4} />
                  <TextField label="Topics (comma separated)" value={form.topics} onChange={updateForm('topics')} fullWidth />
                </> : <>
                  <TextField label="Student name" value={form.studentName} onChange={updateForm('studentName')} required fullWidth />
                  <TextField label="Question" value={form.question} onChange={updateForm('question')} required fullWidth multiline minRows={2} />
                  <TextField label="Answers (one per line)" value={form.answers} onChange={updateForm('answers')} fullWidth multiline minRows={3} />
                </>}
                <Stack direction="row" spacing={1}>
                  <Button type="submit" variant="contained" startIcon={editingId ? <SaveRounded /> : <AddRounded />} disabled={saving}>{saving ? 'Saving…' : editingId ? `Save ${noun}` : `Add ${noun}`}</Button>
                  {editingId && <Button type="button" variant="outlined" onClick={resetForm}>Cancel</Button>}
                </Stack>
              </form>
            </CardContent></Card>

            <section className="admin-panel admin-records-panel">
              <div className="admin-panel-heading">
                <div><Typography className="admin-section-title">All {activeTab}</Typography><Typography className="admin-section-copy">{records.length} item{records.length === 1 ? '' : 's'} in your hub</Typography></div>
              </div>
              {loading ? <LinearProgress /> : records.length === 0 ? <div className="admin-empty">No {activeTab} yet. Add the first one using the form.</div> : (
                <div className="admin-record-list">
                  {records.map((record) => {
                    const id = record.id || record._id;
                    const title = activeTab === 'notes' ? record.title : record.question;
                    const detail = activeTab === 'notes'
                      ? `${record.subject} · by ${record.author}`
                      : `Asked by ${record.studentName} · ${(record.answers || []).length} answer(s)`;
                    return <div className="admin-record-row" key={id}>
                      <span className={`admin-recent-icon ${activeTab}`}>{activeTab === 'notes' ? <MenuBookRounded /> : <QuestionAnswerRounded />}</span>
                      <div className="admin-record-copy"><strong>{title}</strong><span>{detail}</span></div>
                      <div className="admin-record-actions">
                        <IconButton aria-label={`Edit ${noun}`} onClick={() => editRecord(record)}><EditRounded /></IconButton>
                        <IconButton aria-label={`Remove ${noun}`} color="error" onClick={() => deleteRecord(record)}><DeleteOutlineRounded /></IconButton>
                      </div>
                    </div>;
                  })}
                </div>
              )}
            </section>
          </div>
        </>}
      </div>
    </main>
  </div>;
}

function LoginPage({ signedIn, onLogin, onLogout }) {
  const navigate = useNavigate();
  const [form, setForm] = React.useState(() => ({ ...getRememberedAccount(), password: '' }));
  const [registering, setRegistering] = React.useState(false);
  const [error, setError] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const result = await api(registering ? '/api/auth/register' : '/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(form)
      });
      localStorage.setItem(AUTH_TOKEN, result.token);
      const account = { name: result.user?.name || form.name, email: result.user?.email || form.email };
      localStorage.setItem(STUDENT_NAME, account.name);
      localStorage.setItem(REMEMBERED_ACCOUNT, JSON.stringify(account));
      onLogin();
      navigate('/account');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return <Container maxWidth="sm" className="page-container login-page">
    <PageHeading eyebrow={signedIn ? 'Your learning space' : registering ? 'Join the community' : 'Welcome back'} title={signedIn ? 'Your account' : registering ? 'Create your account' : 'Sign in to your hub'} subtitle={signedIn ? 'Manage your sign-in or head back to your studies.' : registering ? 'Create an account to join the learning community.' : 'Sign in here, then visit questions, notes, and study tools separately.'} icon={signedIn ? '🎓' : '👋'} />
    <Card className="form-card login-card"><CardContent>
      {signedIn ? <>
        <Typography variant="h5">Signed in as {localStorage.getItem(STUDENT_NAME) || 'Student'}</Typography>
        <Button variant="outlined" startIcon={<LogoutRounded />} onClick={onLogout}>Sign out</Button>
      </> : <>
        {error && <Alert severity="error" className="feedback-alert">{error}</Alert>}
        <form onSubmit={submit} className="login-form">
          {registering && <TextField label="Full name" value={form.name} onChange={update('name')} required fullWidth autoComplete="name" />}
          <TextField label="Email address" type="email" value={form.email} onChange={update('email')} required fullWidth autoComplete="email" />
          <TextField label="Password" type="password" value={form.password} onChange={update('password')} required fullWidth autoComplete={registering ? 'new-password' : 'current-password'} inputProps={registering ? { minLength: 8 } : undefined} />
          <Button type="submit" variant="contained" size="large" disabled={loading}>{loading ? 'Please wait…' : registering ? 'Create account' : 'Sign in'}</Button>
        </form>
        <Button className="login-hint" onClick={() => { setRegistering((current) => !current); setError(''); }}>
          {registering ? 'Already have an account? Sign in' : 'New here? Create an account'}
        </Button>
      </>}
    </CardContent></Card>
  </Container>;
}

function TestPage() {
  const [answers, setAnswers] = React.useState({});
  const [score, setScore] = React.useState(null);
  const submit = (event) => {
    event.preventDefault();
    setScore(quizQuestions.reduce((total, question, index) => total + (answers[index] === question.answer ? 1 : 0), 0));
    recordStudyDay();
  };
  return <Container maxWidth="md" className="page-container">
    <PageHeading eyebrow="Low stakes, high learning" title="Quick practice test" subtitle="Four questions to check what’s sticking. You can try again any time." icon="🧠" />
    <Card className="quiz-summary"><CardContent><Avatar className="feature-icon">🌟</Avatar><div><Typography variant="h5">{score === null ? 'Practice at your own pace' : `You scored ${score} / ${quizQuestions.length}`}</Typography><Typography className="muted-copy">{score === null ? 'Every attempt is progress. Choose an answer for each question.' : score === 4 ? 'Amazing work — your concepts are looking strong!' : 'Nice try. Review a topic and take the quiz again.'}</Typography></div><Typography variant="h3">{score === null ? '—' : `${Math.round(score / quizQuestions.length * 100)}%`}</Typography></CardContent></Card>
    <form onSubmit={submit} className="quiz-form">
      {quizQuestions.map((question, index) => <Card className="quiz-card" key={question.text}><CardContent><Chip label={`Question ${index + 1}`} size="small" className="subject-tag" /><Typography variant="h5">{question.text}</Typography><div className="quiz-options">{question.options.map((option, optionIndex) => <label key={option} className={`quiz-option${answers[index] === optionIndex ? ' chosen' : ''}`}><input type="radio" name={`question-${index}`} checked={answers[index] === optionIndex} onChange={() => setAnswers((all) => ({ ...all, [index]: optionIndex }))} />{option}</label>)}</div></CardContent></Card>)}
      <Button type="submit" variant="contained" size="large">Check my answers</Button>
      {score !== null && <Button type="button" startIcon={<RestartAltRounded />} onClick={() => { setAnswers({}); setScore(null); }}>Try again</Button>}
    </form>
  </Container>;
}

function UploadPage() {
  const [form, setForm] = React.useState({ name: localStorage.getItem(STUDENT_NAME) || '', subject: '', title: '', summary: '', content: '' });
  const [fileName, setFileName] = React.useState('');
  const [message, setMessage] = React.useState('');
  const [error, setError] = React.useState('');
  const [saving, setSaving] = React.useState(false);
  const change = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      await api('/api/notes', {
        method: 'POST',
        body: JSON.stringify({
          subject: form.subject,
          title: form.title,
          summary: form.summary || `Shared by ${form.name} for ${form.subject}.`,
          author: form.name,
          content: [form.content, fileName ? `Resource selected: ${fileName}` : ''].filter(Boolean).join('\n\n'),
          topics: [form.subject, 'Student upload']
        })
      });
      setMessage('Your note is now in the library. Thanks for sharing!');
      setForm((current) => ({ ...current, title: '', summary: '', content: '' }));
      setFileName('');
      event.currentTarget.reset();
    } catch (err) { setError(err.message); } finally { setSaving(false); }
  };
  return <Container maxWidth="sm" className="page-container">
    <PageHeading eyebrow="Pay it forward" title="Share a study note" subtitle="Add a clear title and a short summary so classmates can find your resource." icon="📤" />
    <Card className="form-card"><CardContent>
      {error && <Alert severity="error" className="feedback-alert">{error}</Alert>}
      {message && <Alert severity="success" className="feedback-alert">{message}</Alert>}
      <form onSubmit={submit} className="upload-form">
        <TextField label="Your name" value={form.name} onChange={change('name')} required fullWidth />
        <TextField select native label="Subject" value={form.subject} onChange={change('subject')} required fullWidth SelectProps={{ native: true }}><option aria-label="Select subject" value="" /><option>Web Development</option><option>JavaScript</option><option>Database</option><option>Cloud Computing</option></TextField>
        <TextField label="Note title" value={form.title} onChange={change('title')} required fullWidth />
        <TextField label="Short summary" value={form.summary} onChange={change('summary')} fullWidth multiline minRows={2} />
        <TextField label="Note content" value={form.content} onChange={change('content')} fullWidth multiline minRows={4} />
        <Button component="label" variant="outlined" startIcon={<UploadFileRounded />}>{fileName || 'Choose a resource file'}<input hidden type="file" onChange={(event) => setFileName(event.target.files?.[0]?.name || '')} /></Button>
        <Typography className="muted-copy file-note">File selection records its name in the note; this app does not store file contents.</Typography>
        <Button type="submit" variant="contained" size="large" disabled={saving}>{saving ? 'Sharing…' : 'Share with students'}</Button>
      </form>
    </CardContent></Card>
  </Container>;
}

function EmptyState({ title, message }) {
  return <Card className="empty-state"><CardContent><Avatar className="feature-icon"><MenuBookRounded /></Avatar><Typography variant="h5">{title}</Typography><Typography className="muted-copy">{message}</Typography></CardContent></Card>;
}

function Footer() {
  return <footer className="footer"><Container maxWidth="lg"><span>📚 KnowledgeHub</span><span>Built for curious minds · © 2026</span></Container></footer>;
}

export default function App({ mode, onSelectTheme }) {
  const location = useLocation();
  const [notice, setNotice] = React.useState('');
  const [signedIn, setSignedIn] = React.useState(Boolean(localStorage.getItem(AUTH_TOKEN)));
  React.useEffect(() => { setNotice(''); }, [location.pathname]);
  React.useEffect(() => {
    const syncAuth = () => setSignedIn(Boolean(localStorage.getItem(AUTH_TOKEN)));
    window.addEventListener('storage', syncAuth);
    return () => window.removeEventListener('storage', syncAuth);
  }, []);
  const logout = () => {
    localStorage.removeItem(AUTH_TOKEN);
    localStorage.removeItem(STUDENT_NAME);
    setSignedIn(false);
  };
  const isAdminRoute = location.pathname === '/admin';
  return <Box className={`app-shell${isAdminRoute ? ' admin-route-shell' : ''}`} data-theme={mode}>
    {!isAdminRoute && <Header mode={mode} onSelectTheme={onSelectTheme} signedIn={signedIn} />}
    <PageMotion>
      <Routes location={location}>
        <Route path="/" element={<HomePage />} />
        <Route path="/notes" element={<NotesPage />} />
        <Route path="/questions" element={<QuestionsPage />} />
        <Route path="/account" element={<LoginPage signedIn={signedIn} onLogin={() => setSignedIn(true)} onLogout={logout} />} />
        <Route path="/login" element={<LoginPage signedIn={signedIn} onLogin={() => setSignedIn(true)} onLogout={logout} />} />
        <Route path="/test" element={<TestPage />} />
        <Route path="/upload" element={<UploadPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<Container className="page-container"><EmptyState title="Page not found" message="Head back home and keep exploring." /><Button component={Link} to="/" variant="contained">Go home</Button></Container>} />
      </Routes>
    </PageMotion>
    {!isAdminRoute && <Footer />}
    <Snackbar open={Boolean(notice)} autoHideDuration={3000} onClose={() => setNotice('')}><Alert severity="success">{notice}</Alert></Snackbar>
  </Box>;
}
