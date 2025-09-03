const board = document.getElementById('board');
const cells = document.querySelectorAll('.cell');
const status = document.getElementById('status');
const resetBtn = document.getElementById('reset');
const scoreX = document.getElementById('scoreX');
const scoreO = document.getElementById('scoreO');
const playerXInput = document.getElementById('playerX');
const playerOInput = document.getElementById('playerO');
const themeBtn = document.getElementById('themeBtn');
const emojiBtn = document.getElementById('emojiBtn');
const historyDiv = document.getElementById('history');
const confettiCanvas = document.getElementById('confetti');

let currentPlayer = 'X';
let boardState = Array(9).fill('');
let gameActive = true;
let score = { X: 0, O: 0 };
let moveHistory = [];
let emojiMode = false;
let emojis = { X: '😎', O: '🤖' };

const moveSound = new Audio('https://cdn.pixabay.com/audio/2022/03/15/audio_115b6c7b8b.mp3');
const winSound = new Audio('https://cdn.pixabay.com/audio/2022/03/15/audio_115b6c7b8b.mp3');
const drawSound = new Audio('https://cdn.pixabay.com/audio/2022/03/15/audio_115b6c7b8b.mp3');


const winCombos = [
  [0,1,2],[3,4,5],[6,7,8], 
  [0,3,6],[1,4,7],[2,5,8], 
  [0,4,8],[2,4,6]          
];

function confetti() {
  const ctx = confettiCanvas.getContext('2d');
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
  let pieces = [];
  for(let i=0;i<100;i++) {
    pieces.push({
      x: Math.random()*confettiCanvas.width,
      y: Math.random()*confettiCanvas.height,
      r: Math.random()*8+4,
      c: `hsl(${Math.random()*360},100%,50%)`,
      v: Math.random()*2+1
    });
  }
  let frames = 0;
  function draw() {
    ctx.clearRect(0,0,confettiCanvas.width,confettiCanvas.height);
    for(let p of pieces) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, 2*Math.PI);
      ctx.fillStyle = p.c;
      ctx.fill();
      p.y += p.v;
      if(p.y > confettiCanvas.height) p.y = 0;
    }
    frames++;
    if(frames < 60) requestAnimationFrame(draw);
    else ctx.clearRect(0,0,confettiCanvas.width,confettiCanvas.height);
  }
  draw();
}

function renderBoard() {
  cells.forEach((cell, i) => {
    cell.textContent = emojiMode && boardState[i] ? emojis[boardState[i]] : boardState[i];
    cell.classList.remove('win');
  });
}

function renderHistory() {
  historyDiv.innerHTML = moveHistory.map((move, idx) =>
    `<span>${idx+1}. ${move}</span>`
  ).join(' | ');
}

function checkWin() {
  for (let combo of winCombos) {
    const [a, b, c] = combo;
    if (
      boardState[a] &&
      boardState[a] === boardState[b] &&
      boardState[a] === boardState[c]
    ) {
      combo.forEach(i => cells[i].classList.add('win'));
      return boardState[a];
    }
  }
  return boardState.includes('') ? null : 'Draw';
}

function updateStatus() {
  let nameX = playerXInput.value || 'Player X';
  let nameO = playerOInput.value || 'Player O';
  status.textContent = `${currentPlayer === 'X' ? nameX : nameO}'s Turn`;
}

function updateScore(winner) {
  if (winner === 'X' || winner === 'O') {
    score[winner]++;
    scoreX.textContent = `X: ${score.X}`;
    scoreO.textContent = `O: ${score.O}`;
  }
}

function handleCellClick(e) {
  const idx = +e.target.dataset.index;
  if (!gameActive || boardState[idx]) return;
  boardState[idx] = currentPlayer;
  moveSound.play();
  moveHistory.push(`${currentPlayer} to ${idx+1}`);
  renderBoard();
  renderHistory();
  let result = checkWin();
  if (result) {
    gameActive = false;
    if (result === 'Draw') {
      status.textContent = "It's a Draw!";
      drawSound.play();
    } else {
      let winnerName = currentPlayer === 'X' ? (playerXInput.value || 'Player X') : (playerOInput.value || 'Player O');
      status.textContent = `${winnerName} Wins!`;
      winSound.play();
      updateScore(currentPlayer);
      confetti();
    }
  } else {
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    updateStatus();
  }
}

function resetGame() {
  boardState = Array(9).fill('');
  currentPlayer = 'X';
  gameActive = true;
  moveHistory = [];
  renderBoard();
  renderHistory();
  updateStatus();
  cells.forEach(cell => cell.classList.remove('win'));
}

cells.forEach(cell => cell.addEventListener('click', handleCellClick));
resetBtn.addEventListener('click', resetGame);
playerXInput.addEventListener('input', updateStatus);
playerOInput.addEventListener('input', updateStatus);

themeBtn.addEventListener('click', () => {
  document.body.classList.toggle('dark');
});

emojiBtn.addEventListener('click', () => {
  emojiMode = !emojiMode;
  emojiBtn.textContent = emojiMode ? "Classic Mode" : "Emoji Mode";
  renderBoard();
});

window.addEventListener('resize', () => {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
});
renderBoard();
renderHistory();
updateStatus();