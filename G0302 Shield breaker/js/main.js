import { Input } from "./input.js";
import { Game } from "./game.js";
import { HUD } from "./hud.js";

const canvas = document.querySelector("#game-canvas");
const input = new Input(canvas);
const hud = new HUD();
const game = new Game(canvas, input, hud);

window.addEventListener("pagehide", () => game.destroy(), { once: true });