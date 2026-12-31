import { GameBoard } from "./Gameboard";
import { Ship } from "./ship";
describe("Gameboard Functions", () => {
  let board;
  let Carrier;
  beforeEach(() => {
    board = new GameBoard();
    board.createBoard();
    Carrier = new Ship("Carrier", 5, "hori");
  });
  it("Creates a blank 10 by 10 board", () => {
    const expected = Array.from({ length: 10 }, () =>
      new Array(10).fill("blank")
    );
    expect(board.board).toStrictEqual(expected);
  });
  it("Place first ship", () => {
    expect(board.placeShip(Carrier, [0, 0])).toEqual([
      "ship",
      "ship",
      "ship",
      "ship",
      "ship",
      "blank",
      "blank",
      "blank",
      "blank",
      "blank",
    ]);
  });
  it("Place ship at 2,2", () => {
    expect(board.placeShip(Carrier, [2, 2])).toEqual([
      "blank",
      "blank",
      "ship",
      "ship",
      "ship",
      "ship",
      "ship",
      "blank",
      "blank",
      "blank",
    ]);
  });
  it("Place Ship at 3,1", () => {
    expect(board.placeShip(Carrier, [3, 1])).toEqual([
      "blank",
      "blank",
      "blank",
      "ship",
      "ship",
      "ship",
      "ship",
      "ship",
      "blank",
      "blank",
    ]);
  });
  it("place first vertical ship", () => {
    Carrier.changeOrientation();
    expect(board.placeShip(Carrier, [0, 2])).toEqual([
      [
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
      ],
      [
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
      ],
      [
        "ship",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
      ],
      [
        "ship",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
      ],
      [
        "ship",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
      ],
      [
        "ship",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
      ],
      [
        "ship",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
      ],
      [
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
      ],
      [
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
      ],
      [
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
        "blank",
      ],
    ]);
  });
  it("Out of bounds on x axis", () => {
    expect(board.placeShip(Carrier, [6, 9])).toEqual("Out of bounds on X-axis");
  });
  it("Out of bounds on y axis", () => {
    Carrier.changeOrientation();

    expect(board.placeShip(Carrier, [0, 6])).toEqual("Out of bounds on Y-axis");
  });
  it("First attack", () => {
    board.placeShip(Carrier, [0, 0]);
    expect(board.receiveAttack([3, 0])).toEqual("Hit");
  });
  it("Sinks a horizontal ship", () => {
    board.placeShip(Carrier, [0, 0]);
    board.receiveAttack([0, 0]);
    board.receiveAttack([1, 0]);
    board.receiveAttack([2, 0]);
    board.receiveAttack([3, 0]);
    expect(board.receiveAttack([4, 0])).toEqual("Sunk");
  });
  it("Sinks a vertical ship", () => {
    Carrier.changeOrientation();
    board.placeShip(Carrier, [0, 0]);
    board.receiveAttack([0, 0]);

    board.receiveAttack([0, 1]);
    board.receiveAttack([0, 2]);
    board.receiveAttack([0, 3]);
    expect(board.receiveAttack([0, 4])).toEqual("Sunk");
  });
  it("Reports a repeated miss", () => {
    board.receiveAttack([0, 0]);
    expect(board.receiveAttack([0, 0])).toEqual("Already Missed");
  });
  it("Ships cannot overlap", () => {
    board.placeShip(Carrier, [0, 0]);
    expect(board.placeShip(Carrier, [0, 0])).toEqual("Already Placed");
  });
  it("Reports when every ship is sunk", () => {
    board.placeShip(Carrier, [0, 0]);
    board.receiveAttack([0, 0]);
    board.receiveAttack([1, 0]);
    board.receiveAttack([2, 0]);
    board.receiveAttack([3, 0]);
    board.receiveAttack([4, 0]);
    const Large = new Ship("Large", 5, "hori");
    board.placeShip(Large, [0, 2]);
    board.receiveAttack([0, 2]);
    board.receiveAttack([1, 2]);
    board.receiveAttack([2, 2]);
    board.receiveAttack([3, 2]);
    board.receiveAttack([4, 2]);
    expect(board.sunkAllCheck()).toEqual("All Sunk");
  });

  // Bugs and edge cases found by reading and playing the game.
  it("Ships may touch the right and bottom edges", () => {
    expect(board.checkPlace(Carrier, [5, 9])).toBe(true);
    Carrier.changeOrientation();
    expect(board.checkPlace(Carrier, [9, 5])).toBe(true);
  });
  it("A vertical ship covers its own length, not always 5", () => {
    const Destroyer = new Ship("Destroyer", 2, "vert");
    board.placeShip(Destroyer, [0, 0]);
    const column = board.board.map((row) => row[0]);
    expect(column.filter((cell) => cell === "ship")).toHaveLength(2);
  });
  it("A short vertical ship fits against the bottom edge", () => {
    const Destroyer = new Ship("Destroyer", 2, "vert");
    expect(board.placeShip(Destroyer, [0, 8])).toBe(board.board);
  });
  it("A short ship fits in a gap smaller than 5", () => {
    const Destroyer = new Ship("Destroyer", 2, "hori");
    board.placeShip(Carrier, [3, 0]);
    expect(board.placeShip(Destroyer, [0, 0])).not.toEqual("Already Placed");
  });
  it("A new board forgets the old ships", () => {
    board.placeShip(Carrier, [0, 0]);
    board.createBoard();
    expect(board.ships).toEqual([]);
    const Fresh = new Ship("Carrier", 5, "hori");
    expect(board.placeShip(Fresh, [0, 0])).not.toEqual("Already Placed");
  });
  it("An empty board does not count as all sunk", () => {
    expect(board.sunkAllCheck()).toBe(false);
  });
  it("Rejects an attack outside the board", () => {
    expect(board.receiveAttack([10, 0])).toEqual("Out of bounds");
    expect(board.receiveAttack([0, -1])).toEqual("Out of bounds");
  });
  it("Reports a repeated hit", () => {
    board.placeShip(Carrier, [0, 0]);
    board.receiveAttack([0, 0]);
    expect(board.receiveAttack([0, 0])).toEqual("Already Hit");
  });
  it("Placing a ship leaves the given point alone", () => {
    const point = ["2", "3"];
    board.placeShip(Carrier, point);
    expect(point).toEqual(["2", "3"]);
  });

  // Finishing the features the notes in the code asked for.
  it("Removes a ship so it can be placed again", () => {
    board.placeShip(Carrier, [0, 0]);
    board.removeShip(Carrier);
    expect(board.ships).toEqual([]);
    expect(board.board[0]).toEqual(new Array(10).fill("blank"));
    expect(board.placeShip(Carrier, [2, 0])).not.toEqual("Already Placed");
  });
  it("Finds the ship at a point", () => {
    board.placeShip(Carrier, [0, 0]);
    expect(board.shipAt([4, 0])).toBe(Carrier);
    expect(board.shipAt([5, 0])).toBeUndefined();
  });
  it("Places a whole fleet at random without overlaps", () => {
    for (let round = 0; round < 50; round++) {
      board.createBoard();
      const fleet = [5, 4, 3, 3, 2].map((n, i) => new Ship(`Ship ${i}`, n, "hori"));
      board.placeRandomly(fleet);
      expect(board.ships).toHaveLength(5);
      const taken = board.board.flat().filter((cell) => cell === "ship");
      expect(taken).toHaveLength(17);
    }
  });
});
