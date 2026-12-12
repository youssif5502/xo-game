const cells = document.querySelectorAll(".cell");
const statusText = document.getElementById("status");
const resetBtn = document.getElementById("reset-btn");
const modeCpuBtn = document.getElementById("mode-cpu");
const modeFriendBtn = document.getElementById("mode-friend");
const labelX = document.getElementById("label-x");
const labelO = document.getElementById("label-o");
const scoreXEl = document.getElementById("score-x");
const scoreOEl = document.getElementById("score-o");
const scoreDrawEl = document.getElementById("score-draw");

let board = ["", "", "", "", "", "", "", "", ""];
let currentPlayer = "X";
let gameActive = true;
let gameMode = "cpu";
let cpuTimeout = null;
const scores = { X: 0, O: 0, draw: 0 };

const winConditions = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function setMode(mode) {
  if (gameMode === mode) return;
  gameMode = mode;

  modeCpuBtn.classList.toggle("active", mode === "cpu");
  modeFriendBtn.classList.toggle("active", mode === "friend");

  labelX.textContent = mode === "cpu" ? "You (X)" : "Player X";
  labelO.textContent = mode === "cpu" ? "Computer (O)" : "Player O";

  scores.X = 0;
  scores.O = 0;
  scores.draw = 0;
  updateScoreboard();
  resetGame();
}

function handleCellClick(event) {
  const cell = event.target;
  const index = Number(cell.dataset.index);

  if (board[index] !== "" || !gameActive) return;
  if (gameMode === "cpu" && currentPlayer === "O") return;

  makeMove(index, currentPlayer);

  if (gameActive && gameMode === "cpu" && currentPlayer === "O") {
    statusText.textContent = "Computer is thinking...";
    statusText.style.color = "#f43f5e";

    cpuTimeout = setTimeout(() => {
      const cpuIndex = getBestCpuMove();
      if (cpuIndex !== undefined && gameActive) {
        makeMove(cpuIndex, "O");
      }
    }, 350);
  }
}

function makeMove(index, player) {
  board[index] = player;
  cells[index].textContent = player;
  cells[index].classList.add(player.toLowerCase());
  checkResult();
}

function getBestCpuMove() {
  for (const [a, b, c] of winConditions) {
    const line = [board[a], board[b], board[c]];
    if (line.filter((v) => v === "O").length === 2 && line.includes("")) {
      return [a, b, c][line.indexOf("")];
    }
  }

  for (const [a, b, c] of winConditions) {
    const line = [board[a], board[b], board[c]];
    if (line.filter((v) => v === "X").length === 2 && line.includes("")) {
      return [a, b, c][line.indexOf("")];
    }
  }

  if (board[4] === "") return 4;

  const available = board
    .map((val, idx) => (val === "" ? idx : null))
    .filter((val) => val !== null);

  return available[Math.floor(Math.random() * available.length)];
}

function checkResult() {
  let winningCombo = null;

  for (const condition of winConditions) {
    const [a, b, c] = condition;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      winningCombo = condition;
      break;
    }
  }

  if (winningCombo) {
    winningCombo.forEach((index) => cells[index].classList.add("win"));
    scores[currentPlayer]++;
    updateScoreboard();

    if (gameMode === "cpu") {
      statusText.textContent =
        currentPlayer === "X" ? "You Win!" : "Computer Wins!";
    } else {
      statusText.textContent = `Player ${currentPlayer} Wins!`;
    }

    statusText.style.color = "#22c55e";
    gameActive = false;
    return;
  }

  if (!board.includes("")) {
    scores.draw++;
    updateScoreboard();
    statusText.textContent = "It's a Draw!";
    statusText.style.color = "#eab308";
    gameActive = false;
    return;
  }

  currentPlayer = currentPlayer === "X" ? "O" : "X";

  if (gameMode === "cpu") {
    statusText.textContent =
      currentPlayer === "X" ? "Your Turn (X)" : "Computer's Turn (O)";
  } else {
    statusText.textContent = `Player ${currentPlayer}'s Turn`;
  }

  statusText.style.color = currentPlayer === "X" ? "#38bdf8" : "#f43f5e";
}

function updateScoreboard() {
  scoreXEl.textContent = scores.X;
  scoreOEl.textContent = scores.O;
  scoreDrawEl.textContent = scores.draw;
}

function resetGame() {
  clearTimeout(cpuTimeout);
  board = ["", "", "", "", "", "", "", "", ""];
  currentPlayer = "X";
  gameActive = true;

  statusText.textContent =
    gameMode === "cpu" ? "Your Turn (X)" : "Player X's Turn";
  statusText.style.color = "#38bdf8";

  cells.forEach((cell) => {
    cell.textContent = "";
    cell.classList.remove("x", "o", "win");
  });
}

cells.forEach((cell) => cell.addEventListener("click", handleCellClick));
resetBtn.addEventListener("click", resetGame);
modeCpuBtn.addEventListener("click", () => setMode("cpu"));
modeFriendBtn.addEventListener("click", () => setMode("friend"));