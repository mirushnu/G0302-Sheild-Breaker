export class Input {
  constructor(canvas) {
    this.keys = new Set();
    this.justPressedKeys = new Set();
    this.pointer = { x: 0, y: 0, inside: false };
    this.pointerDown = false;
    this.pointerPressed = false;
    this.canvas = canvas;

    this.onKeyDown = (event) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(event.code)) {
        event.preventDefault();
      }
      if (!this.keys.has(event.code)) this.justPressedKeys.add(event.code);
      this.keys.add(event.code);
    };
    this.onKeyUp = (event) => this.keys.delete(event.code);
    this.onBlur = () => {
      this.keys.clear();
      this.pointerDown = false;
    };
    this.onPointerMove = (event) => this.updatePointer(event);
    this.onPointerDown = (event) => {
      this.updatePointer(event);
      this.pointerDown = true;
      this.pointerPressed = true;
      canvas.setPointerCapture?.(event.pointerId);
    };
    this.onPointerUp = () => { this.pointerDown = false; };
    this.onPointerLeave = () => { this.pointer.inside = false; };

    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("blur", this.onBlur);
    canvas.addEventListener("pointermove", this.onPointerMove);
    canvas.addEventListener("pointerdown", this.onPointerDown);
    window.addEventListener("pointerup", this.onPointerUp);
    canvas.addEventListener("pointerleave", this.onPointerLeave);
  }

  updatePointer(event) {
    const bounds = this.canvas.getBoundingClientRect();
    this.pointer.x = (event.clientX - bounds.left) * (this.canvas.width / bounds.width);
    this.pointer.y = (event.clientY - bounds.top) * (this.canvas.height / bounds.height);
    this.pointer.inside = true;
  }

  isDown(code) { return this.keys.has(code); }
  pressed(code) { return this.justPressedKeys.has(code); }

  endFrame() {
    this.justPressedKeys.clear();
    this.pointerPressed = false;
  }

  destroy() {
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    window.removeEventListener("blur", this.onBlur);
    this.canvas.removeEventListener("pointermove", this.onPointerMove);
    this.canvas.removeEventListener("pointerdown", this.onPointerDown);
    window.removeEventListener("pointerup", this.onPointerUp);
    this.canvas.removeEventListener("pointerleave", this.onPointerLeave);
  }
}