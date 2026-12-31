import { GameBoard } from "./Gameboard";
import { Ship } from "./ship";

const FLEET = [
  ["Carrier", 5],
  ["Battleship", 4],
  ["Cruiser", 3],
  ["Submarine", 3],
  ["Destroyer", 2],
];

export class Player {
  constructor(name) {
    this.name = name;
    this.wins = 0;
    this.gameboard = new GameBoard();
    this.newFleet();
  }

  newFleet() {
    this.gameboard.createBoard();
    this.ships = FLEET.map(([id, length]) => new Ship(id, length, "hori"));
  }

  fleetReady() {
    return this.gameboard.ships.length === this.ships.length;
  }
}
