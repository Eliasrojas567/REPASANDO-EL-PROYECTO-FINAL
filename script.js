let questionsBank = [];
let currentQuestions = [];
let currentQuestionIndex = 0;
let currentScore = 0;

const REWARD_LEVELS = [
    100, 200, 300, 500, 1000, 
    2000, 4000, 8000, 16000, 32000, 
    64000, 125000, 250000, 500000, 1000000
];

const screens = {
    start: document.getElementById('start-screen'),
    game: document.getElementById('game-screen'),
    end: document.getElementById('end-screen')
};

const ui = {
    questionText: document.getElementById('question-text'),
    qTopic: document.getElementById('question-topic'),
    options: document.querySelectorAll('.btn-option'),
    score: document.getElementById('score'),
    qNumber: document.getElementById('question-number'),
    endTitle: document.getElementById('end-title'),
    endMsg: document.getElementById('end-message'),
    btn5050: document.getElementById('btn-5050'),
    btnCall: document.getElementById('btn-call'),
    btnAudience: document.getElementById('btn-audience'),
    modal: document.getElementById('explanation-modal'),
    modalTitle: document.getElementById('explanation-title'),
    modalText: document.getElementById('explanation-text'),
    btnNextQuestion: document.getElementById('btn-next-question')
};

function shuffle(array) {
    let currentIndex = array.length, randomIndex;
    while (currentIndex != 0) {
      randomIndex = Math.floor(Math.random() * currentIndex);
      currentIndex--;
      [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
    }
    return array;
}

// Fetch questions
async function loadQuestions() {
    try {
        const response = await fetch('questions.json');
        questionsBank = await response.json();
        console.log(`Loaded ${questionsBank.length} questions`);
    } catch (e) {
        console.error("Error loading questions", e);
        ui.questionText.innerText = "Error cargando las preguntas. Asegúrate de estar corriendo en un servidor local para que fetch() funcione.";
    }
}

function showScreen(screenName) {
    Object.values(screens).forEach(s => s.classList.remove('active'));
    screens[screenName].classList.add('active');
}

function startGame() {
    if (questionsBank.length === 0) {
        alert("Las preguntas aún no han cargado.");
        return;
    }
    
    // Select 15 truly random questions using Fisher-Yates shuffle
    currentQuestions = shuffle([...questionsBank]).slice(0, 15);
    currentQuestionIndex = 0;
    currentScore = 0;
    
    // Reset lifelines
    ui.btn5050.disabled = false;
    ui.btnCall.disabled = false;
    ui.btnAudience.disabled = false;
    
    updateScore();
    loadQuestion();
    showScreen('game');
}

function loadQuestion() {
    const q = currentQuestions[currentQuestionIndex];
    ui.questionText.innerText = q.question;
    ui.qTopic.innerText = q.topic || "General";
    ui.qNumber.innerText = currentQuestionIndex + 1;
    
    ui.options.forEach((btn, i) => {
        btn.classList.remove('selected', 'correct', 'wrong', 'hidden');
        btn.disabled = false;
        if (q.options[i]) {
            btn.querySelector('.opt-text').innerText = q.options[i];
            btn.style.display = 'flex';
        } else {
            btn.style.display = 'none';
        }
    });
}

function checkAnswer(selectedIndex) {
    const q = currentQuestions[currentQuestionIndex];
    const selectedBtn = ui.options[selectedIndex];
    const selectedAnswer = selectedBtn.querySelector('.opt-text').innerText;
    const isCorrect = (selectedAnswer === q.answer);
    
    // Disable all buttons
    ui.options.forEach(btn => btn.disabled = true);
    selectedBtn.classList.add('selected');
    
    setTimeout(() => {
        if (isCorrect) {
            selectedBtn.classList.add('correct');
        } else {
            selectedBtn.classList.add('wrong');
            // Show correct answer
            ui.options.forEach(btn => {
                if (btn.querySelector('.opt-text').innerText === q.answer) {
                    btn.classList.add('correct');
                }
            });
        }
        
        // Show explanation modal after the animation blink
        setTimeout(() => showExplanation(isCorrect, q), 1500);

    }, 1000);
}

function showExplanation(isCorrect, questionObj) {
    if (isCorrect) {
        ui.modalTitle.innerText = "¡Correcto!";
        ui.modalTitle.className = "correct-text";
    } else {
        ui.modalTitle.innerText = "¡Incorrecto!";
        ui.modalTitle.className = "wrong-text";
    }
    
    ui.modalText.innerText = questionObj.explanation || "No hay explicación disponible para esta pregunta.";
    
    // Configure next button
    ui.btnNextQuestion.onclick = () => {
        ui.modal.classList.add('hidden');
        if (isCorrect) {
            currentScore = REWARD_LEVELS[currentQuestionIndex];
            currentQuestionIndex++;
            updateScore();
            
            if (currentQuestionIndex >= 15) {
                endGame(true);
            } else {
                loadQuestion();
            }
        } else {
            endGame(false);
        }
    };
    
    ui.modal.classList.remove('hidden');
}

function updateScore() {
    ui.score.innerText = currentScore.toLocaleString();
}

function endGame(won) {
    showScreen('end');
    if (won) {
        ui.endTitle.innerText = "¡FELICIDADES MILLONARIO!";
        ui.endTitle.style.color = "var(--gold)";
        ui.endMsg.innerText = `Has respondido las 15 preguntas correctamente y ganado $1,000,000.\nEres un experto en el proyecto del parqueadero.`;
    } else {
        ui.endTitle.innerText = "Fin del Juego";
        ui.endTitle.style.color = "#e74c3c";
        ui.endMsg.innerText = `Te llevas a casa $${currentScore.toLocaleString()}.\n¡Sigue estudiando el código fuente!`;
    }
}

// Lifelines
ui.btn5050.onclick = () => {
    ui.btn5050.disabled = true;
    const q = currentQuestions[currentQuestionIndex];
    let wrongOptions = [];
    ui.options.forEach((btn, i) => {
        if (btn.querySelector('.opt-text').innerText !== q.answer) {
            wrongOptions.push(btn);
        }
    });
    
    // Hide 2 wrong options
    wrongOptions = shuffle(wrongOptions).slice(0, 2);
    wrongOptions.forEach(btn => {
        btn.classList.add('hidden');
        btn.disabled = true;
    });
};

ui.btnCall.onclick = () => {
    ui.btnCall.disabled = true;
    const q = currentQuestions[currentQuestionIndex];
    alert(`Elias (Admin) dice: "Estoy bastante seguro de que la respuesta es: ${q.answer}"`);
};

ui.btnAudience.onclick = () => {
    ui.btnAudience.disabled = true;
    const q = currentQuestions[currentQuestionIndex];
    alert(`El público ha votado.\nEl 85% opina que la respuesta es: ${q.answer}`);
};

// Event Listeners
document.getElementById('btn-start').onclick = startGame;
document.getElementById('btn-restart').onclick = startGame;
ui.options.forEach((btn, index) => {
    btn.onclick = () => checkAnswer(index);
});

// Init
window.onload = loadQuestions;
