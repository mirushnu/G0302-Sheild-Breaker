import { GAME_CONFIG } from "./config.js";
import { Projectile } from "./projectile.js";

export class Enemy {
  constructor(definition, index = 0) {
    this.x = definition.x;
    this.y = definition.y;
    this.radius = definition.radius ?? 20;
    this.hp = definition.hp ?? 2;
    this.maxHp = this.hp;
    this.phase = (index % 3) * 0.38;
    this.telegraph = 0;
    this.cooldown = 0.7 + this.phase;
    this.flash = 0;
    this.alive = true;
  }

  update(dt, player, spawnProjectile, attackEnabled = true) {
    this.flash = Math.max(0, this.flash - dt);
    if (!attackEnabled || !this.alive) return;
    if (this.telegraph > 0) {
      this.telegraph -= dt;
      if (this.telegraph <= 0) {
        spawnProjectile(new Projectile(this.x, this.y, player.x, player.y));
        this.cooldown = GAME_CONFIG.enemyAttackInterval + this.phase;
      }
      return;
    }
    this.cooldown -= dt;
    if (this.cooldown <= 0) this.telegraph = GAME_CONFIG.enemyTelegraph;
  }

  hit(amount = 1) {
    if (!this.alive) return false;
    this.hp -= amount;
    this.flash = 0.16;
    if (this.hp <= 0) {
      this.alive = false;
      return true;
    }
    return false;
  }
}