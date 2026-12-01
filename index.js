const quizForm = document.getElementById("quiz-form");
const questionsContainer = document.getElementById("questions-container");
const resultsSection = document.getElementById("results");
const scoreDisplay = document.getElementById("score");
const submissionMessage = document.getElementById("submission-message");
const answerReview = document.getElementById("answer-review");
const retakeButton = document.getElementById("retake-btn");
const submitButton = document.getElementById("submit-btn");
const timerDisplay = document.getElementById("time");
const quizMessage = document.getElementById("quiz-message");

const questionBankFile = "questions.json";

let questionBank = [];
let timeLeft = 600;
let countdown;
let quizSubmitted = false;

// Randomize question order
function shuffleQuestions(questions) {
    const shuffledQuestions = [...questions];

    for (let i = shuffledQuestions.length - 1; i > 0; i--) {
        const randomIndex = Math.floor(Math.random() * (i + 1));

        [shuffledQuestions[i], shuffledQuestions[randomIndex]] =
            [shuffledQuestions[randomIndex], shuffledQuestions[i]];
    }

    return shuffledQuestions;
}

// Load questions from JSON
async function loadQuestionBank() {
    try {
        const response = await fetch(questionBankFile);

        if (!response.ok) {
            throw new Error("Unable to load question bank.");
        }

        const questions = await response.json();

        if (!Array.isArray(questions) || questions.length === 0) {
            throw new Error("The question bank is empty or has an invalid format.");
        }

        questionBank = questions;
        startQuiz();
    }
    catch (error) {
        console.error("Error loading questions:", error);
        quizMessage.textContent =
            "The quiz questions could not be loaded. Please check questions.json and refresh the page.";
    }
}

// Display questions from JSON
function displayQuestions() {
    questionsContainer.innerHTML = "";

    const shuffledQuestions = shuffleQuestions(questionBank);

    shuffledQuestions.forEach(function(question, index) {
        const questionCard = document.createElement("div");
        questionCard.className = "question";
        questionCard.id = question.id;

        const heading = document.createElement("h3");
        heading.textContent = "Question " + (index + 1);
        questionCard.appendChild(heading);

        const image = document.createElement("img");
        image.src = question.image;
        image.alt = "Image for question " + (index + 1);
        questionCard.appendChild(image);

        const questionText = document.createElement("p");
        questionText.textContent = question.question;
        questionCard.appendChild(questionText);

        question.choices.forEach(function(choice) {
            const label = document.createElement("label");
            label.className = "answer-choice";

            const radio = document.createElement("input");
            radio.type = "radio";
            radio.name = question.id;
            radio.value = choice.value;
            radio.className = "answer";

            label.appendChild(radio);
            label.appendChild(document.createTextNode(choice.text));
            questionCard.appendChild(label);
        });

        questionsContainer.appendChild(questionCard);
    });
}

// Start or restart the quiz
function startQuiz() {
    clearInterval(countdown);

    quizSubmitted = false;
    timeLeft = 600;

    quizForm.reset();
    resultsSection.hidden = true;
    quizMessage.textContent = "";
    scoreDisplay.textContent = "Your score will appear here.";
    submissionMessage.textContent = "";
    answerReview.innerHTML = "";

    displayQuestions();
    submitButton.disabled = false;
    submitButton.textContent = "Submit Quiz";
    timerDisplay.textContent = "10:00";

    countdown = setInterval(updateTimer, 1000);
}

// Update countdown timer
function updateTimer() {
    timeLeft--;

    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    timerDisplay.textContent =
        minutes + ":" + (seconds < 10 ? "0" : "") + seconds;

    if (timeLeft <= 0) {
        clearInterval(countdown);
        submitQuiz(true);
    }
}

// Check answers and display the final score + answer review
function submitQuiz(timeExpired) {
    if (quizSubmitted) {
        return;
    }

    quizSubmitted = true;
    clearInterval(countdown);

    let score = 0;
    answerReview.innerHTML = "";

    questionBank.forEach(function(question) {
        const selectedAnswer = quizForm.querySelector(
            'input[name="' + question.id + '"]:checked'
        );

        const selectedValue = selectedAnswer ? selectedAnswer.value : "";
        const correctChoice = question.choices.find(function(choice) {
            return choice.value === question.correctAnswer;
        });

        const questionCard = document.getElementById(question.id);
        const feedback = document.createElement("p");
        feedback.className = "question-feedback";

        if (selectedValue === question.correctAnswer) {
            score++;
            feedback.textContent = "Correct!";
            questionCard.classList.add("correct-answer");
        }
        else {
            const selectedChoice = question.choices.find(function(choice) {
                return choice.value === selectedValue;
            });

            if (selectedChoice) {
                feedback.textContent =
                    "Incorrect. Your answer: " + selectedChoice.text +
                    ". Correct answer: " + correctChoice.text + ".";
            }
            else {
                feedback.textContent =
                    "Not answered. Correct answer: " + correctChoice.text + ".";
            }

            questionCard.classList.add("incorrect-answer");
        }

        questionCard.appendChild(feedback);

        const reviewItem = document.createElement("p");
        reviewItem.className = "review-item";
        reviewItem.textContent =
            question.question + " — Correct answer: " + correctChoice.text;
        answerReview.appendChild(reviewItem);
    });

    scoreDisplay.textContent =
        "You scored " + score + " out of " + questionBank.length + ".";

    if (timeExpired) {
        submissionMessage.textContent =
            "Time is up. Your quiz was submitted automatically.";
    }
    else {
        submissionMessage.textContent = "Your quiz has been submitted.";
    }

    submitButton.disabled = true;
    submitButton.textContent = "Quiz Submitted";
    resultsSection.hidden = false;
    resultsSection.scrollIntoView({ behavior: "smooth" });
}

// Submit quiz when submit is clicked
quizForm.addEventListener("submit", function(event) {
    event.preventDefault();
    submitQuiz(false);
});

// Reset the quiz and start new attempt
retakeButton.addEventListener("click", function() {
    startQuiz();
    window.scrollTo({ top: 0, behavior: "smooth" });
});

// Load question bank
loadQuestionBank();
