// Get elements from the page
var cells = document.querySelectorAll(".cell");
var board = document.getElementById("board");
var statusText = document.getElementById("status");
var restartBtn = document.getElementById("restart");
var twoPlayerBtn = document.getElementById("two-player-btn");
var computerBtn = document.getElementById("computer-btn");

// Game state
var mode = "two";            // "two" = 2 players, "computer" = vs computer
var currentPlayer = "X";
var gameBoard = ["", "", "", "", "", "", "", "", ""];
var gameActive = true;
var computerTimer = null;    // used to delay the computer's move

// All 8 ways to win (each number is a cell index 0-8)
var winPatterns = [
  [0, 1, 2], // top row
  [3, 4, 5], // middle row
  [6, 7, 8], // bottom row
  [0, 3, 6], // left column
  [1, 4, 7], // middle column
  [2, 5, 8], // right column
  [0, 4, 8], // diagonal
  [2, 4, 6]  // diagonal
];

// In computer mode: you are X and the computer is O
function isComputerTurn() {
  return mode === "computer" && currentPlayer === "O";
}

// Show whose turn it is
function showTurn() {
  if (mode === "computer") {
    if (currentPlayer === "X") {
      statusText.textContent = "Your turn (X)";
    } else {
      statusText.textContent = "Computer is thinking...";
    }
  } else {
    statusText.textContent = "Player " + currentPlayer + "'s turn";
  }
  statusText.className = "status " + currentPlayer.toLowerCase();
}

// Called when a cell is clicked
function handleCellClick(event) {
  var index = Number(event.target.dataset.index);

  // Ignore clicks when the game is over or it is the computer's turn
  if (!gameActive || isComputerTurn()) {
    return;
  }

  makeMove(index);
}

// Place the current player's mark, then check the result
function makeMove(index) {
  // Ignore the move if the cell is already taken
  if (gameBoard[index] !== "") {
    return;
  }

  gameBoard[index] = currentPlayer;
  cells[index].textContent = currentPlayer;
  cells[index].classList.add(currentPlayer.toLowerCase());

  var winningPattern = getWinningPattern();

  if (winningPattern !== null) {
    endGameWithWin(winningPattern);
  } else if (isDraw()) {
    endGameWithDraw();
  } else {
    switchPlayer();
  }
}

// Switch between X and O
function switchPlayer() {
  if (currentPlayer === "X") {
    currentPlayer = "O";
  } else {
    currentPlayer = "X";
  }
  showTurn();

  // If it is the computer's turn, wait a moment and then play
  if (isComputerTurn()) {
    computerTimer = setTimeout(computerMove, 600);
  }
}

// ---------- Computer player ----------

// Look for a move that completes a line for the given player.
// Returns the cell index, or -1 if there is no such move.
function findWinningMove(player) {
  for (var i = 0; i < winPatterns.length; i++) {
    var count = 0;
    var emptyCell = -1;

    for (var j = 0; j < 3; j++) {
      var index = winPatterns[i][j];
      if (gameBoard[index] === player) {
        count++;
      } else if (gameBoard[index] === "") {
        emptyCell = index;
      }
    }

    // Two marks in the line and one empty cell = winning move
    if (count === 2 && emptyCell !== -1) {
      return emptyCell;
    }
  }
  return -1;
}

function computerMove() {
  if (!gameActive) {
    return;
  }

  // 1. Win if possible
  var move = findWinningMove("O");

  // 2. Otherwise block the player from winning
  if (move === -1) {
    move = findWinningMove("X");
  }

  // 3. Otherwise take the center
  if (move === -1 && gameBoard[4] === "") {
    move = 4;
  }

  // 4. Otherwise pick a random empty cell
  if (move === -1) {
    var emptyCells = [];
    for (var i = 0; i < gameBoard.length; i++) {
      if (gameBoard[i] === "") {
        emptyCells.push(i);
      }
    }
    move = emptyCells[Math.floor(Math.random() * emptyCells.length)];
  }

  makeMove(move);
}

// ---------- Win / draw checks ----------

// Returns the winning pattern, or null if nobody has won yet
function getWinningPattern() {
  for (var i = 0; i < winPatterns.length; i++) {
    var a = winPatterns[i][0];
    var b = winPatterns[i][1];
    var c = winPatterns[i][2];

    if (gameBoard[a] !== "" && gameBoard[a] === gameBoard[b] && gameBoard[a] === gameBoard[c]) {
      return winPatterns[i];
    }
  }
  return null;
}

// The game is a draw when every cell is filled
function isDraw() {
  for (var i = 0; i < gameBoard.length; i++) {
    if (gameBoard[i] === "") {
      return false;
    }
  }
  return true;
}

function endGameWithWin(pattern) {
  gameActive = false;
  board.classList.add("game-over");

  if (mode === "computer") {
    if (currentPlayer === "X") {
      statusText.textContent = "You win!";
    } else {
      statusText.textContent = "Computer wins!";
    }
  } else {
    statusText.textContent = "Player " + currentPlayer + " wins!";
  }
  statusText.className = "status " + currentPlayer.toLowerCase();

  // Highlight the three winning cells
  for (var i = 0; i < pattern.length; i++) {
    cells[pattern[i]].classList.add("win");
  }
}

function endGameWithDraw() {
  gameActive = false;
  board.classList.add("game-over");
  statusText.textContent = "It's a draw!";
  statusText.className = "status draw";
}

// ---------- Restart and mode ----------

// Reset everything to start a new game
function restartGame() {
  clearTimeout(computerTimer);

  currentPlayer = "X";
  gameBoard = ["", "", "", "", "", "", "", "", ""];
  gameActive = true;
  board.classList.remove("game-over");

  for (var i = 0; i < cells.length; i++) {
    cells[i].textContent = "";
    cells[i].classList.remove("x", "o", "win");
  }

  showTurn();
}

// Change between 2 players and vs computer (this also restarts the game)
function setMode(newMode) {
  mode = newMode;

  if (mode === "two") {
    twoPlayerBtn.classList.add("active");
    computerBtn.classList.remove("active");
  } else {
    computerBtn.classList.add("active");
    twoPlayerBtn.classList.remove("active");
  }

  restartGame();
}

// Add event listeners
for (var i = 0; i < cells.length; i++) {
  cells[i].addEventListener("click", handleCellClick);
}
restartBtn.addEventListener("click", restartGame);
twoPlayerBtn.addEventListener("click", function () {
  setMode("two");
});
computerBtn.addEventListener("click", function () {
  setMode("computer");
});

// Show the first turn when the page loads
showTurn();
