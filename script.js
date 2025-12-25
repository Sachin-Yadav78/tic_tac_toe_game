(function() {
  const modeSelection = document.getElementById('mode-selection');
  const btnPVP = document.getElementById('mode-pvp');
  const btnPVC = document.getElementById('mode-pvc');
  const gameContainer = document.getElementById('game-container');
  const board = document.getElementById('board');
  const cells = Array.from(board.querySelectorAll('.cell'));
  const status = document.getElementById('status');
  const resetBtn = document.getElementById('reset');

  let currentPlayer = 'X';
  let gameActive = false;
  let boardState = Array(9).fill(null);
  let vsComputer = false;

  const winningConditions = [
    [0,1,2], [3,4,5], [6,7,8], // rows
    [0,3,6], [1,4,7], [2,5,8], // columns
    [0,4,8], [2,4,6]           // diagonals
  ];

  function updateStatus(message) {
    status.textContent = message;
  }

  // Check if currentPlayer has won
  function checkWin() {
    return winningConditions.some(condition => {
      return condition.every(index => boardState[index] === currentPlayer);
    });
  }

  // Highlight the winning cells in green
  function highlightWin() {
    const winningLine = winningConditions.find(condition =>
      condition.every(index => boardState[index] === currentPlayer)
    );
    if (winningLine) {
      winningLine.forEach(index => {
        cells[index].style.backgroundColor = 'rgba(255,255,255,0.45)';
        cells[index].style.color = '#4caf50'; // Green highlight for winner
        cells[index].style.fontWeight = 'bold';
        cells[index].classList.remove('disabled');
        cells[index].style.cursor = 'default';
      });
    }
    cells.forEach(cell => cell.classList.add('disabled'));
  }

  function checkDraw() {
    return boardState.every(cell => cell !== null);
  }

  // Handle user clicking a cell
  function handleCellClick(e) {
    if (!gameActive) return;
    const idx = +e.target.getAttribute('data-index');
    if (boardState[idx] !== null) return;

    makeMove(idx, currentPlayer);

    if (checkWin()) {
      updateStatus(`Player ${currentPlayer} wins! 🎉`);
      gameActive = false;
      highlightWin();
      return;
    }
    if (checkDraw()) {
      updateStatus("It's a draw! 🤝");
      gameActive = false;
      return;
    }

    if (vsComputer) {
      currentPlayer = (currentPlayer === 'X' ? 'O' : 'X');
      updateStatus(`Computer's turn`);
      gameActive = false; // Pause for computer move
      setTimeout(computerMove, 600);
    } else {
      currentPlayer = (currentPlayer === 'X' ? 'O' : 'X');
      updateStatus(`Player ${currentPlayer}'s turn`);
    }
  }

  // Make a move on the board (human or computer)
  function makeMove(idx, player) {
    boardState[idx] = player;
    const cell = cells[idx];
    cell.textContent = player;
    cell.classList.add('disabled');
  }

  // Computer AI move - basic logic: win if possible, block if needed, else random
  function computerMove() {
    // Try to win
    let move = findBestMove('O');
    // Try to block user win
    if (move === -1) move = findBestMove('X');
    // Else pick random available
    if (move === -1) move = randomMove();

    if (move === -1) {
      // No moves left, draw
      updateStatus("It's a draw! 🤝");
      gameActive = false;
      return;
    }

    makeMove(move, 'O');

    if (checkWin()) {
      updateStatus('Computer wins! 🤖🎉');
      gameActive = false;
      highlightWin();
      return;
    }

    if (checkDraw()) {
      updateStatus("It's a draw! 🤝");
      gameActive = false;
      return;
    }
    currentPlayer = 'X';
    updateStatus(`Player ${currentPlayer}'s turn`);
    gameActive = true;
  }

  // Returns the index for a winning/blocking move or -1 if none found
  function findBestMove(player) {
    for (const condition of winningConditions) {
      const values = condition.map(i => boardState[i]);
      const count = values.filter(v => v === player).length;
      const emptyIndexes = condition.filter(i => boardState[i] === null);
      if (count === 2 && emptyIndexes.length === 1) {
        return emptyIndexes[0];
      }
    }
    return -1;
  }

  // Returns a random empty cell index or -1 if none
  function randomMove() {
    const emptyCells = boardState.reduce((acc, val, idx) => {
      if (val === null) acc.push(idx);
      return acc;
    }, []);
    if (emptyCells.length === 0) return -1;
    const randIndex = Math.floor(Math.random() * emptyCells.length);
    return emptyCells[randIndex];
  }

  // Reset game state and UI
  function resetGame() {
    boardState.fill(null);
    cells.forEach(cell => {
      cell.textContent = '';
      cell.classList.remove('disabled');
      cell.style.backgroundColor = 'rgba(255, 255, 255, 0.15)';
      cell.style.color = '#f0f0f5';
      cell.style.fontWeight = '900';
      cell.style.cursor = 'pointer';
    });
    currentPlayer = 'X';
    gameActive = true;
    updateStatus(`Player ${currentPlayer}'s turn`);

    // If vs computer and computer is X (not expected here), could let computer start
  }

  // Start game with selected mode
  function startGame(isVsComputer) {
    vsComputer = isVsComputer;
    modeSelection.style.display = 'none';
    gameContainer.style.display = 'flex';
    resetGame();
  }

  // Event listeners
  cells.forEach(cell => cell.addEventListener('click', handleCellClick));
  resetBtn.addEventListener('click', resetGame);
  btnPVP.addEventListener('click', () => startGame(false));
  btnPVC.addEventListener('click', () => startGame(true));
})();
