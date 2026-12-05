export class ArenaSwitch {
  constructor(definition, index) {
    this.x = definition.x;
    this.y = definition.y;
    this.label = definition.label ?? `S${index + 1}`;
    this.active = false;
    this.radius = 19;
  }

  activate() {
    if (this.active) return false;
    this.active = true;
    return true;
  }
}