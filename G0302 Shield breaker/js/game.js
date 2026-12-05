import { CANVAS_HEIGHT, CANVAS_WIDTH, GAME_CONFIG } from "./config.js";
import { circlesOverlap, distanceSquared } from "./collision.js";
import { Enemy } from "./enemies.js";
import { Effects } from "./effects.js";
import { getLevel } from "./levels.js";
import { Player } from "./player.js";
import { ArenaSwitch } from "./switches.js";
import { Arena } from "./arena.js";

export class Game {
  constructor(canvas, input, hud) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.input = input;
    this.hud = hud;
    this.arena = new Arena();
    this.effects = new Effects();
    this.state = "title";
    this.levelIndex = 0;
    this.level = getLevel(0);
    this.player = null;
    this.enemies = [];
    this.switches = [];
    this.projectiles = [];
    this.score = 0;
    this.timeLeft = this.level.timeLimit;
    this.elapsed = 0;
    this.hazardDisabled = false;
    this.statusTimer = 0;
    this.lastTimestamp = 0;
    this.frameRequest = 0;
    this.hud.onAction = () => this.handleOverlayAction();
    this.hud.onRestart = () => this.restart();
    this.hud.showOverlay({
      kicker: "G0302 // COMBAT TRIAL",
      title: "SHIELD<br><span>BREAKER</span>",
      copy: "Read the wind-up. Catch the strike. Break their line.",
      action: "START TRIAL",
    });
    this.loop = (timestamp) => this.frame(timestamp);
    this.frameRequest = requestAnimationFrame(this.loop);
  }

  frame(timestamp) {
    const dt = this.lastTimestamp ? Math.min((timestamp - this.lastTimestamp) / 1000, 0.04) : 0;
    this.lastTimestamp = timestamp;
    this.update(dt);
    this.render();
    this.input.endFrame();
    this.frameRequest = requestAnimationFrame(this.loop);
  }

  update(dt) {
    this.elapsed += dt;
    this.effects.update(dt);
    if (this.state !== "playing") {
      if (this.input.pressed("Enter")) this.handleOverlayAction();
      return;
    }

    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.player.update(dt, this.input, CANVAS_WIDTH, CANVAS_HEIGHT);
    this.updateSwitches();
    for (const enemy of this.enemies) {
      enemy.update(dt, this.player, (projectile) => this.projectiles.push(projectile), !this.hazardDisabled || !this.level.hazard);
    }
    this.updateProjectiles(dt);
    if (this.statusTimer > 0) this.statusTimer -= dt;
    if (this.player.hp <= 0) this.finish("lost");
    else if (this.timeLeft <= 0) this.finish("timeout");
    else if (this.enemies.every((enemy) => !enemy.alive) && this.switches.every((arenaSwitch) => arenaSwitch.active)) this.finish("clear");
    this.hud.update({ level: this.levelIndex, score: this.score, time: this.timeLeft, cells: this.player.cells, maxCells: this.player.maxCells });
  }

  updateSwitches() {
    const nearby = this.arena.switchUnderPlayer(this.player, this.switches);
    if (nearby && this.input.pressed("KeyE")) {
      nearby.activate();
      this.score += 100;
      this.effects.burst(nearby.x, nearby.y, "#ffc66d", 18);
      this.effects.label(nearby.x, nearby.y - 25, "SWITCH +100", "#ffc66d");
      this.hazardDisabled = this.switches.length > 0 && this.switches.every((arenaSwitch) => arenaSwitch.active);
      this.setStatus(this.hazardDisabled ? "Conduit disabled. Clear the remaining hostiles." : "Switch online. Find the other switch to disable the conduit.");
    } else if (nearby) {
      this.setStatus("Press E to activate the environmental switch.");
    } else if (this.statusTimer <= 0) {
      this.setStatus(this.player.cells === 0 ? "No shield cells. Evade until you can set up a counter." : "Tap Space as a projectile reaches your guard for a clean parry.");
    }
  }

  updateProjectiles(dt) {
    for (let index = this.projectiles.length - 1; index >= 0; index -= 1) {
      const projectile = this.projectiles[index];
      projectile.update(dt);
      const shieldDistance = GAME_CONFIG.shieldRadius + projectile.radius;
      if (this.player.shieldHeld && this.player.cells > 0 && distanceSquared(projectile.x, projectile.y, this.player.x, this.player.y) <= shieldDistance * shieldDistance) {
        const perfect = this.player.absorb();
        projectile.alive = false;
        this.effects.burst(projectile.x, projectile.y, perfect ? "#e8eee8" : "#a7f3c1", perfect ? 22 : 12);
        if (perfect) this.counterAttack();
        else {
          this.effects.label(this.player.x, this.player.y - 35, "BLOCK", "#a7f3c1");
          this.setStatus("Attack absorbed. Time the next guard inside the bright flash to counter.");
        }
      } else if (circlesOverlap(projectile, this.player)) {
        projectile.alive = false;
        if (this.player.takeHit()) {
          this.effects.burst(this.player.x, this.player.y, "#ff6c63", 18);
          this.effects.shake = 0.18;
          this.setStatus("Hit taken. Watch the red wind-up, then tap Space.");
        }
      }
      if (projectile.x < -24 || projectile.x > CANVAS_WIDTH + 24 || projectile.y < -24 || projectile.y > CANVAS_HEIGHT + 24) projectile.alive = false;
      if (!projectile.alive) this.projectiles.splice(index, 1);
    }
  }

  counterAttack() {
    this.effects.burst(this.player.x, this.player.y, "#e8eee8", 24);
    this.effects.label(this.player.x, this.player.y - 46, "PERFECT // COUNTER", "#e8eee8");
    this.effects.shake = 0.12;
    let hits = 0;
    for (const enemy of this.enemies) {
      if (!enemy.alive || distanceSquared(enemy.x, enemy.y, this.player.x, this.player.y) > GAME_CONFIG.counterRadius ** 2) continue;
      const defeated = enemy.hit(1);
      this.score += defeated ? 250 : 50;
      hits += 1;
      this.effects.burst(enemy.x, enemy.y, "#ffc66d", 10);
    }
    this.setStatus(hits ? `Perfect counter! ${hits} nearby hostile${hits === 1 ? "" : "s"} staggered.` : "Perfect counter! No hostiles in range; shield cell refunded.");
  }

  setStatus(message) {
    this.hud.setStatus(message);
    this.statusTimer = 2.2;
  }

  startLevel(index) {
    this.levelIndex = index;
    this.level = getLevel(index);
    if (!this.level) return this.finish("won");
    this.player = new Player(this.level.playerStart.x, this.level.playerStart.y, this.level.maxCells);
    this.enemies = this.level.enemies.map((definition, enemyIndex) => new Enemy(definition, enemyIndex));
    this.switches = this.level.switches.map((definition, switchIndex) => new ArenaSwitch(definition, switchIndex));
    this.projectiles = [];
    this.timeLeft = this.level.timeLimit;
    this.hazardDisabled = false;
    this.state = "playing";
    this.hud.hideOverlay();
    this.hud.update({ level: this.levelIndex, score: this.score, time: this.timeLeft, cells: this.player.cells, maxCells: this.player.maxCells });
    this.setStatus(index === 0 ? "Hold position, then tap Space just before impact for a counter." : "Two switches disable the conduit. Shield cells are limited to two.");
  }

  finish(result) {
    if (this.state !== "playing") return;
    this.state = result === "clear" && this.levelIndex === 0 ? "level-clear" : result === "clear" ? "won" : "lost";
    if (result === "clear") this.score += Math.ceil(this.timeLeft) * 10;
    if (this.state === "level-clear") {
      this.hud.showOverlay({ kicker: "STAGE 01 // CLEAR", title: "FIELD<br><span>PROVEN</span>", copy: "Next up: the Overload Foundry. Two switches, a live conduit, and fewer shield cells.", action: "ENTER STAGE 02" });
    } else if (this.state === "won") {
      this.hud.showOverlay({ kicker: "G0302 // COMPLETE", title: "TRIAL<br><span>CONQUERED</span>", copy: `Both stages cleared. Final score: ${String(this.score).padStart(5, "0")}.`, action: "PLAY AGAIN" });
    } else {
      const reason = result === "timeout" ? "Time expired before the arena was cleared." : "Your guard is down. Reset and try another approach.";
      this.hud.showOverlay({ kicker: "G0302 // TRIAL ENDED", title: "SYSTEM<br><span>DOWN</span>", copy: reason, action: "RESTART RUN" });
    }
    this.hud.update({ level: this.levelIndex, score: this.score, time: this.timeLeft, cells: this.player.cells, maxCells: this.player.maxCells });
  }

  handleOverlayAction() {
    if (this.state === "title") this.startLevel(0);
    else if (this.state === "level-clear") this.startLevel(1);
    else this.restart();
  }

  restart() {
    this.score = 0;
    this.startLevel(0);
  }

  render() {
    const nearbySwitch = this.player ? this.arena.switchUnderPlayer(this.player, this.switches) : null;
    this.arena.draw(this.ctx, {
      level: this.level,
      player: this.player,
      enemies: this.enemies,
      projectiles: this.projectiles,
      switches: this.switches,
      effects: this.effects,
      elapsed: this.elapsed,
      hazardDisabled: this.hazardDisabled,
      nearbySwitch,
    });
  }

  destroy() {
    cancelAnimationFrame(this.frameRequest);
    this.input.destroy();
  }
}