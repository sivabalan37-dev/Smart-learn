const GRID = 24;
const STEP_MS = 125;
const BEST_KEY = 'smartlearn.snake.best.v1';
const DIRECTIONS = {
  up: { x: 0, y: -1 }, down: { x: 0, y: 1 },
  left: { x: -1, y: 0 }, right: { x: 1, y: 0 }
};

export class SnakeGame {
  constructor({ canvas, scoreNode, bestNode, statusNode }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.scoreNode = scoreNode;
    this.bestNode = bestNode;
    this.statusNode = statusNode;
    this.best = this.readBest();
    this.score = 0;
    this.running = false;
    this.gameOver = false;
    this.chatResumeRequested = false;
    this.direction = DIRECTIONS.right;
    this.nextDirection = DIRECTIONS.right;
    this.snake = [];
    this.food = { x: 15, y: 12 };
    this.frameId = 0;
    this.lastTime = 0;
    this.accumulator = 0;
    this.loop = this.loop.bind(this);
    this.reset();
    this.draw();
  }

  readBest() {
    try {
      const value = Number(localStorage.getItem(BEST_KEY) || 0);
      return Number.isFinite(value) && value > 0 ? value : 0;
    } catch { return 0; }
  }

  saveBest() {
    try { localStorage.setItem(BEST_KEY, String(this.best)); } catch { /* Storage may be disabled. */ }
  }

  reset() {
    this.snake = [{ x: 9, y: 12 }, { x: 8, y: 12 }, { x: 7, y: 12 }];
    this.direction = DIRECTIONS.right;
    this.nextDirection = DIRECTIONS.right;
    this.score = 0;
    this.gameOver = false;
    this.running = false;
    this.food = this.makeFood();
    this.updateHud('READY');
  }

  makeFood() {
    let point;
    do {
      point = { x: Math.floor(Math.random() * GRID), y: Math.floor(Math.random() * GRID) };
    } while (this.snake.some(part => part.x === point.x && part.y === point.y));
    return point;
  }

  updateHud(status) {
    this.scoreNode.textContent = String(this.score);
    this.bestNode.textContent = String(this.best);
    this.statusNode.textContent = status;
  }

  setDirection(name) {
    const candidate = DIRECTIONS[name];
    if (!candidate) return;
    if (candidate.x + this.direction.x === 0 && candidate.y + this.direction.y === 0) return;
    this.nextDirection = candidate;
  }

  start() {
    if (this.gameOver) this.reset();
    if (this.running) return;
    this.running = true;
    this.lastTime = 0;
    this.accumulator = 0;
    this.updateHud('PLAYING');
    this.frameId = requestAnimationFrame(this.loop);
  }

  togglePause() {
    if (this.running) {
      this.running = false;
      cancelAnimationFrame(this.frameId);
      this.updateHud('PAUSED');
    } else if (!this.gameOver) this.start();
    this.draw();
  }

  pauseForChat() {
    this.chatResumeRequested = this.running;
    if (this.running) {
      this.running = false;
      cancelAnimationFrame(this.frameId);
      this.updateHud('PAUSED FOR CHAT');
    }
    return this.chatResumeRequested;
  }

  resumeAfterChat() {
    if (this.chatResumeRequested && !this.gameOver) this.start();
    this.chatResumeRequested = false;
  }

  endGame() {
    this.running = false;
    this.gameOver = true;
    cancelAnimationFrame(this.frameId);
    this.updateHud('GAME OVER');
    this.draw();
  }

  tick() {
    this.direction = this.nextDirection;
    const head = { x: this.snake[0].x + this.direction.x, y: this.snake[0].y + this.direction.y };
    if (head.x < 0 || head.x >= GRID || head.y < 0 || head.y >= GRID ||
        this.snake.some((part, index) => index < this.snake.length - 1 && part.x === head.x && part.y === head.y)) {
      this.endGame();
      return;
    }
    this.snake.unshift(head);
    if (head.x === this.food.x && head.y === this.food.y) {
      this.score += 10;
      if (this.score > this.best) { this.best = this.score; this.saveBest(); }
      this.food = this.makeFood();
      this.updateHud('PLAYING');
    } else this.snake.pop();
  }

  loop(time) {
    if (!this.running) return;
    if (!this.lastTime) this.lastTime = time;
    this.accumulator += Math.min(80, time - this.lastTime);
    this.lastTime = time;
    while (this.accumulator >= STEP_MS && this.running) {
      this.tick();
      this.accumulator -= STEP_MS;
    }
    this.draw();
    if (this.running) this.frameId = requestAnimationFrame(this.loop);
  }

  draw() {
    const ctx = this.ctx;
    const size = this.canvas.width / GRID;
    ctx.fillStyle = '#0c1720';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.strokeStyle = 'rgba(145, 196, 169, .075)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID; i++) {
      const p = i * size;
      ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, this.canvas.height); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(this.canvas.width, p); ctx.stroke();
    }
    ctx.fillStyle = '#ffca66';
    ctx.beginPath();
    ctx.arc((this.food.x + .5) * size, (this.food.y + .5) * size, size * .34, 0, Math.PI * 2);
    ctx.fill();
    this.snake.forEach((part, index) => {
      ctx.fillStyle = index === 0 ? '#a8f0c7' : '#52c78e';
      const pad = index === 0 ? 1.8 : 2.7;
      ctx.beginPath();
      ctx.roundRect(part.x * size + pad, part.y * size + pad, size - pad * 2, size - pad * 2, index === 0 ? 5 : 4);
      ctx.fill();
    });
    if (this.gameOver) {
      ctx.fillStyle = 'rgba(3, 12, 18, .65)';
      ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      ctx.fillStyle = '#f3fff7';
      ctx.textAlign = 'center';
      ctx.font = 'bold 30px system-ui';
      ctx.fillText('GAME OVER', this.canvas.width / 2, this.canvas.height / 2);
      ctx.font = '15px system-ui';
      ctx.fillText('Press Start to play again', this.canvas.width / 2, this.canvas.height / 2 + 30);
    }
  }

  destroy() {
    this.running = false;
    cancelAnimationFrame(this.frameId);
  }
}
