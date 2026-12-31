export class Ship {
  constructor(id, length, orientation) {
    this.id = id;
    this.length = length;
    this.orientation = orientation;
    this.lift();
  }

  // Every square this ship would cover if it started at [x, y].
  squaresFrom([x, y]) {
    return Array.from({ length: this.length }, (_, i) =>
      this.orientation === "hori" ? [x + i, y] : [x, y + i]
    );
  }

  occupy(squares) {
    this.squares = squares;
    this.remaining = [...squares];
  }

  // Take the ship off the board.
  lift() {
    this.squares = [];
    this.remaining = [];
  }

  gotHit([x, y]) {
    this.remaining = this.remaining.filter(([a, b]) => a !== x || b !== y);
    if (this.sunkChecking()) return "Sunk";
  }

  sunkChecking() {
    return this.squares.length > 0 && this.remaining.length === 0;
  }

  changeOrientation() {
    this.orientation = this.orientation === "hori" ? "vert" : "hori";
  }
}
