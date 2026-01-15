// ===== GAME STATE =====
let board = ['', '', '', '', '', '', '', '', ''];
let currentPlayer = 'X';
let gameMode = 'pvp'; // 'pvp', 'easy', 'hard'
let gameActive = true;
let scores = { X: 0, O: 0, draws: 0 };

// ===== WINNING COMBINATIONS =====
const winPatterns = [
    [0, 1, 2], // Top row
    [3, 4, 5], // Middle row
    [6, 7, 8], // Bottom row
    [0, 3, 6], // Left column
    [1, 4, 7], // Middle column
    [2, 5, 8], // Right column
    [0, 4, 8], // Diagonal
    [2, 4, 6]  // Anti-diagonal
];

// ===== DOM ELEMENTS =====
const cells = document.querySelectorAll('.cell');
const turnText = document.getElementById('turnText');
const turnSymbol = document.getElementById('turnSymbol');
const scoreX = document.getElementById('scoreX');
const scoreO = document.getElementById('scoreO');
const drawsElement = document.getElementById('draws');
const resultModal = document.getElementById('resultModal');
const resultText = document.getElementById('resultText');
const resultIcon = document.getElementById('resultIcon');
const modeSelection = document.getElementById('modeSelection');
const gameContainer = document.getElementById('gameContainer');
const playerOLabel = document.getElementById('playerOLabel');

// ===== SOUND EFFECTS =====
const clickSound = document.getElementById('clickSound');
const winSound = document.getElementById('winSound');

function playSound(sound) {
    sound.currentTime = 0;
    sound.play().catch(() => {}); // Ignore autoplay errors
}

// ===== START GAME =====
function startGame(mode) {
    gameMode = mode;
    modeSelection.style.display = 'none';
    gameContainer.style.display = 'block';
    
    // Update label based on mode
    if (mode === 'pvp') {
        playerOLabel.textContent = 'Player O';
    } else {
        playerOLabel.textContent = 'AI';
    }
    
    resetBoard();
}

// ===== CELL CLICK HANDLER =====
cells.forEach(cell => {
    cell.addEventListener('click', () => handleCellClick(cell));
});

function handleCellClick(cell) {
    const index = cell.dataset.index;
    
    // Check if valid move
    if (board[index] !== '' || !gameActive) return;
    
    // Make move
    makeMove(index);
    
    // Check for AI move
    if (gameActive && gameMode !== 'pvp' && currentPlayer === 'O') {
        setTimeout(() => {
            aiMove();
        }, 500);
    }
}

// ===== MAKE MOVE =====
function makeMove(index) {
    board[index] = currentPlayer;
    const cell = cells[index];
    cell.textContent = currentPlayer;
    cell.classList.add(currentPlayer.toLowerCase(), 'taken');
    
    playSound(clickSound);
    
    // Check for winner
    const winner = checkWinner();
    if (winner) {
        handleWin(winner);
        return;
    }
    
    // Check for draw
    if (board.every(cell => cell !== '')) {
        handleDraw();
        return;
    }
    
    // Switch player
    switchPlayer();
}

// ===== CHECK WINNER =====
function checkWinner() {
    for (const pattern of winPatterns) {
        const [a, b, c] = pattern;
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return { player: board[a], pattern };
        }
    }
    return null;
}

// ===== HANDLE WIN =====
function handleWin(winner) {
    gameActive = false;
    scores[winner.player]++;
    updateScoreboard();
    
    // Highlight winning cells
    winner.pattern.forEach(index => {
        cells[index].classList.add('winner');
    });
    
    playSound(winSound);
    
    // Show result
    setTimeout(() => {
        if (gameMode !== 'pvp' && winner.player === 'O') {
            resultIcon.textContent = '🤖';
            resultText.textContent = 'AI Wins!';
        } else {
            resultIcon.textContent = '🏆';
            resultText.textContent = `Player ${winner.player} Wins!`;
        }
        resultModal.classList.add('active');
    }, 600);
}

// ===== HANDLE DRAW =====
function handleDraw() {
    gameActive = false;
    scores.draws++;
    updateScoreboard();
    
    setTimeout(() => {
        resultIcon.textContent = '🤝';
        resultText.textContent = "It's a Draw!";
        resultModal.classList.add('active');
    }, 300);
}

// ===== SWITCH PLAYER =====
function switchPlayer() {
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    updateTurnIndicator();
}

// ===== UPDATE UI =====
function updateTurnIndicator() {
    if (gameMode !== 'pvp' && currentPlayer === 'O') {
        turnText.textContent = "AI is thinking...";
    } else {
        turnText.textContent = `Player ${currentPlayer}'s Turn`;
    }
    turnSymbol.textContent = currentPlayer;
    turnSymbol.className = `turn-symbol ${currentPlayer.toLowerCase()}`;
}

function updateScoreboard() {
    scoreX.textContent = scores.X;
    scoreO.textContent = scores.O;
    drawsElement.textContent = scores.draws;
}

// ===== AI LOGIC =====
function aiMove() {
    if (!gameActive) return;
    
    let move;
    if (gameMode === 'hard') {
        move = getBestMove();
    } else {
        move = getRandomMove();
    }
    
    if (move !== null) {
        makeMove(move);
    }
}

// ===== EASY AI (Random) =====
function getRandomMove() {
    const available = board
        .map((cell, index) => cell === '' ? index : null)
        .filter(index => index !== null);
    
    if (available.length === 0) return null;
    return available[Math.floor(Math.random() * available.length)];
}

// ===== HARD AI (Minimax) =====
function getBestMove() {
    let bestScore = -Infinity;
    let bestMove = null;
    
    for (let i = 0; i < 9; i++) {
        if (board[i] === '') {
            board[i] = 'O';
            const score = minimax(board, 0, false);
            board[i] = '';
            
            if (score > bestScore) {
                bestScore = score;
                bestMove = i;
            }
        }
    }
    
    return bestMove;
}

function minimax(boardState, depth, isMaximizing) {
    const winner = checkWinnerForMinimax(boardState);
    
    if (winner === 'O') return 10 - depth;
    if (winner === 'X') return depth - 10;
    if (boardState.every(cell => cell !== '')) return 0;
    
    if (isMaximizing) {
        let bestScore = -Infinity;
        for (let i = 0; i < 9; i++) {
            if (boardState[i] === '') {
                boardState[i] = 'O';
                const score = minimax(boardState, depth + 1, false);
                boardState[i] = '';
                bestScore = Math.max(score, bestScore);
            }
        }
        return bestScore;
    } else {
        let bestScore = Infinity;
        for (let i = 0; i < 9; i++) {
            if (boardState[i] === '') {
                boardState[i] = 'X';
                const score = minimax(boardState, depth + 1, true);
                boardState[i] = '';
                bestScore = Math.min(score, bestScore);
            }
        }
        return bestScore;
    }
}

function checkWinnerForMinimax(boardState) {
    for (const pattern of winPatterns) {
        const [a, b, c] = pattern;
        if (boardState[a] && boardState[a] === boardState[b] && boardState[a] === boardState[c]) {
            return boardState[a];
        }
    }
    return null;
}

// ===== GAME CONTROLS =====
function restartGame() {
    resultModal.classList.remove('active');
    resetBoard();
}

function resetBoard() {
    board = ['', '', '', '', '', '', '', '', ''];
    currentPlayer = 'X';
    gameActive = true;
    
    cells.forEach(cell => {
        cell.textContent = '';
        cell.className = 'cell';
    });
    
    updateTurnIndicator();
}

function backToMenu() {
    resultModal.classList.remove('active');
    gameContainer.style.display = 'none';
    modeSelection.style.display = 'block';
    scores = { X: 0, O: 0, draws: 0 };
    updateScoreboard();
    resetBoard();
}

// ===== KEYBOARD SUPPORT =====
document.addEventListener('keydown', (e) => {
    if (e.key >= '1' && e.key <= '9') {
        const index = parseInt(e.key) - 1;
        if (board[index] === '' && gameActive) {
            handleCellClick(cells[index]);
        }
    }
    if (e.key === 'r' || e.key === 'R') {
        restartGame();
    }
    if (e.key === 'Escape') {
        backToMenu();
    }
});

// ===== INITIALIZE =====
updateScoreboard();