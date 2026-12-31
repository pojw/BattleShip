export const BOARD_SIZE = 10;

const inRange = (n) => n >= 0 && n < BOARD_SIZE;

// Points are always [x, y]. The board is stored by row, so read board[y][x].
export class GameBoard {
  constructor() {
    this.createBoard();
  }

  createBoard() {
    this.ships = [];
    this.board = Array.from({ length: BOARD_SIZE }, () =>
      new Array(BOARD_SIZE).fill("blank")
    );
    return this.board;
  }

  // The reason a ship cannot go here, or null when it fits.
  placementProblem(ship, start) {
    const squares = ship.squaresFrom(start);
    if (!squares.every(([x]) => inRange(x))) return "Out of bounds on X-axis";
    if (!squares.every(([, y]) => inRange(y))) return "Out of bounds on Y-axis";
    if (squares.some(([x, y]) => this.board[y][x] !== "blank")) {
      return "Already Placed";
    }
    return null;
  }

  checkPlace(ship, start) {
    return this.placementProblem(ship, start) === null;
  }

  // Returns the changed row for a horizontal ship, the whole board for a
  // vertical one, or the reason the ship could not be placed.
  placeShip(ship, start) {
    const point = start.map(Number);
    const problem = this.placementProblem(ship, point);
    if (problem) return problem;

    this.removeShip(ship);
    const squares = ship.squaresFrom(point);
    for (const [x, y] of squares) this.board[y][x] = "ship";
    ship.occupy(squares);
    this.ships.push(ship);

    return ship.orientation === "hori" ? this.board[point[1]] : this.board;
  }

  removeShip(ship) {
    if (!this.ships.includes(ship)) return;
    for (const [x, y] of ship.squares) this.board[y][x] = "blank";
    ship.lift();
    this.ships = this.ships.filter((other) => other !== ship);
  }

  placeRandomly(fleet) {
    for (const ship of [...this.ships]) this.removeShip(ship);
    const pick = (limit) => Math.floor(Math.random() * limit);
    for (const ship of fleet) {
      do {
        if (pick(2)) ship.changeOrientation();
      } while (
        typeof this.placeShip(ship, [pick(BOARD_SIZE), pick(BOARD_SIZE)]) ===
        "string"
      );
    }
  }

  shipAt([x, y]) {
    return this.ships.find((ship) =>
      ship.squares.some(([a, b]) => a === x && b === y)
    );
  }

  receiveAttack(point) {
    const [x, y] = point.map(Number);
    if (!inRange(x) || !inRange(y)) return "Out of bounds";

    switch (this.board[y][x]) {
      case "hit":
        return "Already Hit";
      case "miss":
        return "Already Missed";
      case "ship":
        this.board[y][x] = "hit";
        return this.shipAt([x, y]).gotHit([x, y]) || "Hit";
      default:
        this.board[y][x] = "miss";
        return "Miss";
    }
  }

  sunkAllCheck() {
    if (this.ships.length === 0) return false;
    return this.ships.every((ship) => ship.sunkChecking()) && "All Sunk";
  }
}
