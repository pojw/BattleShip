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
    expect(board.placeShip(Carrier, [5, 9])).toEqual("Out of bounds on X-axis");
  });
  it("Out of bounds on y axis", () => {
    Carrier.changeOrientation();

    expect(board.placeShip(Carrier, [0, 5])).toEqual("Out of bounds on Y-axis");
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
});
