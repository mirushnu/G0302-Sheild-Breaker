import { GAME_CONFIG } from "./config.js";

export class Projectile {
  constructor(x, y, targetX, targetY) {
    const dx = targetX - x;
    const dy = targetY - y;
    const length = Math.hypot(dx, dy) || 1;
    this.x = x;
    this.y = y;
    this.vx = (dx / length) * GAME_CONFIG.projectileSpeed;
    this.vy = (dy / length) * GAME_CONFIG.projectileSpeed;
    this.radius = 8;
    this.alive = true;
    this.trail = [];
  }

  update(dt) {
    this.trail.push({ x: this.x, y: this.y });
    if (this.trail.length > 4) this.trail.shift();
    this.x += this.vx * dt;
    this.y += this.vy * dt;
  }
}