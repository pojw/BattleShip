import { GameBoard } from "./Gameboard";
import { Player } from "./player";
import { ship } from "./ship";
import "./styles.css";

class controller {
  constructor() {
    this.startGame();
  }

  GameBoard(currentPlayer) {
    let otherplayer = "";
    if (currentPlayer == "player1") {
      otherplayer = "player2";
    } else {
      otherplayer = "player1";
    }
    let gameboard = document.getElementById(otherplayer);
    gameboard.textContent = "";

    for (let i in this[otherplayer].gameboard.board) {
      for (let j in this[otherplayer].gameboard.board[i]) {
        let info = this[otherplayer].gameboard.board[i][j];

        let div = document.createElement("Button");

        if (info == "hit") {
          div.textContent = info;

          div.classList.add("hitShip");
        }
        if (info == "miss") {
          div.textContent = info;

          div.classList.add("miss");
        }
        let location = `${i + j + otherplayer}`;

        div.id = location;
        div.addEventListener("mouseover", () => {
          this.highlight(location);
        });
        div.addEventListener("mouseout", () => {
          this.removeHighlight(location);
        });
        div.addEventListener("click", () => {
          if (info == "blank" || info == "ship") {
            if (this[currentPlayer].turn) {
              let status = this[otherplayer].gameboard.reivceAttack([j, i]);
              this.GameBoard(currentPlayer);
              if (status == "Hit" || status == "Sunked") {
              } else {
                this.switchTurns(currentPlayer);
              }
              if (this[otherplayer].gameboard.sunkAllCheck() == "All Sunked") {
                this[currentPlayer].wins += 1;
                alert(currentPlayer + "WOONNN");
                this.reset();
              }
            }
          }
        });

        div.classList.add("cell");
        gameboard.appendChild(div);
      }
    }
    //other side empty

    let gameboard2 = document.getElementById(currentPlayer);
    gameboard2.textContent = "";
    for (let i in this[currentPlayer].gameboard.board) {
      for (let j in this[currentPlayer].gameboard.board[i]) {
        let div = document.createElement("Button");
        div.classList.add("cell");
        let info = this[currentPlayer].gameboard.board[i][j];
        if (info == "ship") {
          div.textContent = info;
        }
        if (info == "hit") {
          div.classList.add("hitShip");
          div.textContent = info;
        }
        if (info == "miss") {
          div.classList.add("miss");
          div.textContent = info;
        }
        gameboard2.appendChild(div);
      }
    }
  }
  placingShips() {
    this.newBoard("player1");
    this.hiddenBoard("player2");
  }
  startGame() {
    this.player1 = new Player("Player 1");
    this.player2 = new Player("Player 2");
    this.player1.turn = true;
    this.shipLocation("player1");
    this.placingShips();
    // this.placeShipsRandomly();

    // this.GameBoard("player1");

    this.settings();
  }
  hiddenBoard(player) {
    let gameboard = document.getElementById(player);
    gameboard.textContent = "";
    for (let i in this[player].gameboard.board) {
      for (let j in this[player].gameboard.board[i]) {
        let info = this[player].gameboard.board[i][j];

        let div = document.createElement("Button");

        div.classList.add("cell");
        gameboard.appendChild(div);
      }
    }
  }
  showItems(player) {
    let items = document.getElementById(player + "ShipsShowing");
    items.classList.add("show");
  }
  hideItems(player) {
    let items = document.getElementById(player + "ShipsShowing");
    items.classList.remove("show");
  }
  shipLocation(player) {
    let area = document.getElementById(player + "Ships");
    area.textContent = "";

    let rotate = document.createElement("button");
    if (!this[player].ships.includes(this[player].currentShip)) {
      rotate.textContent = "Rotation: Not selected";
    } else {
      rotate.textContent = `Rotation: ${this[player].currentShip.orintation}`;
      rotate.addEventListener("click", () => {
        this[player].currentShip.changeOrintation();
        rotate.textContent = `Rotation: ${this[player].currentShip.orintation}`;
      });
    }
    let done = document.createElement("button");
    done.textContent = "Done";
    done.addEventListener("click", () => {
      if (player == "player2") {
        alert("Both ready");
      }
      if (this[player].placeShips.length == 5) {
        this.hiddenBoard("player1");

        this.newBoard("player2");
        this.shipLocation("player2");
      } else {
        alert("Place all ships first");
      }
    });
    rotate.id = "rotate";
    area.appendChild(done);

    area.appendChild(rotate);
    let ships = document.createElement("div");
    for (let i of this[player].ships) {
      if (!this[player].placeShips.includes(i)) {
        let element = document.createElement("button");
        element.textContent = i.id;
        element.classList.add("text");
        element.addEventListener("click", () => {
          this[player].currentShip = i;
          this.shipLocation(player);
        });
        ships.appendChild(element);
      }
      area.appendChild(ships);
    }
  }
  checkStart() {
    if (
      this.player1.placeShips.length == 5 &&
      this.player2.placeShips.length == 5
    ) {
      this.GameBoard("player1");
    }
  }
  settings() {
    let area = document.getElementById("settings");
    area.textContent = `${this.player1.player} Wins: ${this.player1.wins}
   \n${this.player2.player} Wins: ${this.player2.wins}
   \n `;
    let button = document.createElement("button");
    button.addEventListener("click", () => {
      this.reset();
    });
    button.textContent = "Restart";
    area.appendChild(button);

    let start = document.createElement("button");
    start.textContent = "Start";
    start.addEventListener("click", () => {
      this.checkStart();
    });
    area.appendChild(start);
  }
  switchTurns(currentPlayer) {
    this[currentPlayer].turn = false;

    setTimeout(() => {
      //eventlauyyy come back and set a blcoking screen saying is other player ready
      if (currentPlayer == "player1") {
        this.player2.turn = true;

        this.GameBoard("player2");
      } else {
        this.player1.turn = true;
        this.GameBoard("player1");
      }
    }, 1000);
  }

  placeShipsRandomly() {
    this.player1.gameboard.placeShip(this.player1.ships[0], [0, 0]);
    this.player1.gameboard.placeShip(this.player1.ships[1], [2, 2]);
    this.player1.gameboard.placeShip(this.player1.ships[2], [5, 5]);
    this.player1.gameboard.placeShip(this.player1.ships[3], [6, 6]);
    this.player1.gameboard.placeShip(this.player1.ships[4], [7, 3]);
    this.player2.gameboard.placeShip(this.player2.ships[0], [0, 0]);
    this.player2.gameboard.placeShip(this.player2.ships[1], [2, 2]);
    this.player2.gameboard.placeShip(this.player2.ships[2], [5, 5]);
    this.player2.gameboard.placeShip(this.player2.ships[3], [6, 6]);
    this.player2.gameboard.placeShip(this.player2.ships[4], [7, 3]);
    console.log(this.player1.gameboard);
  }
  highlight(id) {
    let box = document.getElementById(id);

    box.classList.add("highlight");
  }
  removeHighlight(id) {
    let box = document.getElementById(id);

    box.classList.remove("highlight");
  }
  newBoard(player) {
    let gameboard = document.getElementById(player);
    gameboard.textContent = "";
    for (let i in this[player].gameboard.board) {
      for (let j in this[player].gameboard.board[i]) {
        let div = document.createElement("Button");
        div.classList.add("cell");
        let info = this[player].gameboard.board[i][j];

        if (info == "ship") {
          div.textContent = info;
          gameboard.appendChild(div);
        } else {
          let location = `${i + j + player}`;

          div.id = location;
          div.addEventListener("mouseover", () => {
            this.highlight(location);
          });
          div.addEventListener("mouseout", () => {
            this.removeHighlight(location);
          });
          div.addEventListener("click", () => {
            if (this[player].ships.includes(this[player].currentShip)) {
              let valid = this[player].gameboard.placeShip(
                this[player].currentShip,
                [j, i]
              );
              if (
                valid == "Out of bounce on Y-axis" ||
                valid == "Out of bounce on X-axis"
              ) {
                alert("Out of bounce on Y-axis");
              } else if (valid == "Already Placed") {
                alert("cant overlap");
              } else {
                this[player].placeShips.push(this[player].currentShip);

                this[player].currentShip = null;
                this.newBoard(player);
                this.shipLocation(player);
              }
            }
          });
          gameboard.appendChild(div);
        }
      }
    }
  }
  reset() {
    this.player1.placeShips = [];
    this.player2.placeShips = [];
    this.player1.gameboard.createBoard();
    this.player2.gameboard.createBoard();
    this.player1.gameboard.cantPlace = new Set();
    this.player2.gameboard.cantPlace = new Set();

    this.player1.newShips();
    this.player2.newShips();

    this.shipLocation("player1");
    this.placingShips();
    this.settings();
  }
}
let game = new controller();

//add a rotaiton , if roraiotn pressed roated it
