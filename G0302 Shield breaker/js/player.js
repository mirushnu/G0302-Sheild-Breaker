import { GAME_CONFIG } from "./config.js";

export class Player {
  constructor(x, y, maxCells = 3) {
    this.x = x;
    this.y = y;
    this.radius = GAME_CONFIG.playerRadius;
    this.hp = 3;
    this.maxCells = maxCells;
    this.cells = maxCells;
    this.shieldHeld = false;
    this.shieldAge = 0;
    this.invulnerable = 0;
    this.lastMoveX = 0;
    this.lastMoveY = -1;
  }

  update(dt, input, width, height) {
    let moveX = Number(input.isDown("KeyD") || input.isDown("ArrowRight")) - Number(input.isDown("KeyA") || input.isDown("ArrowLeft"));
    let moveY = Number(input.isDown("KeyS") || input.isDown("ArrowDown")) - Number(input.isDown("KeyW") || input.isDown("ArrowUp"));
    const magnitude = Math.hypot(moveX, moveY);
    if (magnitude > 0) {
      moveX /= magnitude;
      moveY /= magnitude;
      this.lastMoveX = moveX;
      this.lastMoveY = moveY;
    }

    this.x = Math.max(this.radius + 10, Math.min(width - this.radius - 10, this.x + moveX * GAME_CONFIG.playerSpeed * dt));
    this.y = Math.max(this.radius + 10, Math.min(height - this.radius - 10, this.y + moveY * GAME_CONFIG.playerSpeed * dt));

    this.shieldHeld = input.isDown("Space");
    this.shieldAge = this.shieldHeld ? this.shieldAge + dt : 0;
    this.invulnerable = Math.max(0, this.invulnerable - dt);
  }

  get isPerfectParry() {
    return this.shieldHeld && this.shieldAge <= GAME_CONFIG.parryWindow;
  }

  absorb() {
    if (!this.shieldHeld || this.cells <= 0) return null;
    this.cells -= 1;
    const perfect = this.isPerfectParry;
    if (perfect) this.cells = Math.min(this.maxCells, this.cells + 1);
    return perfect;
  }

  takeHit() {
    if (this.invulnerable > 0) return false;
    this.hp -= 1;
    this.invulnerable = GAME_CONFIG.playerInvulnerability;
    return true;
  }
}