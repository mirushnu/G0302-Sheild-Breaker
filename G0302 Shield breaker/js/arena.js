import { CANVAS_HEIGHT, CANVAS_WIDTH, COLORS } from "./config.js";
import { pointInCircle } from "./collision.js";

export class Arena {
  draw(ctx, { level, player, enemies, projectiles, switches, effects, elapsed, hazardDisabled, nearbySwitch }) {
    ctx.save();
    if (effects.shake > 0) {
      const amount = effects.shake * 8;
      ctx.translate((Math.random() - 0.5) * amount, (Math.random() - 0.5) * amount);
    }
    this.drawFloor(ctx, elapsed);
    if (level.hazard && !hazardDisabled) this.drawHazard(ctx, elapsed);
    this.drawSwitches(ctx, switches, nearbySwitch, elapsed);
    for (const enemy of enemies) this.drawEnemy(ctx, enemy, elapsed);
    for (const projectile of projectiles) this.drawProjectile(ctx, projectile);
    if (player) this.drawPlayer(ctx, player, elapsed);
    effects.draw(ctx);
    this.drawStageLabel(ctx, level, enemies, switches, hazardDisabled);
    ctx.restore();
  }

  drawFloor(ctx, elapsed) {
    ctx.fillStyle = COLORS.background;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth = 1;
    for (let x = 0; x <= CANVAS_WIDTH; x += 48) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, CANVAS_HEIGHT); ctx.stroke();
    }
    for (let y = 0; y <= CANVAS_HEIGHT; y += 48) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(CANVAS_WIDTH, y); ctx.stroke();
    }
    ctx.strokeStyle = "rgba(167, 243, 193, 0.11)";
    ctx.lineWidth = 2;
    ctx.strokeRect(22, 22, CANVAS_WIDTH - 44, CANVAS_HEIGHT - 44);
    ctx.beginPath();
    ctx.arc(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, 128 + Math.sin(elapsed * 1.2) * 3, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(167, 243, 193, 0.055)";
    ctx.lineWidth = 1;
    ctx.stroke();
    for (const x of [22, CANVAS_WIDTH - 22]) {
      for (const y of [22, CANVAS_HEIGHT - 22]) {
        ctx.fillStyle = "#62716c";
        ctx.fillRect(x - 2, y - 2, 4, 4);
      }
    }
  }

  drawHazard(ctx, elapsed) {
    const pulse = 0.08 + (Math.sin(elapsed * 4) + 1) * 0.045;
    ctx.fillStyle = `rgba(255, 108, 99, ${pulse})`;
    ctx.fillRect(342, 40, 276, CANVAS_HEIGHT - 80);
    ctx.setLineDash([9, 8]);
    ctx.strokeStyle = "rgba(255, 108, 99, 0.32)";
    ctx.lineWidth = 2;
    ctx.strokeRect(342, 40, 276, CANVAS_HEIGHT - 80);
    ctx.setLineDash([]);
    ctx.fillStyle = "rgba(255, 146, 132, .65)";
    ctx.font = "10px 'DM Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText("LIVE CONDUIT", CANVAS_WIDTH / 2, 54);
  }

  drawSwitches(ctx, switches, nearbySwitch, elapsed) {
    for (const arenaSwitch of switches) {
      const selected = arenaSwitch === nearbySwitch;
      const pulse = 1 + Math.sin(elapsed * 4 + arenaSwitch.x) * 0.08;
      ctx.save();
      ctx.translate(arenaSwitch.x, arenaSwitch.y);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = arenaSwitch.active ? "rgba(167, 243, 193, .22)" : "rgba(255, 198, 109, .14)";
      ctx.strokeStyle = arenaSwitch.active ? COLORS.mint : COLORS.amber;
      ctx.lineWidth = selected ? 2 : 1;
      ctx.fillRect(-18 * pulse, -18 * pulse, 36 * pulse, 36 * pulse);
      ctx.strokeRect(-18 * pulse, -18 * pulse, 36 * pulse, 36 * pulse);
      ctx.restore();
      ctx.fillStyle = arenaSwitch.active ? COLORS.mint : COLORS.amber;
      ctx.font = "700 11px 'DM Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(arenaSwitch.active ? "✓" : arenaSwitch.label, arenaSwitch.x, arenaSwitch.y + 4);
      if (selected) {
        ctx.fillStyle = COLORS.paper;
        ctx.font = "10px 'DM Mono', monospace";
        ctx.fillText("[E] ACTIVATE", arenaSwitch.x, arenaSwitch.y - 32);
      }
    }
  }

  drawEnemy(ctx, enemy, elapsed) {
    if (!enemy.alive) return;
    ctx.save();
    if (enemy.telegraph > 0) {
      const progress = 1 - enemy.telegraph / 0.72;
      ctx.beginPath();
      ctx.arc(enemy.x, enemy.y, enemy.radius + 10 + progress * 13, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 108, 99, ${0.35 + progress * 0.65})`;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(enemy.x, enemy.y);
      ctx.lineTo(enemy.x + 14, enemy.y + 24);
      ctx.strokeStyle = `rgba(255, 108, 99, ${progress * 0.45})`;
      ctx.stroke();
    }
    ctx.fillStyle = enemy.flash > 0 ? "#ffffff" : "#d9685e";
    ctx.beginPath();
    ctx.arc(enemy.x, enemy.y, enemy.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#522d31";
    ctx.beginPath();
    ctx.arc(enemy.x, enemy.y, enemy.radius * 0.57, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.amber;
    ctx.fillRect(enemy.x - 4, enemy.y - 2, 3, 3);
    ctx.fillRect(enemy.x + 2, enemy.y - 2, 3, 3);
    ctx.fillStyle = "rgba(8, 12, 12, .7)";
    ctx.fillRect(enemy.x - 19, enemy.y + enemy.radius + 7, 38, 4);
    ctx.fillStyle = COLORS.red;
    ctx.fillRect(enemy.x - 19, enemy.y + enemy.radius + 7, 38 * (enemy.hp / enemy.maxHp), 4);
    if (enemy.telegraph > 0) {
      ctx.globalAlpha = 0.3 + Math.sin(elapsed * 18) * 0.12;
      ctx.fillStyle = COLORS.red;
      ctx.beginPath(); ctx.arc(enemy.x, enemy.y, enemy.radius + 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  drawProjectile(ctx, projectile) {
    for (let index = 0; index < projectile.trail.length; index += 1) {
      const point = projectile.trail[index];
      ctx.globalAlpha = (index + 1) / (projectile.trail.length + 2) * 0.45;
      ctx.fillStyle = COLORS.red;
      ctx.beginPath(); ctx.arc(point.x, point.y, 3 + index, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#fff0d6";
    ctx.beginPath(); ctx.arc(projectile.x, projectile.y, projectile.radius, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = COLORS.red;
    ctx.beginPath(); ctx.arc(projectile.x, projectile.y, projectile.radius - 3, 0, Math.PI * 2); ctx.fill();
  }

  drawPlayer(ctx, player, elapsed) {
    const flicker = player.invulnerable > 0 && Math.floor(elapsed * 18) % 2 === 0;
    if (flicker) return;
    if (player.shieldHeld && player.cells > 0) {
      ctx.beginPath();
      ctx.arc(player.x, player.y, 31, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(167, 243, 193, .18)";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(player.x, player.y, 31 + Math.min(player.shieldAge * 20, 12), 0, Math.PI * 2);
      ctx.strokeStyle = player.isPerfectParry ? COLORS.paper : COLORS.mint;
      ctx.lineWidth = player.isPerfectParry ? 3 : 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(player.x, player.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = COLORS.mint;
      ctx.fill();
    }
    ctx.fillStyle = "#dce8df";
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#367b65";
    ctx.beginPath();
    ctx.arc(player.x + player.lastMoveX * 5, player.y + player.lastMoveY * 5, 6, 0, Math.PI * 2);
    ctx.fill();
    for (let index = 0; index < player.hp; index += 1) {
      ctx.fillStyle = COLORS.mint;
      ctx.fillRect(player.x - 15 + index * 12, player.y + 24, 8, 3);
    }
  }

  drawStageLabel(ctx, level, enemies, switches, hazardDisabled) {
    const remaining = enemies.filter((enemy) => enemy.alive).length;
    const switchesLeft = switches.filter((arenaSwitch) => !arenaSwitch.active).length;
    ctx.fillStyle = "rgba(8, 12, 12, .5)";
    ctx.fillRect(37, 37, 190, 43);
    ctx.fillStyle = COLORS.muted;
    ctx.font = "9px 'DM Mono', monospace";
    ctx.textAlign = "left";
    ctx.fillText(level.name.toUpperCase(), 49, 53);
    ctx.fillStyle = COLORS.paper;
    ctx.font = "11px 'DM Mono', monospace";
    const objective = switches.length ? `${remaining} HOSTILES  //  ${switchesLeft} SWITCHES` : `${remaining} HOSTILES REMAINING`;
    ctx.fillText(objective, 49, 69);
    if (level.hazard && hazardDisabled) {
      ctx.fillStyle = COLORS.mint;
      ctx.textAlign = "right";
      ctx.fillText("CONDUIT OFFLINE", CANVAS_WIDTH - 38, 53);
    }
  }

  switchUnderPlayer(player, switches) {
    return switches.find((arenaSwitch) => !arenaSwitch.active && pointInCircle(player.x, player.y, arenaSwitch, 39)) ?? null;
  }
}