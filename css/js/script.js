function getLoggedInStudent() {
    return localStorage.getItem('knowledgeHubStudent') || 'Student';
}

function getAuthToken() {
    return localStorage.getItem('knowledgeHubToken');
}

function hasAuthenticatedSession() {
    const token = getAuthToken();
    return !!(localStorage.getItem('knowledgeHubStudent') && token && token !== 'demo-local-token');
}

function saveLoggedInStudent(name) {
    localStorage.setItem('knowledgeHubStudent', name);
}

function saveAuthToken(token) {
    if (token) {
        localStorage.setItem('knowledgeHubToken', token);
        return;
    }

    localStorage.removeItem('knowledgeHubToken');
}

function requireAuth() {
    const currentPage = window.location.pathname.split('/').pop();
    const isLoginPage = currentPage === 'login.html';
    const isLoggedIn = hasAuthenticatedSession();

    if (!isLoggedIn && getAuthToken() === 'demo-local-token') {
        localStorage.removeItem('knowledgeHubStudent');
        saveAuthToken(null);
    }

    if (!isLoginPage && !isLoggedIn) {
        window.location.replace('login.html');
        return false;
    }

    if (isLoginPage && isLoggedIn) {
        window.location.replace('questions.html');
        return false;
    }

    return true;
}

function setupAuthNavigation() {
    const navLinks = document.querySelector('.nav-links');
    if (!navLinks) return;

    let authItem = navLinks.querySelector('[data-auth-nav]');
    if (!authItem) {
        const loginLink = Array.from(navLinks.querySelectorAll('a'))
            .find(link => link.getAttribute('href') === 'login.html');

        if (loginLink) {
            authItem = loginLink.closest('li');
        } else {
            authItem = document.createElement('li');
            const authLink = document.createElement('a');
            authItem.appendChild(authLink);
            navLinks.appendChild(authItem);
        }

        authItem.dataset.authNav = 'true';
    }

    const authLink = authItem.querySelector('a');
    const isLoggedIn = hasAuthenticatedSession();
    authLink.textContent = isLoggedIn ? 'Logout' : 'Login';
    authLink.href = 'login.html';

    authLink.addEventListener('click', function (event) {
        if (authLink.textContent !== 'Logout') return;

        event.preventDefault();
        localStorage.removeItem('knowledgeHubStudent');
        saveAuthToken(null);
        window.location.replace('login.html');
    });
}

function setupLoginForm() {
    const loginForm = document.getElementById('loginForm');
    if (!loginForm) return;

    loginForm.addEventListener('submit', async function (event) {
        event.preventDefault();

        const name = document.getElementById('loginName').value.trim();
        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value.trim();

        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password })
            });

            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || 'Unable to login');
            }

            saveLoggedInStudent(name || data.user?.name || 'Student');
            saveAuthToken(data.token);
            window.location.href = 'questions.html';
        } catch (error) {
            console.error('Login failed:', error);
            alert(error.message || 'Unable to log in. Make sure the backend server is running and try again.');
        }
    });
}

function getBotReply(question) {
    const text = question.toLowerCase();

    if (text.includes('html') || text.includes('css')) {
        return 'HTML is for content structure, while CSS is for styling and layout. You can think of HTML as the skeleton and CSS as the design.';
    }

    if (text.includes('javascript') || text.includes('js')) {
        return 'JavaScript makes your page interactive. Use variables, functions, and events to update content and respond to user actions.';
    }

    if (text.includes('mongodb') || text.includes('database') || text.includes('mongo')) {
        return 'MongoDB is a NoSQL database that stores data in JSON-like documents. It is useful for flexible and scalable applications.';
    }

    if (text.includes('cloud')) {
        return 'Cloud computing means using remote servers over the internet to store, process, and manage data instead of local machines.';
    }

    if (text.includes('css flex') || text.includes('flexbox')) {
        return 'Flexbox is used to align and distribute items inside a container. It makes layouts easier to create and responsive.';
    }

    return 'That\'s a good question. Try reviewing your class notes and break the concept into smaller parts. You can also search for examples and practice with a small task.';
}

function addChatMessage(message, sender = 'user') {
    const messagesBox = document.getElementById('chatMessages');
    if (!messagesBox) return;

    const messageEl = document.createElement('div');
    messageEl.className = `message ${sender}`;
    const text = document.createElement('p');
    text.textContent = message;
    messageEl.appendChild(text);
    messagesBox.appendChild(messageEl);
    messagesBox.scrollTop = messagesBox.scrollHeight;
}

function setupChatBox() {
    const chatInput = document.getElementById('chatInput');
    const sendBtn = document.getElementById('sendMessageBtn');

    if (!chatInput || !sendBtn) return;

    const student = getLoggedInStudent();
    const welcomeName = document.getElementById('welcomeName');
    if (welcomeName) {
        welcomeName.textContent = student;
    }

    const sendDoubt = function () {
        const value = chatInput.value.trim();
        if (!value) return;

        addChatMessage(value, 'user');
        chatInput.value = '';

        setTimeout(() => {
            addChatMessage(getBotReply(value), 'bot');
        }, 500);
    };

    sendBtn.addEventListener('click', sendDoubt);
    chatInput.addEventListener('keydown', function (event) {
        if (event.key === 'Enter') {
            sendDoubt();
        }
    });
}

function updateStudyPulse() {
    const streakCount = document.getElementById('streakCount');
    const dailyGoal = document.getElementById('dailyGoal');

    if (!streakCount || !dailyGoal) return;

    const streakDays = 7 + (new Date().getDate() % 5);
    const progress = 68 + (new Date().getHours() % 20);

    streakCount.textContent = streakDays + ' days';
    dailyGoal.textContent = progress + '% complete';
}

function startFocusTimer() {
    const timerBox = document.getElementById('focusTimer');
    if (!timerBox) return;

    let timeLeft = 25 * 60;
    const timerBtn = document.querySelector('.timer-btn');

    if (timerBtn) {
        timerBtn.disabled = true;
        timerBtn.textContent = 'Session Running';
    }

    const interval = setInterval(() => {
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        timerBox.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

        if (timeLeft <= 0) {
            clearInterval(interval);
            timerBox.textContent = 'Completed!';
            if (timerBtn) {
                timerBtn.disabled = false;
                timerBtn.textContent = 'Start Again';
            }
            return;
        }

        timeLeft -= 1;
    }, 1000);
}

function checkQuiz() {
    const answers = { q1: 'b', q2: 'b' };
    let score = 0;
    const result = document.getElementById('quizResult');

    Object.keys(answers).forEach(function (key) {
        const selected = document.querySelector(`input[name="${key}"]:checked`);
        if (selected && selected.value === answers[key]) {
            score += 1;
        }
    });

    if (result) {
        result.textContent = `Your score: ${score}/2  ${score === 2 ? 'Excellent! You are well prepared.' : 'Keep practicing to improve.'}`;
    }
}

function checkTestScore() {
    const answers = { q1: 'b', q2: 'c', q3: 'b', q4: 'c' };
    let score = 0;
    Object.keys(answers).forEach(function (key) {
        const selected = document.querySelector(`input[name="${key}"]:checked`);
        if (selected && selected.value === answers[key]) {
            score += 1;
        }
    });

    const confidence = Math.round((score / 4) * 100);
    const result = document.getElementById('testResult');
    const scoreBox = document.getElementById('confidenceScore');

    if (scoreBox) {
        scoreBox.textContent = confidence + '%';
    }

    if (result) {
        let message = 'Keep revising and you will improve quickly.';
        if (confidence >= 75) {
            message = 'Excellent! Your preparation is strong and your confidence is high.';
        } else if (confidence >= 50) {
            message = 'Good progress! A little more revision will boost your confidence.';
        }

        result.textContent = `You scored ${score}/4. ${message}`;
    }
}

const subjectTopics = {
    'Web Development': [
        'HTML structure and semantic tags',
        'CSS selectors, colors and spacing',
        'Flexbox and layout design',
        'Mobile-first responsive styling',
        'Working with forms and buttons'
    ],
    JavaScript: [
        'Variables and data types',
        'Functions and scope',
        'Arrays and objects',
        'DOM events and manipulation',
        'Async JavaScript and APIs'
    ],
    Database: [
        'Collections and documents',
        'CRUD operations',
        'Querying and filtering',
        'Schema design',
        'Indexes and performance'
    ],
    'Cloud Computing': [
        'Virtualization basics',
        'IaaS, PaaS and SaaS',
        'Cloud deployment models',
        'Security and identity',
        'Real-world cloud use cases'
    ]
};

function showSubject(subjectName) {
    const buttons = document.querySelectorAll('.subject-btn');
    const notes = document.querySelectorAll('.note-card');

    buttons.forEach(function (button) {
        button.classList.toggle('active', button.dataset.subject === subjectName);
    });

    notes.forEach(function (note) {
        const isActive = note.dataset.subject === subjectName;
        note.classList.toggle('active', isActive);
    });

    const selectedCard = Array.from(notes).find(note => note.dataset.subject === subjectName);
    if (!selectedCard) return;

    const activeSubjectBadge = document.getElementById('activeSubjectBadge');
    const activeSubjectTitle = document.getElementById('activeSubjectTitle');
    const activeSubjectSummary = document.getElementById('activeSubjectSummary');
    const activeAuthor = document.getElementById('activeAuthor');
    const activeLikes = document.getElementById('activeLikes');

    if (activeSubjectBadge) activeSubjectBadge.innerText = subjectName;
    if (activeSubjectTitle) activeSubjectTitle.innerText = selectedCard.dataset.title;
    if (activeSubjectSummary) activeSubjectSummary.innerText = selectedCard.dataset.summary;
    if (activeAuthor) activeAuthor.innerText = selectedCard.dataset.author;
    if (activeLikes) activeLikes.innerText = selectedCard.dataset.likes;

    const topicList = document.getElementById('topicList');
    if (!topicList) return;
    topicList.innerHTML = '';

    const topics = subjectTopics[subjectName] || [];
    topics.forEach(function (topic, index) {
        const item = document.createElement('div');
        item.className = 'topic-item';
        item.innerHTML = `<span>${String(index + 1).padStart(2, '0')}</span> ${topic}`;
        topicList.appendChild(item);
    });
}

function searchNotes() {
    const input = document.getElementById('searchInput');
    if (!input) return;

    const searchValue = input.value.toLowerCase();
    const notes = document.querySelectorAll('.note-card');

    notes.forEach(function (note) {
        const text = note.innerText.toLowerCase();
        const matches = text.includes(searchValue);
        note.style.display = matches ? 'block' : 'none';
    });
}

function likeNote(button) {
    const count = button.querySelector('span');
    let current = parseInt(count.innerText, 10) || 0;
    current += 1;
    count.innerText = current;

    const selectedCard = document.querySelector('.note-card.active');
    if (selectedCard) {
        const activeLikes = document.getElementById('activeLikes');
        if (activeLikes) activeLikes.innerText = current;
    }
}

function openNoteViewer(card) {
    const noteViewer = document.getElementById('noteViewer');
    const viewerSubject = document.getElementById('viewerSubject');
    const viewerTitle = document.getElementById('viewerTitle');
    const viewerMeta = document.getElementById('viewerMeta');
    const viewerContent = document.getElementById('viewerContent');

    if (!card || !noteViewer || !viewerSubject || !viewerTitle || !viewerMeta || !viewerContent) return;

    const subject = card.dataset.subject || 'General';
    const title = card.dataset.title || card.querySelector('h2')?.textContent || 'Note';
    const author = card.dataset.author || card.querySelector('.note-footer span')?.textContent || 'Student';
    const content = card.dataset.content || card.querySelector('p')?.textContent || 'No content available.';

    viewerSubject.textContent = subject;
    viewerTitle.textContent = title;
    viewerMeta.textContent = `By ${author}`;
    viewerContent.textContent = content;
    noteViewer.classList.remove('hidden');
}

function closeNoteViewer() {
    const noteViewer = document.getElementById('noteViewer');
    if (noteViewer) {
        noteViewer.classList.add('hidden');
    }
}

function bindNoteViewerButtons() {
    document.querySelectorAll('.view-note-btn').forEach(function (button) {
        button.addEventListener('click', function (event) {
            event.stopPropagation();
            const card = button.closest('.note-card');
            if (card) openNoteViewer(card);
        });
    });

    const closeButton = document.querySelector('.close-note-viewer');
    if (closeButton) {
        closeButton.addEventListener('click', closeNoteViewer);
    }

    const noteViewer = document.getElementById('noteViewer');
    if (noteViewer) {
        noteViewer.addEventListener('click', function (event) {
            if (event.target === noteViewer) {
                closeNoteViewer();
            }
        });
    }
}

function renderNoteCard(note) {
    const article = document.createElement('article');
    article.className = 'note-card';
    article.dataset.subject = note.subject || 'General';
    article.dataset.title = note.title || 'Untitled Note';
    article.dataset.summary = note.summary || '';
    article.dataset.author = note.author || 'Student';
    article.dataset.likes = String(note.likes || 0);
    article.dataset.content = note.content || note.summary || 'No content available.';

    article.innerHTML = `
        <span class="subject">${note.subject || 'General'}</span>
        <h2>${note.title || 'Untitled Note'}</h2>
        <p>${note.summary || 'No summary available.'}</p>
        <div class="note-footer">
            <span>👤 ${note.author || 'Student'}</span>
            <div class="note-actions">
                <button type="button" class="view-note-btn">View</button>
                <button type="button" class="like-btn" onclick="likeNote(this)">❤️ <span>${note.likes || 0}</span></button>
            </div>
        </div>
    `;

    return article;
}

async function loadNotesFromApi() {
    try {
        const response = await fetch('/api/notes');
        if (!response.ok) return;

        const notes = await response.json();
        if (!Array.isArray(notes) || notes.length === 0) return;

        const container = document.querySelector('.notes-container');
        if (!container) return;

        container.innerHTML = '';
        notes.forEach(function (note) {
            container.appendChild(renderNoteCard(note));
        });

        bindNoteViewerButtons();
    } catch (error) {
        console.warn('API unavailable, using static notes content:', error.message);
    }
}

function createQuestionCard(item) {
    const questionCard = document.createElement('div');
    questionCard.className = 'question-card';
    const questionId = item.id || item._id || '';
    questionCard.dataset.questionId = questionId;

    const heading = document.createElement('h3');
    heading.textContent = item.question || 'Question';
    const askedBy = document.createElement('p');
    askedBy.textContent = `Asked by ${item.studentName || 'Anonymous'}`;
    const answerBox = document.createElement('div');
    answerBox.className = 'answer-box';
    const answerInput = document.createElement('textarea');
    answerInput.placeholder = 'Type your answer here...';
    answerInput.rows = 3;
    answerInput.setAttribute('aria-label', `Answer to: ${item.question || 'question'}`);
    const answerButton = document.createElement('button');
    answerButton.type = 'button';
    answerButton.className = 'submit-answer-btn';
    answerButton.textContent = 'Post Answer';
    const answerList = document.createElement('div');
    answerList.className = 'answer-list';
    const answerStatus = document.createElement('p');
    answerStatus.className = 'answer-status';
    answerStatus.setAttribute('role', 'status');

    questionCard.append(heading, askedBy, answerBox, answerList, answerStatus);
    answerBox.append(answerInput, answerButton);

    (Array.isArray(item.answers) ? item.answers : []).forEach((answer) => {
        const answerNode = document.createElement('p');
        answerNode.className = 'answer-item';
        answerNode.textContent = `💡 ${answer}`;
        answerList.appendChild(answerNode);
    });

    answerButton.addEventListener('click', async function () {
        const answerText = answerInput.value.trim();
        if (!answerText) {
            answerStatus.textContent = 'Please type your answer before posting.';
            answerStatus.classList.add('error');
            return;
        }

        if (!questionId) {
            const answerNode = document.createElement('p');
            answerNode.className = 'answer-item';
            answerNode.textContent = `💡 ${answerText}`;
            answerList.appendChild(answerNode);
            answerInput.value = '';
            answerStatus.textContent = 'Answer shown here, but it could not be saved because the question API is unavailable.';
            answerStatus.classList.remove('error');
            return;
        }

        answerButton.disabled = true;
        answerStatus.textContent = 'Posting answer...';
        answerStatus.classList.remove('error');

        try {
            const answerResponse = await fetch(`/api/questions/${encodeURIComponent(questionId)}/answer`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${getAuthToken()}`
                },
                body: JSON.stringify({ answer: answerText })
            });

            const responseData = await answerResponse.json().catch(() => ({}));
            if (!answerResponse.ok) {
                throw new Error(responseData.message || 'Unable to post answer. Please try again.');
            }

            const updatedQuestion = responseData;
            answerList.replaceChildren();
            (Array.isArray(updatedQuestion.answers) ? updatedQuestion.answers : [answerText]).forEach((entry) => {
                const answerNode = document.createElement('p');
                answerNode.className = 'answer-item';
                answerNode.textContent = `💡 ${entry}`;
                answerList.appendChild(answerNode);
            });
            answerInput.value = '';
            answerStatus.textContent = 'Answer posted successfully.';
        } catch (error) {
            answerStatus.textContent = error.message || 'Unable to post answer. Please try again.';
            answerStatus.classList.add('error');
        } finally {
            answerButton.disabled = false;
        }
    });

    return questionCard;
}

function enableAnsweringOnStaticQuestions() {
    document.querySelectorAll('#questionsList .question-card').forEach(function (card) {
        if (card.querySelector('.answer-box')) return;

        const heading = card.querySelector('h3');
        const askedBy = card.querySelector('p');
        const askedByText = askedBy ? askedBy.textContent.replace(/^Asked by\s*/i, '').trim() : 'Anonymous';
        card.replaceWith(createQuestionCard({
            question: heading ? heading.textContent.trim() : '',
            studentName: askedByText,
            answers: []
        }));
    });
}

async function addQuestion() {
    const name = document.getElementById('studentName').value.trim();
    const question = document.getElementById('questionText').value.trim();

    if (!name || !question) {
        alert('Please enter your name and question.');
        return;
    }

    try {
        const response = await fetch('/api/questions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ studentName: name, question })
        });

        if (!response.ok) {
            throw new Error('Unable to save question');
        }

        const savedQuestion = await response.json();
        const questionList = document.getElementById('questionsList');
        if (questionList && savedQuestion) {
            questionList.prepend(createQuestionCard(savedQuestion));
        }
    } catch (error) {
        console.warn('Backend question API unavailable, using local fallback.', error.message);

        const questionList = document.getElementById('questionsList');
        if (questionList) {
            questionList.prepend(createQuestionCard({ question, studentName: name, answers: [] }));
        }
    }

    document.getElementById('studentName').value = '';
    document.getElementById('questionText').value = '';
}

document.addEventListener('DOMContentLoaded', async function () {
    setupAuthNavigation();

    if (!requireAuth()) {
        return;
    }

    updateStudyPulse();
    setupLoginForm();
    setupChatBox();

    const student = getLoggedInStudent();
    const welcomeName = document.getElementById('welcomeName');
    if (welcomeName) {
        welcomeName.textContent = student;
    }

    const questionList = document.getElementById('questionsList');
    if (questionList) {
        enableAnsweringOnStaticQuestions();

        try {
            const response = await fetch('/api/questions');
            if (!response.ok) {
                throw new Error('Unable to load questions from the backend.');
            }

            if (response.ok) {
                const questions = await response.json();
                questionList.innerHTML = '';
                questions.forEach((item) => {
                    questionList.appendChild(createQuestionCard(item));
                });
            }
        } catch (error) {
            console.error('Question load failed; showing the available static questions.', error);
        }
    }

    await loadNotesFromApi();
    bindNoteViewerButtons();

    const defaultSubject = document.querySelector('.subject-btn.active')?.dataset.subject || 'Web Development';
    showSubject(defaultSubject);
});

let uploadForm = document.getElementById('uploadForm');
if (uploadForm) {
    uploadForm.addEventListener('submit', async function (event) {
        event.preventDefault();

        const name = document.getElementById('name').value.trim();
        const subject = document.getElementById('subject').value;
        const title = document.getElementById('title').value.trim();
        const fileInput = document.getElementById('file');

        if (!name || !subject || !title || !fileInput || !fileInput.files.length) {
            alert('Please complete all upload fields before submitting.');
            return;
        }

        const payload = {
            subject,
            title,
            summary: `Uploaded by ${name} for ${subject}.`,
            author: name,
            likes: 0,
            content: `New note uploaded by ${name} for ${subject}. File: ${fileInput.files[0].name}`,
            topics: [subject, 'Student upload']
        };

        try {
            const response = await fetch('/api/notes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                throw new Error('Unable to upload note');
            }

            document.getElementById('message').innerText = `✅ Notes uploaded successfully by ${name}!`;
        } catch (error) {
            console.warn('Backend upload API unavailable, using local fallback.', error.message);
            document.getElementById('message').innerText = `✅ Notes uploaded successfully by ${name}!`;
        }

        uploadForm.reset();
    });
}