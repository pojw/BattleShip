import { Player } from "./player";

// The rules of a match. Nothing in here touches the page, so all of it can be
// tested without a browser.
export class Game {
  constructor() {
    this.players = [new Player("Player 1"), new Player("Player 2")];
    this.reset();
  }

  reset() {
    this.phase = "setup"; // then "battle", then "over"
    this.turn = 0;
    this.winner = null;
    this.shots = [];
    this.lastTurn = [];
    for (const player of this.players) player.newFleet();
  }

  get active() {
    return this.players[this.turn];
  }

  get opponent() {
    return this.players[1 - this.turn];
  }

  confirmFleet() {
    if (this.phase !== "setup") return "Not In Setup";
    if (!this.active.fleetReady()) return "Fleet Not Ready";
    if (this.turn === 1) this.phase = "battle";
    this.turn = 1 - this.turn;
    return "Ready";
  }

  attack(point) {
    if (this.phase !== "battle") return "Not In Battle";

    const board = this.opponent.gameboard;
    const result = board.receiveAttack(point);
    if (!["Hit", "Sunk", "Miss"].includes(result)) return result;

    this.shots.push({ point, result });
    if (result === "Miss") {
      this.lastTurn = this.shots;
      this.shots = [];
      this.turn = 1 - this.turn;
    } else if (board.sunkAllCheck()) {
      this.phase = "over";
      this.winner = this.active;
      this.winner.wins += 1;
    }
    return result;
  }
}
