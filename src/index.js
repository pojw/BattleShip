import "@fontsource/cabin/latin-400.css";
import "@fontsource/cabin/latin-600.css";
import "@fontsource/libre-caslon-text/latin-400-italic.css";
import "./styles.css";
import { boardView, focusSquare, h, shipArt, squareName } from "./dom";
import { Game } from "./game";

const byId = (id) => document.getElementById(id);

const PROBLEMS = {
  "Out of bounds on X-axis": "That runs off the side of the board.",
  "Out of bounds on Y-axis": "That runs off the bottom of the board.",
  "Already Placed": "Another ship is already there.",
};

// Draws the game and passes clicks to it. The rules live in game.js.
class Controller {
  constructor() {
    this.game = new Game();
    byId("new-game").addEventListener("click", () => this.askForNewGame());
    byId("confirm").addEventListener("close", (event) => {
      if (event.target.returnValue === "yes") this.startGame();
    });
    document.addEventListener("keydown", (event) => {
      const plain = !event.metaKey && !event.ctrlKey && !event.altKey;
      if (plain && event.key.toLowerCase() === "r" && this.screen === "setup") {
        if (!byId("confirm").open) this.rotate();
      }
    });
    this.startGame();
  }

  startGame() {
    this.game.reset();
    this.showSetup();
  }

  askForNewGame() {
    if (this.game.phase === "over") return this.startGame();
    byId("confirm").returnValue = "no";
    byId("confirm").showModal();
  }

  say(text) {
    byId("status").textContent = text;
  }

  // Swap the page content, keeping the keyboard on the same square.
  draw(...content) {
    const focused = document.activeElement?.dataset?.point;
    byId("stage").replaceChildren(...content);
    byId("score").replaceChildren(
      ...this.game.players.map(({ name, wins }) =>
        h("span", {}, `${name}: ${wins} ${wins === 1 ? "win" : "wins"}`))
    );
    const grid = document.querySelector("button.square")?.parentElement;
    if (focused && grid) focusSquare(grid, focused);
  }

  // Placing ships

  showSetup() {
    this.screen = "setup";
    this.aim = null;
    this.selected = this.game.active.ships[0];
    this.say(`${this.game.active.name}, place your fleet.`);
    this.drawSetup();
  }

  nextUnplaced() {
    const { ships, gameboard } = this.game.active;
    return ships.find((ship) => !gameboard.ships.includes(ship));
  }

  drawSetup() {
    const player = this.game.active;
    const { gameboard } = player;
    const left = player.ships.length - gameboard.ships.length;

    const fleet = player.ships.map((ship) => {
      const placed = gameboard.ships.includes(ship);
      const button = h("button", {
        type: "button",
        class: `berth${placed ? " placed" : ""}`,
        "aria-pressed": String(ship === this.selected),
        onclick: () => this.pickUp(ship),
      });
      const art = h("span", { class: "art", style: `--length: ${ship.length}` });
      art.innerHTML = shipArt(ship.length);
      button.append(
        h("span", { class: "name" }, ship.id),
        art,
        h("span", { class: "note" }, placed ? "Placed" : `${ship.length} squares`)
      );
      return h("li", {}, button);
    });

    this.draw(
      h("section", { class: "setup" },
        boardView(gameboard, {
          label: `${player.name}'s board`,
          showShips: true,
          onPick: (point) => this.place(point),
          onAim: (point) => this.preview(point),
        }),
        h("div", { class: "harbour" },
          h("h2", {}, "Your fleet"),
          h("p", {}, "Pick a ship, then a square. Pick a placed ship to move it."),
          h("ul", { class: "berths" }, ...fleet),
          h("div", { class: "actions" },
            h("button", {
              type: "button",
              class: "button quiet",
              disabled: !this.selected,
              title: "Shortcut: R",
              onclick: () => this.rotate(),
            }, "Rotate (R)"),
            h("button", {
              type: "button",
              class: "button quiet",
              onclick: () => this.placeRandomly(),
            }, "Place randomly"),
            h("button", {
              type: "button",
              class: "button quiet",
              disabled: gameboard.ships.length === 0,
              onclick: () => this.clear(),
            }, "Clear board")),
          h("button", {
            type: "button",
            class: "button wide",
            disabled: left > 0,
            onclick: () => this.confirmFleet(),
          }, left ? `${left} ${left === 1 ? "ship" : "ships"} left to place` : "Confirm fleet")))
    );
    this.preview(this.aim);
  }

  // Shade the squares the selected ship would cover.
  preview(point) {
    this.aim = point;
    for (const square of document.querySelectorAll(".fits, .blocked")) {
      square.classList.remove("fits", "blocked");
    }
    if (!point || !this.selected) return;
    const { gameboard } = this.game.active;
    if (gameboard.shipAt(point)) return;
    const fits = gameboard.checkPlace(this.selected, point);
    for (const covered of this.selected.squaresFrom(point)) {
      document
        .querySelector(`[data-point="${covered}"]`)
        ?.classList.add(fits ? "fits" : "blocked");
    }
  }

  pickUp(ship) {
    this.game.active.gameboard.removeShip(ship);
    this.selected = ship;
    this.say(`Choose a square for the ${ship.id}.`);
    this.drawSetup();
  }

  place(point) {
    const { gameboard } = this.game.active;
    const ship = this.selected;
    const occupant = gameboard.shipAt(point);
    if (!ship) {
      if (occupant) this.pickUp(occupant);
      return;
    }
    const problem = gameboard.placementProblem(ship, point);
    if (problem) {
      this.say(`${PROBLEMS[problem]} Try another square or rotate the ${ship.id}.`);
      return;
    }
    gameboard.placeShip(ship, point);
    this.selected = this.nextUnplaced();
    this.say(
      this.selected
        ? `${ship.id} placed at ${squareName(point)}. Next, the ${this.selected.id}.`
        : "All ships placed. Confirm your fleet when you are happy with it."
    );
    this.drawSetup();
  }

  rotate() {
    if (!this.selected) return;
    this.selected.changeOrientation();
    const way = this.selected.orientation === "hori" ? "across" : "down";
    this.say(`${this.selected.id} now points ${way}.`);
    this.preview(this.aim);
  }

  placeRandomly() {
    const { gameboard, ships } = this.game.active;
    gameboard.placeRandomly(ships);
    this.selected = undefined;
    this.say("All ships placed. Confirm your fleet when you are happy with it.");
    this.drawSetup();
  }

  clear() {
    this.game.active.newFleet();
    this.selected = this.game.active.ships[0];
    this.say("Board cleared.");
    this.drawSetup();
  }

  confirmFleet() {
    if (this.game.confirmFleet() === "Ready") this.showHandover();
  }

  // Both players share one screen, so hide everything while it changes hands.
  showHandover() {
    this.screen = "handover";
    const { active, opponent, phase, lastTurn } = this.game;
    const placing = phase === "setup";
    const report = lastTurn.map(({ point, result }) =>
      h("li", { class: result.toLowerCase() }, `${squareName(point)} ${result.toLowerCase()}`));

    const button = h("button", {
      type: "button",
      class: "button",
      onclick: () => (placing ? this.showSetup() : this.showBattle()),
    }, placing ? "Place my fleet" : "Start my turn");

    this.say("");
    this.draw(
      h("section", { class: "handover" },
        h("h2", {}, `Pass the screen to ${active.name}`),
        h("p", {}, `${opponent.name}, look away once you have handed it over.`),
        ...(report.length
          ? [h("p", { class: "report-title" }, `${opponent.name} fired at:`),
             h("ul", { class: "report" }, ...report)]
          : []),
        button)
    );
    button.focus();
  }

  // Battle

  showBattle() {
    this.screen = "battle";
    this.viewer = this.game.active;
    this.target = this.game.opponent;
    this.lastShot = null;
    this.say(`${this.viewer.name}, choose a square to fire at.`);
    this.drawBattle();
  }

  drawBattle() {
    const { game, viewer, target } = this;
    const over = game.phase === "over";
    const turnEnded = !over && game.active !== viewer;

    let next = "";
    if (turnEnded) {
      next = h("button", {
        type: "button",
        class: "button",
        onclick: () => this.showHandover(),
      }, "End turn");
    } else if (over) {
      next = h("button", {
        type: "button",
        class: "button",
        onclick: () => this.startGame(),
      }, "Play again");
    }

    this.draw(
      h("section", { class: "battle" },
        h("div", { class: "side enemy" },
          h("div", { class: "side-head" },
            h("h2", {}, over ? `${target.name}'s fleet` : "Enemy waters"), next),
          boardView(target.gameboard, {
            label: "Enemy waters",
            showShips: over,
            last: this.lastShot,
            onPick: turnEnded || over ? undefined : (point) => this.fire(point),
          })),
        h("div", { class: "side own" },
          h("div", { class: "side-head" },
            h("h2", {}, over ? `${viewer.name}'s fleet` : "Your fleet")),
          boardView(viewer.gameboard, { label: "Your fleet", showShips: true }),
          h("h3", {}, "Enemy ships"),
          this.roster(target)))
    );
    if (next) next.focus();
  }

  roster(player) {
    return h("ul", { class: "roster" }, ...player.ships.map((ship) => {
      const sunk = ship.sunkChecking();
      const art = h("span", { class: "art", style: `--length: ${ship.length}` });
      art.innerHTML = shipArt(ship.length);
      return h("li", { class: sunk ? "sunk" : "" },
        h("span", { class: "name" }, ship.id), art,
        h("span", { class: "note" }, sunk ? "Sunk" : "Afloat"));
    }));
  }

  fire(point) {
    const result = this.game.attack(point);
    const name = squareName(point);
    if (result.startsWith("Already")) {
      this.say(`You already fired at ${name}. Choose another square.`);
      return;
    }
    this.lastShot = point;
    if (this.game.phase === "over") {
      this.say(`${this.game.winner.name} wins. Every enemy ship is sunk.`);
    } else if (result === "Sunk") {
      const ship = this.target.gameboard.shipAt(point);
      this.say(`${name}: you sank the ${ship.id}. Fire again.`);
    } else if (result === "Hit") {
      this.say(`${name}: hit. Fire again.`);
    } else {
      this.say(`${name}: miss. Your turn is over.`);
    }
    this.drawBattle();
  }
}

new Controller();
