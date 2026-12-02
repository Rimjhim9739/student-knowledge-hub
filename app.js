const currentPage = (() => {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  return path;
})();

const STORAGE_KEYS = {
  student: 'knowledgeHubStudent',
  token: 'knowledgeHubToken',
  rememberedAccount: 'knowledgeHubRememberedAccount'
};

function getRememberedAccount() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.rememberedAccount) || '{}');
  } catch {
    return {};
  }
}

function getStoredStudent() {
  return localStorage.getItem(STORAGE_KEYS.student) || 'Student';
}

function getStoredToken() {
  return localStorage.getItem(STORAGE_KEYS.token);
}

function setStoredStudent(name) {
  if (!name) {
    localStorage.removeItem(STORAGE_KEYS.student);
    return;
  }

  localStorage.setItem(STORAGE_KEYS.student, name);
}

function setStoredToken(token) {
  if (!token) {
    localStorage.removeItem(STORAGE_KEYS.token);
    return;
  }

  localStorage.setItem(STORAGE_KEYS.token, token);
}

function formatDuration(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

const homeHighlights = [
  {
    icon: '📚',
    title: 'Study Notes',
    description: 'Access useful notes shared by students from different subjects.',
    href: 'notes.html',
    label: 'View Notes'
  },
  {
    icon: '❓',
    title: 'Ask Questions',
    description: 'Ask your doubts and get answers from other students.',
    href: 'questions.html',
    label: 'Ask Question'
  },
  {
    icon: '📤',
    title: 'Share Knowledge',
    description: 'Upload notes and resources to help your classmates.',
    href: 'upload.html',
    label: 'Upload Now'
  }
];

const trendingTopics = [
  { title: 'HTML', accent: '#ff9f43' },
  { title: 'CSS', accent: '#5b5be7' },
  { title: 'JavaScript', accent: '#00b894' },
  { title: 'Database', accent: '#f06292' }
];

function Navigation({ isLoggedIn, onLogout }) {
  return (
    <header>
      <nav className="navbar">
        <div className="logo">📚 KnowledgeHub</div>
        <ul className="nav-links">
          <li><a href="index.html">Home</a></li>
          <li><a href="notes.html">Notes</a></li>
          <li><a href="questions.html">Questions</a></li>
          <li><a href="test.html">Test</a></li>
          <li><a href="upload.html">Upload</a></li>
          <li>
            {isLoggedIn ? (
              <a href="login.html" onClick={onLogout}>Logout</a>
            ) : (
              <a href="login.html">Login</a>
            )}
          </li>
        </ul>
      </nav>
    </header>
  );
}

function HomePage() {
  const [timer, setTimer] = React.useState(25 * 60);
  const [isRunning, setIsRunning] = React.useState(false);
  const [selectedTopic, setSelectedTopic] = React.useState(trendingTopics[0].title);

  React.useEffect(() => {
    if (!isRunning) return undefined;

    const timerId = setInterval(() => {
      setTimer((previous) => (previous > 0 ? previous - 1 : 0));
    }, 1000);

    return () => clearInterval(timerId);
  }, [isRunning]);

  React.useEffect(() => {
    if (timer === 0) {
      setIsRunning(false);
    }
  }, [timer]);

  const activeTopic = trendingTopics.find((topic) => topic.title === selectedTopic) || trendingTopics[0];

  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <div className="floating-badge">Live study community</div>
          <h1>Learn. Share. Grow. 🚀</h1>
          <p>
            A student community where you can share notes,
            ask questions and help others learn.
          </p>

          <div className="hero-buttons">
            <a href="notes.html" className="btn">Explore Notes</a>
            <a href="upload.html" className="btn secondary">Upload Notes</a>
            <a href="test.html" className="btn secondary">Take Practice Test</a>
          </div>
        </div>
      </section>

      <section className="features">
        <div className="section-header">
          <p className="mini-label">Smart learning</p>
          <h2>What You Can Do</h2>
        </div>
        <div className="feature-container">
          {homeHighlights.map((feature) => (
            <div key={feature.title} className="feature-card">
              <div className="icon">{feature.icon}</div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
              <a href={feature.href}>{feature.label} →</a>
            </div>
          ))}
        </div>
      </section>

      <section className="study-pulse">
        <div className="pulse-header">
          <p className="mini-label">Student smart dashboard</p>
          <h2>Study Pulse</h2>
        </div>

        <div className="pulse-grid">
          <div className="pulse-card highlight">
            <span className="pulse-icon">🔥</span>
            <div>
              <p>Current streak</p>
              <h3>{7 + (new Date().getDate() % 5)} days</h3>
            </div>
          </div>

          <div className="pulse-card">
            <span className="pulse-icon">🎯</span>
            <div>
              <p>Daily goal</p>
              <h3>{68 + (new Date().getHours() % 20)}% complete</h3>
            </div>
          </div>

          <div className="pulse-card">
            <span className="pulse-icon">📘</span>
            <div>
              <p>Focus subject</p>
              <h3>Web Development</h3>
            </div>
          </div>

          <div className="pulse-card">
            <span className="pulse-icon">⏳</span>
            <div>
              <p>Next revision</p>
              <h3>2:00 PM</h3>
            </div>
          </div>
        </div>
      </section>

      <section className="focus-zone">
        <div className="focus-header">
          <p className="mini-label">Stay productive</p>
          <h2>Focus Booster</h2>
        </div>

        <div className="topic-chip-row">
          {trendingTopics.map((topic) => (
            <button
              key={topic.title}
              type="button"
              className={`topic-chip ${selectedTopic === topic.title ? 'active' : ''}`}
              style={{ '--chip-accent': topic.accent }}
              onClick={() => setSelectedTopic(topic.title)}
            >
              {topic.title}
            </button>
          ))}
        </div>

        <div className="focus-grid">
          <div className="focus-card timer-card">
            <div className="focus-icon">⏱️</div>
            <h3>Focus Timer</h3>
            <div className="timer-box" id="focusTimer">{formatDuration(timer)}</div>
            <button
              type="button"
              className="timer-btn"
              onClick={() => setIsRunning((value) => !value)}
            >
              {isRunning ? 'Pause Session' : timer === 0 ? 'Start Again' : 'Start Session'}
            </button>
          </div>

          <div className="focus-card checklist-card">
            <div className="focus-icon">✅</div>
            <h3>Today&apos;s Tasks</h3>
            <ul className="checklist">
              <li><input type="checkbox" defaultChecked /> Revise HTML notes</li>
              <li><input type="checkbox" defaultChecked /> Solve 2 JavaScript questions</li>
              <li><input type="checkbox" /> Complete CSS practice</li>
              <li><input type="checkbox" /> Read one DB concept</li>
            </ul>
          </div>

          <div className="focus-card habit-card">
            <div className="focus-icon">📈</div>
            <h3>Habit Tracker</h3>
            <div className="habit-row">
              <span>Study</span>
              <div className="habit-bar"><span style={{ width: '90%' }}></span></div>
            </div>
            <div className="habit-row">
              <span>Revision</span>
              <div className="habit-bar"><span style={{ width: '75%' }}></span></div>
            </div>
            <div className="habit-row">
              <span>Practice</span>
              <div className="habit-bar"><span style={{ width: '80%' }}></span></div>
            </div>
          </div>
        </div>

        <div className="topic-preview" style={{ '--preview-accent': activeTopic.accent }}>
          <span className="topic-badge">Focus topic</span>
          <h3>{activeTopic.title}</h3>
          <p>Keep your streak strong by revising key concepts and practicing one mini challenge today.</p>
        </div>
      </section>
    </>
  );
}

function NotesPage() {
  const [notes, setNotes] = React.useState([]);
  const [selectedNote, setSelectedNote] = React.useState(null);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [selectedSubject, setSelectedSubject] = React.useState('All');

  React.useEffect(() => {
    fetch('/api/notes')
      .then((response) => response.json())
      .then((data) => setNotes(Array.isArray(data) ? data : []))
      .catch(() => setNotes([]));
  }, []);

  const subjectOptions = React.useMemo(() => ['All', ...new Set(notes.map((note) => note.subject).filter(Boolean))], [notes]);

  const filteredNotes = React.useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return notes.filter((note) => {
      const subjectMatch = selectedSubject === 'All' || note.subject === selectedSubject;
      const content = `${note.subject || ''} ${note.title || ''} ${note.summary || ''} ${note.author || ''}`.toLowerCase();
      const textMatch = !term || content.includes(term);
      return subjectMatch && textMatch;
    });
  }, [notes, searchTerm, selectedSubject]);

  const handleLike = async (noteId) => {
    try {
      const response = await fetch(`/api/notes/${noteId}/like`, { method: 'PATCH' });
      const updatedNote = await response.json();
      setNotes((currentNotes) => currentNotes.map((note) => (
        String(note.id) === String(noteId) ? updatedNote : note
      )));
    } catch (error) {
      console.error('Unable to like note', error);
    }
  };

  return (
    <>
      <section className="page-header">
        <h1>📚 Study Notes</h1>
        <p>Find useful notes for your subjects.</p>
      </section>

      <div className="search-box">
        <input
          type="text"
          value={searchTerm}
          placeholder="Search notes..."
          onChange={(event) => setSearchTerm(event.target.value)}
        />
      </div>

      <div className="subject-filter-row">
        {subjectOptions.map((subject) => (
          <button
            key={subject}
            type="button"
            className={`filter-chip ${selectedSubject === subject ? 'active' : ''}`}
            onClick={() => setSelectedSubject(subject)}
          >
            {subject}
          </button>
        ))}
      </div>

      <section className="notes-container">
        {filteredNotes.length === 0 ? (
          <div className="empty-state">
            <h3>No notes match your search.</h3>
            <p>Try another keyword or switch filters.</p>
          </div>
        ) : (
          filteredNotes.map((note) => (
            <article key={note.id || note._id} className="note-card">
              <span className="subject">{note.subject}</span>
              <h2>{note.title}</h2>
              <p>{note.summary}</p>
              <div className="note-footer">
                <span>👤 {note.author}</span>
                <div className="note-actions">
                  <button type="button" className="view-note-btn" onClick={() => setSelectedNote(note)}>View</button>
                  <button type="button" className="like-btn" onClick={() => handleLike(note.id || note._id)}>
                    ❤️ <span>{Number(note.likes || 0)}</span>
                  </button>
                </div>
              </div>
            </article>
          ))
        )}
      </section>

      {selectedNote && (
        <div className="note-viewer" role="dialog" aria-modal="true">
          <div className="note-viewer-content">
            <button type="button" className="close-note-viewer" aria-label="Close note" onClick={() => setSelectedNote(null)}>×</button>
            <span className="subject">{selectedNote.subject}</span>
            <h2>{selectedNote.title}</h2>
            <p className="viewer-meta">By {selectedNote.author}</p>
            <div className="viewer-content">
              {selectedNote.content || selectedNote.summary}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function QuestionsPage() {
  const [questions, setQuestions] = React.useState([]);
  const [studentName, setStudentName] = React.useState(getStoredStudent());
  const [questionText, setQuestionText] = React.useState('');
  const [statusMessage, setStatusMessage] = React.useState('');
  const [answerDrafts, setAnswerDrafts] = React.useState({});
  const [answerOpen, setAnswerOpen] = React.useState({});
  const isLoggedIn = Boolean(getStoredToken());
  const quickPrompts = ['What is DOM?', 'How does flexbox work?', 'Why use MongoDB?', 'What is cloud computing?'];

  React.useEffect(() => {
    if (!isLoggedIn && currentPage !== 'login.html') {
      window.location.href = 'login.html';
      return;
    }

    fetch('/api/questions')
      .then((response) => response.json())
      .then((data) => setQuestions(Array.isArray(data) ? data : []))
      .catch(() => setQuestions([]));
  }, [isLoggedIn]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmedName = studentName.trim();
    const trimmedQuestion = questionText.trim();

    if (!trimmedName || !trimmedQuestion) {
      setStatusMessage('Please enter your name and a question.');
      return;
    }

    try {
      const response = await fetch('/api/questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentName: trimmedName, question: trimmedQuestion })
      });

      const newQuestion = await response.json();
      if (!response.ok) {
        throw new Error(newQuestion.message || 'Unable to post question');
      }

      setQuestions((currentQuestions) => [newQuestion, ...currentQuestions]);
      setQuestionText('');
      setStatusMessage('Question posted successfully.');
    } catch (error) {
      setStatusMessage(error.message || 'Unable to post question.');
    }
  };

  const handleAnswerSubmit = (questionId) => {
    const draft = (answerDrafts[questionId] || '').trim();
    if (!draft) {
      setStatusMessage('Please write an answer first.');
      return;
    }

    setQuestions((currentQuestions) => currentQuestions.map((question) => {
      if (String(question.id || question._id) !== String(questionId)) {
        return question;
      }

      return {
        ...question,
        answers: [...(question.answers || []), draft]
      };
    }));

    setAnswerDrafts((current) => ({ ...current, [questionId]: '' }));
    setAnswerOpen((current) => ({ ...current, [questionId]: false }));
    setStatusMessage('Answer added successfully.');
  };

  return (
    <>
      <section className="page-header">
        <h1>❓ Student Questions</h1>
        <p>Ask your doubts and help others.</p>
      </section>

      <section className="question-form">
        <h2>Ask a Question</h2>
        <div className="prompt-row">
          {quickPrompts.map((prompt) => (
            <button key={prompt} type="button" className="prompt-chip" onClick={() => setQuestionText(prompt)}>
              {prompt}
            </button>
          ))}
        </div>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            value={studentName}
            onChange={(event) => setStudentName(event.target.value)}
            placeholder="Your name"
          />
          <input
            type="text"
            value={questionText}
            onChange={(event) => setQuestionText(event.target.value)}
            placeholder="Enter your question"
          />
          <button type="submit">Post Question</button>
        </form>
        {statusMessage && <p className="status-message">{statusMessage}</p>}
      </section>

      <section className="questions-container">
        {questions.map((question) => {
          const questionId = question.id || question._id;
          return (
            <div key={questionId} className="question-card">
              <h3>{question.question}</h3>
              <p>Asked by {question.studentName}</p>
              <div className="answers-list">
                {(question.answers || []).map((answer, index) => (
                  <p key={`${questionId}-answer-${index}`} className="answer-item">{answer}</p>
                ))}
              </div>
              <button type="button" onClick={() => setAnswerOpen((current) => ({ ...current, [questionId]: !current[questionId] }))}>
                {answerOpen[questionId] ? 'Close' : '💬 Answer'}
              </button>
              {answerOpen[questionId] && (
                <div className="answer-box">
                  <textarea
                    value={answerDrafts[questionId] || ''}
                    onChange={(event) => setAnswerDrafts((current) => ({ ...current, [questionId]: event.target.value }))}
                    placeholder="Write your helpful answer..."
                  />
                  <button type="button" className="submit-answer-btn" onClick={() => handleAnswerSubmit(questionId)}>
                    Submit Answer
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </section>
    </>
  );
}

function LoginPage() {
  const remembered = getRememberedAccount();
  const [formData, setFormData] = React.useState({
    name: remembered.name || '',
    email: remembered.email || '',
    password: ''
  });
  const [registering, setRegistering] = React.useState(false);
  const [statusMessage, setStatusMessage] = React.useState('');

  React.useEffect(() => {
    if (getStoredToken()) {
      window.location.href = 'questions.html';
    }
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const { name, email, password } = formData;

    try {
      const response = await fetch(registering ? '/api/auth/register' : '/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Unable to login');
      }

      const account = { name: data.user?.name || name, email: data.user?.email || email };
      localStorage.setItem(STORAGE_KEYS.rememberedAccount, JSON.stringify(account));
      setStoredStudent(account.name || 'Student');
      setStoredToken(data.token);
      window.location.href = 'questions.html';
    } catch (error) {
      setStatusMessage(error.message || 'Login failed.');
    }
  };

  return (
    <>
      <section className="page-header">
        <h1>🔐 Student Login</h1>
        <p>Sign in to ask doubts and connect with classmates.</p>
      </section>

      <section className="login-container">
        <form className="login-form" onSubmit={handleSubmit}>
          <h2>{registering ? 'Create your account' : 'Welcome back'}</h2>

          {registering && <>
            <label>Full Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your name"
              autoComplete="name"
              required
            />
          </>}

          <label>Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="student@example.com"
            autoComplete="email"
            required
          />

          <label>Password</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Enter password"
            autoComplete={registering ? 'new-password' : 'current-password'}
            minLength={registering ? 8 : undefined}
            required
          />

          <button type="submit">{registering ? 'Create account' : 'Sign in'}</button>
          <button type="button" onClick={() => { setRegistering((value) => !value); setStatusMessage(''); }}>
            {registering ? 'Already have an account? Sign in' : 'New here? Create an account'}
          </button>
          {statusMessage && <p className="status-message">{statusMessage}</p>}
        </form>
      </section>
    </>
  );
}

function App() {
  const isLoggedIn = Boolean(getStoredToken());

  const handleLogout = (event) => {
    event.preventDefault();
    setStoredStudent('');
    setStoredToken('');
    window.location.href = 'login.html';
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'notes.html':
        return <NotesPage />;
      case 'questions.html':
        return <QuestionsPage />;
      case 'login.html':
        return <LoginPage />;
      case 'index.html':
      default:
        return <HomePage />;
    }
  };

  return (
    <>
      <Navigation isLoggedIn={isLoggedIn} onLogout={handleLogout} />
      {renderPage()}
      <footer>
        <p>© 2026 Student Knowledge Hub</p>
      </footer>
    </>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
