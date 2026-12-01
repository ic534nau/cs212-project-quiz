
const quizForm = document.getElementById("quiz-form");
const resultsSection = document.getElementById("results");
const scoreDisplay = document.getElementById("score");

const questionBankFile = "questions.json";

// Load questions from the JSON file
async function loadQuestionBank() {
    try {
        const response = await fetch(questionBankFile);

        if (!response.ok) {
            throw new Error("Unable to load question bank");
        }

        const questions = await response.json();

        console.log("Question bank loaded:", questions);

        return questions;
    }
    catch (error) {
        console.error("Error loading questions:", error);
        return [];
    }
}

// Initialize bank
loadQuestionBank();
// Quiz Timer
let timeLeft = 600; // 10 minutes

const timerDisplay = document.getElementById("time");

const countdown = setInterval(function() {

    timeLeft--;

    let minutes = Math.floor(timeLeft / 60);
    let seconds = timeLeft % 60;

    timerDisplay.textContent =
        minutes + ":" + (seconds < 10 ? "0" : "") + seconds;

    if (timeLeft === 0) {
        clearInterval(countdown);
        alert("Time is up!");
        quizForm.requestSubmit();
    }

}, 1000);
// Retake Quiz
retakeButton.addEventListener("click", function() {
    quizForm.reset();
    scoreDisplay.textContent = "Your score will appear here.";
    resultsSection.style.display = "none";
});
