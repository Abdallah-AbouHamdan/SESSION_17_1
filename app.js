class Game {
  constructor() {
    this.gameContainer = document.getElementById("gameContainer");
    this.player = document.getElementById("player");
    this.scoreElement = document.getElementById("score");
    this.livesElement = document.getElementById("lives");
    this.levelElement = document.getElementById("level");
    this.gameOverElement = document.getElementById("gameOver");
    this.finalScoreElement = document.getElementById("finalScore");

    this.score = 0;
    this.lives = 3;
    this.level = 1;
    this.playerPosition = 370;
    this.bullets = [];
    this.enemies = [];
    this.gameRunning = true;
    this.enemySpeed = 1;
    this.enemySpawnRate = 0.02;

    this.keys = {};
    this.lastShot = 0;
    this.shotCooldown = 200;

    this.init();
  }

  init() {
    this.setupEventListeners();
    this.gameLoop();
    this.spawnEnemies();
  }

  setupEventListeners() {
    document.addEventListener("keydown", (e) => {
      this.keys[e.code] = true;
      if (e.code === "Space") {
        e.preventDefault();
        this.shoot();
      }
    });

    document.addEventListener("keyup", (e) => {
      this.keys[e.code] = false;
    });
  }

  gameLoop() {
    if (!this.gameRunning) return;

    this.handleInput();
    this.updateBullets();
    this.updateEnemies();
    this.checkCollisions();
    this.cleanupObjects();

    requestAnimationFrame(() => this.gameLoop());
  }

  handleInput() {
    if (this.keys["ArrowLeft"] && this.playerPosition > 0) {
      this.playerPosition -= 5;
    }
    if (this.keys["ArrowRight"] && this.playerPosition < 740) {
      this.playerPosition += 5;
    }
    this.player.style.left = this.playerPosition + "px";
  }

  shoot() {
    const now = Date.now();
    if (now - this.lastShot > this.shotCooldown) {
      this.createBullet();
      this.lastShot = now;
    }
  }

  createBullet() {
    const bullet = document.createElement("div");
    bullet.className = "bullet";
    bullet.style.left = this.playerPosition + 28 + "px";
    bullet.style.bottom = "80px";
    this.gameContainer.appendChild(bullet);

    this.bullets.push({
      element: bullet,
      x: this.playerPosition + 28,
      y: 520,
    });
  }

  updateBullets() {
    this.bullets.forEach((bullet) => {
      bullet.y -= 8;
      bullet.element.style.bottom = 600 - bullet.y + "px";
    });
  }

  spawnEnemies() {
    if (!this.gameRunning) return;

    if (Math.random() < this.enemySpawnRate + this.level * 0.005) {
      this.createEnemy();
    }

    setTimeout(() => this.spawnEnemies(), 100);
  }

  createEnemy() {
    const enemy = document.createElement("div");
    enemy.className = "enemy";
    const x = Math.random() * 760;
    enemy.style.left = x + "px";
    enemy.style.top = "0px";
    this.gameContainer.appendChild(enemy);

    this.enemies.push({
      element: enemy,
      x: x,
      y: 0,
    });
  }

  updateEnemies() {
    this.enemies.forEach((enemy) => {
      enemy.y += this.enemySpeed + this.level * 0.5;
      enemy.element.style.top = enemy.y + "px";
    });
  }

  checkCollisions() {
    this.bullets.forEach((bullet, bulletIndex) => {
      this.enemies.forEach((enemy, enemyIndex) => {
        if (this.isColliding(bullet, enemy)) {
          this.createExplosion(enemy.x, enemy.y);
          this.destroyBullet(bulletIndex);
          this.destroyEnemy(enemyIndex);
          this.addScore(10);
        }
      });
    });

    this.enemies.forEach((enemy, enemyIndex) => {
      if (this.isPlayerColliding(enemy)) {
        this.createExplosion(enemy.x, enemy.y);
        this.destroyEnemy(enemyIndex);
        this.loseLife();
      }

      if (enemy.y > 600) {
        this.destroyEnemy(enemyIndex);
        this.loseLife();
      }
    });
  }

  isColliding(bullet, enemy) {
    return (
      bullet.x < enemy.x + 40 &&
      bullet.x + 4 > enemy.x &&
      bullet.y < enemy.y + 40 &&
      bullet.y + 15 > enemy.y
    );
  }

  isPlayerColliding(enemy) {
    return (
      this.playerPosition < enemy.x + 40 &&
      this.playerPosition + 60 > enemy.x &&
      540 < enemy.y + 40 &&
      600 > enemy.y
    );
  }

  createExplosion(x, y) {
    const explosion = document.createElement("div");
    explosion.className = "explosion";
    explosion.style.left = x - 10 + "px";
    explosion.style.top = y - 10 + "px";
    this.gameContainer.appendChild(explosion);

    setTimeout(() => {
      if (explosion.parentNode) {
        explosion.parentNode.removeChild(explosion);
      }
    }, 500);
  }

  destroyBullet(index) {
    if (this.bullets[index] && this.bullets[index].element.parentNode) {
      this.bullets[index].element.parentNode.removeChild(
        this.bullets[index].element
      );
    }
    this.bullets.splice(index, 1);
  }

  destroyEnemy(index) {
    if (this.enemies[index] && this.enemies[index].element.parentNode) {
      this.enemies[index].element.parentNode.removeChild(
        this.enemies[index].element
      );
    }
    this.enemies.splice(index, 1);
  }

  addScore(points) {
    this.score += points;
    this.scoreElement.textContent = this.score;

    const newLevel = Math.floor(this.score / 100) + 1;
    if (newLevel > this.level) {
      this.level = newLevel;
      this.levelElement.textContent = this.level;
    }
  }

  loseLife() {
    this.lives--;
    this.livesElement.textContent = this.lives;

    if (this.lives <= 0) {
      this.gameOver();
    }
  }

  cleanupObjects() {
    this.bullets = this.bullets.filter((bullet, index) => {
      if (bullet.y < 0) {
        if (bullet.element.parentNode) {
          bullet.element.parentNode.removeChild(bullet.element);
        }
        return false;
      }
      return true;
    });

    this.enemies = this.enemies.filter((enemy, index) => {
      if (enemy.y > 600) {
        if (enemy.element.parentNode) {
          enemy.element.parentNode.removeChild(enemy.element);
        }
        return false;
      }
      return true;
    });
  }

  gameOver() {
    this.gameRunning = false;
    this.finalScoreElement.textContent = this.score;
    this.gameOverElement.style.display = "block";
  }
}

function restartGame() {
  const gameContainer = document.getElementById("gameContainer");
  const elementsToKeep = ["stars", "player", "game-over"];

  Array.from(gameContainer.children).forEach((child) => {
    if (
      !elementsToKeep.some((className) => child.classList.contains(className))
    ) {
      child.remove();
    }
  });

  document.getElementById("gameOver").style.display = "none";

  document.getElementById("player").style.left = "370px";

  new Game();
}

let game = new Game();
