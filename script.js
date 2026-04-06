// ===== GLOBAL STATE =====
let score = 0;
let totalStars = 0;
let currentQuestion = 0;
let totalQuestions = 10;
let quizActive = false;
let timerInterval;
let timeLeft = 30;
let correctAnswer = 0;
let progress = {
    addition: 0,
    subtraction: 0,
    multiplication: 0,
    division: 0
};

// ===== LOAD SAVED DATA =====
function loadProgress() {
    const saved = localStorage.getItem('mathProgress');
    if (saved) {
        progress = JSON.parse(saved);
        updateProgressDisplay();
    }
    const savedStars = localStorage.getItem('totalStars');
    if (savedStars) {
        totalStars = parseInt(savedStars);
        document.getElementById('totalStars').textContent = totalStars;
    }
}

function saveProgress() {
    localStorage.setItem('mathProgress', JSON.stringify(progress));
    localStorage.setItem('totalStars', totalStars.toString());
}

// ===== NAVIGATION =====
function scrollToLessons() {
    document.getElementById('lessons').scrollIntoView({
        behavior: 'smooth'
    });
}

// ===== LESSON MODAL =====
const lessonData = {
    addition: {
        title: '➕ Addition',
        color: '#10B981',
        explanation: 'Addition means putting numbers TOGETHER to get a bigger number!',
        examples: ['2 + 3 = 5', '7 + 4 = 11', '15 + 8 = 23'],
        generate: () => {
            const level = document.getElementById('quizLevel').value;
            const max = level === 'easy' ? 10 : level === 'medium' ? 50 : 100;
            const a = Math.floor(Math.random() * max) + 1;
            const b = Math.floor(Math.random() * max) + 1;
            return { question: `${a} + ${b} = ?`, answer: a + b };
        }
    },
    subtraction: {
        title: '➖ Subtraction',
        color: '#FF6B6B',
        explanation: 'Subtraction means TAKING AWAY a number from another!',
        examples: ['8 - 3 = 5', '15 - 7 = 8', '25 - 12 = 13'],
        generate: () => {
            const max = 50;
            const a = Math.floor(Math.random() * max) + 10;
            const b = Math.floor(Math.random() * a) + 1;
            return { question: `${a} - ${b} = ?`, answer: a - b };
        }
    },
    multiplication: {
        title: '✖️ Multiplication',
        color: '#3B82F6',
        explanation: 'Multiplication is FAST addition! 3 × 4 means 3+3+3+3!',
        examples: ['3 × 4 = 12', '6 × 7 = 42', '8 × 9 = 72'],
        generate: () => {
            const a = Math.floor(Math.random() * 12) + 1;
            const b = Math.floor(Math.random() * 12) + 1;
            return { question: `${a} × ${b} = ?`, answer: a * b };
        }
    },
    division: {
        title: '➗ Division',
        color: '#F97316',
        explanation: 'Division means splitting into EQUAL groups!',
        examples: ['12 ÷ 3 = 4', '20 ÷ 5 = 4', '36 ÷ 6 = 6'],
        generate: () => {
            const b = Math.floor(Math.random() * 10) + 2;
            const answer = Math.floor(Math.random() * 10) + 1;
            const a = b * answer;
            return { question: `${a} ÷ ${b} = ?`, answer };
        }
    }
};

let currentLesson = null;
let practiceQuestion = null;

function openLesson(type) {
    currentLesson = type;
    const lesson = lessonData[type];

    const content = `
        <div class="lesson-intro">
            <h2>${lesson.title}</h2>
            <p style="font-size: 1.2rem; color: #666; margin-bottom: 20px;">${lesson.explanation}</p>
            
            <div class="lesson-example">
                ${lesson.examples.map(e => `<div style="margin: 10px 0;">${e}</div>`).join('')}
            </div>

            <div class="lesson-practice">
                <h3 style="font-family: 'Fredoka One'; font-size: 1.5rem; margin-bottom: 20px;">
                    🎯 Now You Try!
                </h3>
                <div class="practice-question" id="practiceQ">Loading...</div>
                <div class="practice-input">
                    <input type="number" id="practiceAnswer" placeholder="?" 
                           onkeypress="if(event.key==='Enter') checkPractice()">
                    <button class="check-btn" onclick="checkPractice()">✓ Check!</button>
                    <button class="check-btn" style="background: var(--blue);" onclick="nextPractice()">
                        ➡ Next
                    </button>
                </div>
                <div class="feedback" id="practiceFeedback"></div>
                <div style="margin-top: 20px; color: #666;">
                    Correct: <strong id="practiceCorrect">0</strong> | 
                    Tried: <strong id="practiceTried">0</strong>
                </div>
            </div>
        </div>
    `;

    document.getElementById('modalContent').innerHTML = content;
    document.getElementById('lessonModal').classList.add('active');
    loadPracticeQuestion();
}

let practiceCorrect = 0;
let practiceTried = 0;

function loadPracticeQuestion() {
    const lesson = lessonData[currentLesson];
    practiceQuestion = lesson.generate();
    document.getElementById('practiceQ').textContent = practiceQuestion.question;
    document.getElementById('practiceAnswer').value = '';
    document.getElementById('practiceFeedback').textContent = '';
    document.getElementById('practiceFeedback').className = 'feedback';
    setTimeout(() => document.getElementById('practiceAnswer').focus(), 100);
}

function checkPractice() {
    const userAnswer = parseInt(document.getElementById('practiceAnswer').value);
    const feedback = document.getElementById('practiceFeedback');
    practiceTried++;
    document.getElementById('practiceTried').textContent = practiceTried;

    if (userAnswer === practiceQuestion.answer) {
        feedback.textContent = '🎉 Correct! Amazing!';
        feedback.className = 'feedback correct';
        practiceCorrect++;
        document.getElementById('practiceCorrect').textContent = practiceCorrect;

        // Update progress
        const pct = Math.min(100, Math.round((practiceCorrect / practiceTried) * 100));
        progress[currentLesson] = Math.max(progress[currentLesson], pct);
        saveProgress();
        updateProgressDisplay();

        // Add stars
        totalStars++;
        document.getElementById('totalStars').textContent = totalStars;
        saveProgress();

        // Confetti for correct answer
        spawnMiniConfetti();

        setTimeout(loadPracticeQuestion, 1500);
    } else {
        feedback.textContent = `❌ Try again! Hint: Think about ${practiceQuestion.question.split('=')[0]}`;
        feedback.className = 'feedback wrong';
        document.getElementById('practiceAnswer').value = '';
        document.getElementById('practiceAnswer').focus();
    }
}

function nextPractice() {
    loadPracticeQuestion();
}

function closeModal() {
    document.getElementById('lessonModal').classList.remove('active');
    practiceCorrect = 0;
    practiceTried = 0;
}

// ===== QUIZ SYSTEM =====
let quizQuestions = [];
let currentQuizType = 'mixed';

function generateQuizQuestion() {
    const types = ['addition', 'subtraction', 'multiplication', 'division'];
    const type = types[Math.floor(Math.random() * types.length)];
    return lessonData[type].generate();
}

function startQuiz() {
    quizActive = true;
    score = 0;
    currentQuestion = 0;
    document.getElementById('score').textContent = '0';
    document.getElementById('qNum').textContent = '1';
    document.getElementById('startQuiz').style.display = 'none';

    quizQuestions = [];
    for (let i = 0; i < totalQuestions; i++) {
        quizQuestions.push(generateQuizQuestion());
    }

    showQuestion();
}

function showQuestion() {
    if (currentQuestion >= totalQuestions) {
        endQuiz();
        return;
    }

    const qData = quizQuestions[currentQuestion];
    correctAnswer = qData.answer;

    document.getElementById('question').textContent = qData.question;
    document.getElementById('qNum').textContent = currentQuestion + 1;

    // Generate wrong options
    const options = generateOptions(correctAnswer);
    const optionsDiv = document.getElementById('options');
    optionsDiv.innerHTML = '';

    options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.textContent = opt;
        btn.onclick = () => checkAnswer(opt, btn);
        optionsDiv.appendChild(btn);
    });

    // Start timer
    clearInterval(timerInterval);
    timeLeft = 30;
    document.getElementById('timer').textContent = timeLeft;
    timerInterval = setInterval(() => {
        timeLeft--;
        document.getElementById('timer').textContent = timeLeft;
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            timeoutQuestion();
        }
    }, 1000);
}

function generateOptions(correct) {
    const options = new Set([correct]);

    while (options.size < 4) {
        const offset = Math.floor(Math.random() * 20) - 10;
        const wrong = correct + offset;
        if (wrong !== correct && wrong >= 0) {
            options.add(wrong);
        }
    }

    // Shuffle
    return [...options].sort(() => Math.random() - 0.5);
}

function checkAnswer(selected, btn) {
    clearInterval(timerInterval);

    // Disable all buttons
    document.querySelectorAll('.option-btn').forEach(b => {
        b.onclick = null;
    });

    if (selected === correctAnswer) {
        btn.classList.add('correct');
        score++;
        totalStars++;
        document.getElementById('score').textContent = score;
        document.getElementById('totalStars').textContent = totalStars;
        spawnMiniConfetti();
    } else {
        btn.classList.add('wrong');
        // Show correct answer
        document.querySelectorAll('.option-btn').forEach(b => {
            if (parseInt(b.textContent) === correctAnswer) {
                b.classList.add('correct');
            }
        });
    }

    currentQuestion++;
    setTimeout(showQuestion, 1500);
}

function timeoutQuestion() {
    document.querySelectorAll('.option-btn').forEach(b => {
        b.onclick = null;
        if (parseInt(b.textContent) === correctAnswer) {
            b.classList.add('correct');
        }
    });
    currentQuestion++;
    setTimeout(showQuestion, 1500);
}

function endQuiz() {
    clearInterval(timerInterval);
    quizActive = false;

    const percentage = (score / totalQuestions) * 100;
    let stars = '⭐';
    let message = 'Keep practicing! You can do it!';

    if (percentage >= 90) {
        stars = '⭐⭐⭐';
        message = '🏆 Incredible! You are a Math Champion!';
        createConfetti();
    } else if (percentage >= 70) {
        stars = '⭐⭐';
        message = '👏 Great job! Almost perfect!';
    } else if (percentage >= 50) {
        stars = '⭐';
        message = '😊 Good try! Keep practicing!';
    }

    totalStars += Math.floor(percentage / 10);
    document.getElementById('totalStars').textContent = totalStars;
    saveProgress();

    document.getElementById('finalScore').textContent = `${score}/${totalQuestions}`;
    document.getElementById('starsEarned').textContent = stars;
    document.getElementById('resultMessage').textContent = message;
    document.getElementById('resultTitle').textContent =
        percentage >= 70 ? '🎉 Quiz Complete!' : '📚 Quiz Done!';

    document.getElementById('resultModal').classList.add('active');
    document.getElementById('startQuiz').style.display = 'block';

    // Reset quiz display
    document.getElementById('question').textContent = 'Click Start Quiz!';
    document.getElementById('options').innerHTML = '';
    document.getElementById('timer').textContent = '30';
}

function restartQuiz() {
    document.getElementById('resultModal').classList.remove('active');
    startQuiz();
}

function closeResult() {
    document.getElementById('resultModal').classList.remove('active');
    document.getElementById('question').textContent = 'Click Start Quiz to begin!';
    document.getElementById('options').innerHTML = '';
}

// ===== PROGRESS DISPLAY =====
function updateProgressDisplay() {
    const types = ['addition', 'subtraction', 'multiplication', 'division'];
    const ids = ['add', 'sub', 'mul', 'div'];

    types.forEach((type, i) => {
        const pct = progress[type] || 0;
        const fill = document.getElementById(`${ids[i]}Progress`);
        const score = document.getElementById(`${ids[i]}Score`);
        if (fill) fill.style.width = pct + '%';
        if (score) score.textContent = pct + '%';
    });
}

// ===== CONFETTI EFFECTS =====
function createConfetti() {
    const colors = ['#FF6B6B', '#4ECDC4', '#FFE66D', '#A855F7', '#10B981', '#F97316', '#3B82F6'];
    const container = document.getElementById('confetti-container');

    for (let i = 0; i < 100; i++) {
        setTimeout(() => {
            const piece = document.createElement('div');
            piece.className = 'confetti-piece';
            piece.style.left = Math.random() * 100 + 'vw';
            piece.style.background = colors[Math.floor(Math.random() * colors.length)];
            piece.style.animationDuration = (Math.random() * 2 + 2) + 's';
            piece.style.animationDelay = Math.random() * 1 + 's';
            piece.style.width = Math.random() * 15 + 8 + 'px';
            piece.style.height = Math.random() * 15 + 8 + 'px';
            piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '3px';
            container.appendChild(piece);

            setTimeout(() => piece.remove(), 4000);
        }, i * 30);
    }
}

function spawnMiniConfetti() {
    const colors = ['#FFE66D', '#4ECDC4', '#A855F7'];
    const container = document.getElementById('confetti-container');

    for (let i = 0; i < 15; i++) {
        const piece = document.createElement('div');
        piece.className = 'confetti-piece';
        piece.style.left = (30 + Math.random() * 40) + 'vw';
        piece.style.background = colors[Math.floor(Math.random() * colors.length)];
        piece.style.animationDuration = '1.5s';
        piece.style.width = '10px';
        piece.style.height = '10px';
        container.appendChild(piece);
        setTimeout(() => piece.remove(), 2000);
    }
}

// ===== ANIMATIONS ON SCROLL =====
function handleScroll() {
    const cards = document.querySelectorAll('.lesson-card, .progress-card');
    cards.forEach(card => {
        const rect = card.getBoundingClientRect();
        if (rect.top < window.innerHeight - 100) {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }
    });
}

// Initialize cards as hidden
document.querySelectorAll('.lesson-card, .progress-card').forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(50px)';
    card.style.transition = 'all 0.6s ease';
});

window.addEventListener('scroll', handleScroll);

// ===== KEYBOARD SUPPORT =====
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeModal();
        closeResult();
    }
});

// Click outside to close modal
document.getElementById('lessonModal').addEventListener('click', (e) => {
    if (e.target === document.getElementById('lessonModal')) {
        closeModal();
    }
});

// ===== INIT =====
window.addEventListener('load', () => {
    loadProgress();
    handleScroll();

    // Animate initial elements
    setTimeout(() => {
        document.querySelectorAll('.lesson-card, .progress-card').forEach((card, i) => {
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, i * 100);
        });
    }, 500);

    document.getElementById('question').textContent = 'Click Start Quiz to begin!';
});