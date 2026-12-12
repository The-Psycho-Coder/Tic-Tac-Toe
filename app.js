const cells = Array.from(document.querySelectorAll(".cell"));
const turnMessage = document.querySelector("#turn-message");
const turnIndicator = document.querySelector("#turn-indicator");
const playerOCard = document.querySelector("#player-o-card");
const playerXCard = document.querySelector("#player-x-card");
const scoreO = document.querySelector("#score-o");
const scoreX = document.querySelector("#score-x");
const resultBanner = document.querySelector("#result-banner");
const resultIcon = document.querySelector("#result-icon");
const resultTitle = document.querySelector("#result-title");
const resultSubtitle = document.querySelector("#result-subtitle");
const playAgainButton = document.querySelector("#play-again-button");
const resetRoundButton = document.querySelector("#reset-round-button");
const resetScoresButton = document.querySelector("#reset-scores-button");
const soundToggle = document.querySelector("#sound-toggle");
const soundLabel = document.querySelector("#sound-label");
const gameCard = document.querySelector(".game-card");
const celebration = document.querySelector("#celebration");

const winPatterns = [
    [0, 1, 2],
    [0, 3, 6],
    [0, 4, 8],
    [1, 4, 7],
    [2, 5, 8],
    [3, 4, 5],
    [6, 7, 8],
    [2, 4, 6]
];

const scores = { O: 0, X: 0 };
let board = Array(9).fill("");
let currentPlayer = "O";
let gameOver = false;
let soundEnabled = true;
let audioContext;
let celebrationTimer;

const getAudioContext = () => {
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) {
        return null;
    }

    if (!audioContext) {
        audioContext = new AudioContextConstructor();
    }
    if (audioContext.state === "suspended") {
        audioContext.resume();
    }

    return audioContext;
};

const playNotes = (notes, spacing, duration, volume, waveform) => {
    if (!soundEnabled) {
        return;
    }

    const context = getAudioContext();
    if (!context) {
        soundEnabled = false;
        soundToggle.disabled = true;
        soundLabel.textContent = "Sound unavailable";
        soundToggle.setAttribute("aria-pressed", "false");
        return;
    }

    const startTime = context.currentTime + 0.015;
    notes.forEach((frequency, index) => {
        const noteStart = startTime + index * spacing;
        const oscillator = context.createOscillator();
        const gain = context.createGain();

        oscillator.type = waveform;
        oscillator.frequency.setValueAtTime(frequency, noteStart);
        oscillator.frequency.exponentialRampToValueAtTime(frequency * 0.82, noteStart + duration);
        gain.gain.setValueAtTime(0.0001, noteStart);
        gain.gain.exponentialRampToValueAtTime(volume, noteStart + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, noteStart + duration);

        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(noteStart);
        oscillator.stop(noteStart + duration + 0.02);
    });
};

const playMoveSound = (mark) => {
    playNotes([mark === "O" ? 560 : 700], 0, 0.11, 0.035, "triangle");
};

const playWinSound = () => {
    playNotes([523.25, 659.25, 783.99, 1046.5], 0.12, 0.3, 0.045, "sine");
};

const startCelebration = () => {
    const colors = ["#ffb45c", "#a99bff", "#88e0b0", "#f5f6fb", "#ff8ba7"];
    celebration.replaceChildren();

    for (let index = 0; index < 42; index += 1) {
        const piece = document.createElement("span");
        piece.className = "confetti-piece";
        piece.style.setProperty("--x", `${Math.random() * 100}%`);
        piece.style.setProperty("--drift", `${Math.random() * 30 - 15}vw`);
        piece.style.setProperty("--duration", `${2.2 + Math.random() * 1.8}s`);
        piece.style.setProperty("--delay", `${Math.random() * 0.3}s`);
        piece.style.setProperty("--size", `${5 + Math.random() * 7}px`);
        piece.style.setProperty("--color", colors[Math.floor(Math.random() * colors.length)]);
        piece.classList.toggle("confetti-circle", Math.random() > 0.65);
        celebration.append(piece);
    }

    window.clearTimeout(celebrationTimer);
    celebrationTimer = window.setTimeout(() => {
        celebration.replaceChildren();
    }, 4700);
};

const updateTurnDisplay = () => {
    const isPlayerO = currentPlayer === "O";
    turnMessage.textContent = `Player ${currentPlayer}'s turn`;
    turnIndicator.classList.toggle("player-x-turn", !isPlayerO);
    playerOCard.classList.toggle("is-active", isPlayerO);
    playerXCard.classList.toggle("is-active", !isPlayerO);
};

const updateScores = () => {
    scoreO.textContent = scores.O;
    scoreX.textContent = scores.X;
};

const updateCell = (cell, index, mark) => {
    cell.textContent = mark;
    cell.disabled = true;
    cell.classList.add(mark === "O" ? "mark-o" : "mark-x", "just-played");
    cell.setAttribute("aria-label", `Cell ${index + 1}, ${mark}`);
};

const finishGame = (winner, winningPattern) => {
    gameOver = true;
    cells.forEach((cell) => {
        cell.disabled = true;
    });

    if (winner) {
        winningPattern.forEach((index) => {
            cells[index].classList.add("winning-cell");
        });
        gameCard.classList.add("winner-celebration");
        scores[winner] += 1;
        updateScores();
        resultIcon.textContent = "✦";
        resultTitle.textContent = `Player ${winner} takes the round!`;
        resultSubtitle.textContent = "Beautifully played. Ready for another?";
        turnMessage.textContent = `Player ${winner} wins`;
        playWinSound();
        startCelebration();
    } else {
        resultIcon.textContent = "↔";
        resultTitle.textContent = "It's a draw!";
        resultSubtitle.textContent = "Too close to call. Give it another go?";
        turnMessage.textContent = "Round drawn";
    }

    resultBanner.hidden = false;
};

const findWinningPattern = () => winPatterns.find(([first, second, third]) => (
    board[first] !== "" &&
    board[first] === board[second] &&
    board[second] === board[third]
));

const playMove = (index) => {
    if (gameOver || board[index] !== "") {
        return;
    }

    board[index] = currentPlayer;
    updateCell(cells[index], index, currentPlayer);
    playMoveSound(currentPlayer);

    const winningPattern = findWinningPattern();
    if (winningPattern) {
        finishGame(currentPlayer, winningPattern);
        return;
    }

    if (board.every((cell) => cell !== "")) {
        finishGame(null, null);
        return;
    }

    currentPlayer = currentPlayer === "O" ? "X" : "O";
    updateTurnDisplay();
};

const resetRound = () => {
    board = Array(9).fill("");
    currentPlayer = "O";
    gameOver = false;
    resultBanner.hidden = true;
    gameCard.classList.remove("winner-celebration");
    celebration.replaceChildren();
    window.clearTimeout(celebrationTimer);

    cells.forEach((cell, index) => {
        cell.disabled = false;
        cell.textContent = "";
        cell.classList.remove("mark-o", "mark-x", "just-played", "winning-cell");
        cell.setAttribute("aria-label", `Cell ${index + 1}, empty`);
    });

    updateTurnDisplay();
};

cells.forEach((cell, index) => {
    cell.addEventListener("click", () => playMove(index));
    cell.addEventListener("animationend", () => {
        cell.classList.remove("just-played");
    });
});

playAgainButton.addEventListener("click", resetRound);
resetRoundButton.addEventListener("click", resetRound);
resetScoresButton.addEventListener("click", () => {
    scores.O = 0;
    scores.X = 0;
    updateScores();
    resetRound();
});

soundToggle.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundLabel.textContent = soundEnabled ? "Sound on" : "Sound off";
    soundToggle.setAttribute("aria-pressed", String(soundEnabled));
});

updateTurnDisplay();
updateScores();
