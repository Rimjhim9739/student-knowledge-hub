function getLoggedInStudent() {
    return localStorage.getItem('knowledgeHubStudent') || 'Student';
}

function saveLoggedInStudent(name) {
    localStorage.setItem('knowledgeHubStudent', name);
}

function setupLoginForm() {
    const loginForm = document.getElementById('loginForm');
    if (!loginForm) return;

    loginForm.addEventListener('submit', function (event) {
        event.preventDefault();

        const name = document.getElementById('loginName').value.trim();
        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value.trim();

        if (!name || !email || !password) {
            alert('Please fill in all fields.');
            return;
        }

        saveLoggedInStudent(name);
        window.location.href = 'questions.html';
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

    return 'That’s a good question. Try reviewing your class notes and break the concept into smaller parts. You can also search for examples and practice with a small task.';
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

/* =========================
   SUBJECT DETAIL VIEW
========================= */

const subjectTopics = {
    "Web Development": [
        "HTML structure and semantic tags",
        "CSS selectors, colors and spacing",
        "Flexbox and layout design",
        "Mobile-first responsive styling",
        "Working with forms and buttons"
    ],
    "JavaScript": [
        "Variables and data types",
        "Functions and scope",
        "Arrays and objects",
        "DOM events and manipulation",
        "Async JavaScript and APIs"
    ],
    "Database": [
        "Collections and documents",
        "CRUD operations",
        "Querying and filtering",
        "Schema design",
        "Indexes and performance"
    ],
    "Cloud Computing": [
        "Virtualization basics",
        "IaaS, PaaS and SaaS",
        "Cloud deployment models",
        "Security and identity",
        "Real-world cloud use cases"
    ]
};


function showSubject(subjectName) {

    const buttons = document.querySelectorAll(".subject-btn");
    const notes = document.querySelectorAll(".note-card");

    buttons.forEach(function(button) {
        button.classList.toggle("active", button.dataset.subject === subjectName);
    });

    notes.forEach(function(note) {
        const isActive = note.dataset.subject === subjectName;
        note.classList.toggle("active", isActive);
    });

    const selectedCard = Array.from(notes).find(note => note.dataset.subject === subjectName);

    if (!selectedCard) return;

    document.getElementById("activeSubjectBadge").innerText = subjectName;
    document.getElementById("activeSubjectTitle").innerText = selectedCard.dataset.title;
    document.getElementById("activeSubjectSummary").innerText = selectedCard.dataset.summary;
    document.getElementById("activeAuthor").innerText = selectedCard.dataset.author;
    document.getElementById("activeLikes").innerText = selectedCard.dataset.likes;

    const topicList = document.getElementById("topicList");
    topicList.innerHTML = "";

    const topics = subjectTopics[subjectName] || [];

    topics.forEach(function(topic, index) {
        const item = document.createElement("div");
        item.className = "topic-item";
        item.innerHTML = `<span>${String(index + 1).padStart(2, "0")}</span> ${topic}`;
        topicList.appendChild(item);
    });

}


/* =========================
   SEARCH NOTES
========================= */

function searchNotes() {

    let input =
        document.getElementById("searchInput");

    if (!input) return;

    let searchValue =
        input.value.toLowerCase();

    let notes =
        document.querySelectorAll(".note-card");


    notes.forEach(function(note) {

        let text =
            note.innerText.toLowerCase();

        const matches = text.includes(searchValue);
        note.style.display = matches ? "block" : "none";

    });

}


/* =========================
   LIKE NOTE
========================= */

function likeNote(button) {

    let count =
        button.querySelector("span");

    let current =
        parseInt(count.innerText);

    current++;

    count.innerText = current;

    const selectedCard = document.querySelector(".note-card.active");
    if (selectedCard) {
        const activeLikes = document.getElementById("activeLikes");
        if (activeLikes) activeLikes.innerText = current;
    }

}


async function loadNotesFromApi() {
    try {
        const response = await fetch('/api/notes');
        if (!response.ok) return;

        const notes = await response.json();
        if (!Array.isArray(notes) || notes.length === 0) return;

        const container = document.querySelector('.notes-container');
        if (!container) return;

        container.innerHTML = notes.map(note => `
            <div class="note-card" data-subject="${note.subject}" data-title="${note.title}" data-summary="${note.summary}" data-author="${note.author}" data-likes="${note.likes}" data-topics="${(note.topics || []).join(', ')}">
                <span class="subject">${note.subject}</span>
                <h2>${note.title}</h2>
                <p>${note.summary}</p>
                <div class="note-footer">
                    <span>👤 ${note.author}</span>
                    <button onclick="likeNote(this)">❤️ <span>${note.likes}</span></button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.warn('API unavailable, using static notes content:', error.message);
    }
}


document.addEventListener("DOMContentLoaded", async function() {
    setupLoginForm();
    setupChatBox();

    const student = getLoggedInStudent();
    const welcomeName = document.getElementById('welcomeName');
    if (welcomeName) {
        welcomeName.textContent = student;
    }

    if (window.location.pathname.includes('questions.html')) {
        const savedStudent = localStorage.getItem('knowledgeHubStudent');
        if (!savedStudent) {
            window.location.href = 'login.html';
        }
    }

    await loadNotesFromApi();
    const defaultSubject = document.querySelector('.subject-btn.active')?.dataset.subject || 'Web Development';
    showSubject(defaultSubject);
});


/* =========================
   ADD QUESTION
========================= */

function addQuestion() {

    let name =
        document.getElementById("studentName").value;

    let question =
        document.getElementById("questionText").value;


    if (name === "" || question === "") {

        alert("Please enter your name and question.");

        return;

    }


    let questionList =
        document.getElementById("questionsList");


    let newQuestion =
        document.createElement("div");

    newQuestion.className =
        "question-card";


    newQuestion.innerHTML = `

        <h3>${question}</h3>

        <p>Asked by ${name}</p>

        <button>
            💬 Answer
        </button>

    `;


    questionList.prepend(newQuestion);


    document.getElementById("studentName").value = "";

    document.getElementById("questionText").value = "";

}


/* =========================
   UPLOAD FORM
========================= */

let uploadForm =
    document.getElementById("uploadForm");


if (uploadForm) {

    uploadForm.addEventListener(
        "submit",
        function(event) {

            event.preventDefault();


            let name =
                document.getElementById("name").value;

            let title =
                document.getElementById("title").value;


            document.getElementById("message").innerText =

                "✅ Notes uploaded successfully by "
                + name
                + "!";


            uploadForm.reset();

        }
    );

}