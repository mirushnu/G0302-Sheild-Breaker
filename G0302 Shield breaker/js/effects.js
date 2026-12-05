import { COLORS } from "./config.js";

export class Effects {
  constructor() {
    this.particles = [];
    this.labels = [];
    this.shake = 0;
  }

  burst(x, y, color = COLORS.mint, count = 14) {
    for (let index = 0; index < count; index += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 65 + Math.random() * 190;
      this.particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 0.3 + Math.random() * 0.35, maxLife: 0.65, size: 2 + Math.random() * 3, color });
    }
  }

  label(x, y, text, color = COLORS.mint) {
    this.labels.push({ x, y, text, color, life: 0.9 });
  }

  update(dt) {
    this.shake = Math.max(0, this.shake - dt);
    this.particles = this.particles.filter((particle) => {
      particle.life -= dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vx *= 0.97;
      particle.vy *= 0.97;
      return particle.life > 0;
    });
    this.labels = this.labels.filter((label) => {
      label.life -= dt;
      label.y -= 28 * dt;
      return label.life > 0;
    });
  }

  draw(ctx) {
    for (const particle of this.particles) {
      ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);
      ctx.fillStyle = particle.color;
      ctx.fillRect(particle.x, particle.y, particle.size, particle.size);
    }
    ctx.globalAlpha = 1;
    for (const label of this.labels) {
      ctx.globalAlpha = Math.min(1, label.life * 2);
      ctx.fillStyle = label.color;
      ctx.font = "700 13px 'DM Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(label.text, label.x, label.y);
    }
    ctx.globalAlpha = 1;
  }
}