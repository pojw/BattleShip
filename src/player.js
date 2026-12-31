import { GameBoard } from "./Gameboard";
import { Ship } from "./ship";
export class Player {
  constructor(player) {
    this.player = player;
    this.gameboard = new GameBoard();
    this.gameboard.createBoard();
    this.turn = false;
    this.ships = [
      new Ship("Carrier", 5, "hori"),
      new Ship("Battleship", 4, "hori"),
      new Ship("Cruiser", 3, "hori"),
      new Ship("Submarine", 3, "hori"),
      new Ship("Destroyer", 2, "hori"),
    ];
    this.wins = 0;
    this.currentShip = "";
    this.placeShips = [];
  }
}

//next feature is the players and havng the proper identificaiotn towards them,
//after creating players calss, I wil create the UI for it
