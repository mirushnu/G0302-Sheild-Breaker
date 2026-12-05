export class HUD {
  constructor() {
    this.level = document.querySelector("#level-value");
    this.score = document.querySelector("#score-value");
    this.timer = document.querySelector("#timer-value");
    this.resource = document.querySelector("#resource-value");
    this.status = document.querySelector("#status-message");
    this.overlay = document.querySelector("#game-overlay");
    this.overlayKicker = document.querySelector("#overlay-kicker");
    this.overlayTitle = document.querySelector("#overlay-title");
    this.overlayCopy = document.querySelector("#overlay-copy");
    this.actionButton = document.querySelector("#overlay-action");
    this.restartButton = document.querySelector("#restart-button");
    this.onAction = () => {};
    this.onRestart = () => {};

    this.actionButton.addEventListener("click", () => this.onAction());
    this.restartButton.addEventListener("click", () => this.onRestart());
  }

  update({ level, score, time, cells, maxCells }) {
    this.level.innerHTML = `${String(level + 1).padStart(2, "0")} <span>/ 02</span>`;
    this.score.textContent = String(score).padStart(5, "0");
    const totalSeconds = Math.max(0, Math.ceil(time));
    this.timer.textContent = `${String(Math.floor(totalSeconds / 60)).padStart(2, "0")}:${String(totalSeconds % 60).padStart(2, "0")}`;
    this.resource.textContent = Array.from({ length: maxCells }, (_, index) => index < cells ? "●" : "○").join(" ");
    this.resource.setAttribute("aria-label", `${cells} of ${maxCells} shield cells`);
  }

  setStatus(message) { this.status.textContent = message; }

  showOverlay({ kicker, title, copy, action }) {
    this.overlayKicker.textContent = kicker;
    this.overlayTitle.innerHTML = title;
    this.overlayCopy.textContent = copy;
    this.actionButton.innerHTML = `${action} <span aria-hidden="true">↗</span>`;
    this.overlay.hidden = false;
    this.actionButton.focus();
  }

  hideOverlay() { this.overlay.hidden = true; }
}