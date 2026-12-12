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
        scores[winner] += 1;
        updateScores();
        resultIcon.textContent = "✦";
        resultTitle.textContent = `Player ${winner} takes the round!`;
        resultSubtitle.textContent = "Beautifully played. Ready for another?";
        turnMessage.textContent = `Player ${winner} wins`;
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

updateTurnDisplay();
updateScores();
