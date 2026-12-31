import { Game } from "./game";

// Player 1's and Player 2's ships all lie flat, one per row, from the left edge.
function readyGame() {
  const game = new Game();
  deployBoth(game);
  return game;
}
function deployBoth(game) {
  for (let i = 0; i < 2; i++) {
    game.active.ships.forEach((ship, row) =>
      game.active.gameboard.placeShip(ship, [0, row])
    );
    game.confirmFleet();
  }
}
const fleetSquares = [5, 4, 3, 3, 2].flatMap((length, y) =>
  Array.from({ length }, (_, x) => [x, y])
);

describe("Setting up", () => {
  it("Starts with Player 1 placing ships", () => {
    const game = new Game();
    expect(game.phase).toBe("setup");
    expect(game.active.name).toBe("Player 1");
    expect(game.opponent.name).toBe("Player 2");
  });
  it("Gives each player the five classic ships", () => {
    const game = new Game();
    for (const player of game.players) {
      expect(player.ships.map((ship) => ship.length)).toEqual([5, 4, 3, 3, 2]);
    }
  });
  it("Will not continue until the whole fleet is placed", () => {
    const game = new Game();
    game.active.gameboard.placeShip(game.active.ships[0], [0, 0]);
    expect(game.confirmFleet()).toBe("Fleet Not Ready");
    expect(game.active.name).toBe("Player 1");
  });
  it("Lets Player 2 place ships next, then Player 1 fires first", () => {
    const game = new Game();
    game.active.gameboard.placeRandomly(game.active.ships);
    game.confirmFleet();
    expect(game.phase).toBe("setup");
    expect(game.active.name).toBe("Player 2");
    game.active.gameboard.placeRandomly(game.active.ships);
    game.confirmFleet();
    expect(game.phase).toBe("battle");
    expect(game.active.name).toBe("Player 1");
  });
  it("Ignores shots before the battle starts", () => {
    expect(new Game().attack([0, 0])).toBe("Not In Battle");
  });
});

describe("Taking turns", () => {
  it("A hit earns another shot", () => {
    const game = readyGame();
    expect(game.attack([0, 0])).toBe("Hit");
    expect(game.active.name).toBe("Player 1");
  });
  it("A miss passes the turn", () => {
    const game = readyGame();
    expect(game.attack([9, 9])).toBe("Miss");
    expect(game.active.name).toBe("Player 2");
  });
  it("Firing at the same square twice does not cost the turn", () => {
    const game = readyGame();
    game.attack([0, 0]);
    expect(game.attack([0, 0])).toBe("Already Hit");
    expect(game.active.name).toBe("Player 1");
  });
  it("Remembers the last turn so the next player can see it", () => {
    const game = readyGame();
    game.attack([0, 0]);
    game.attack([9, 9]);
    expect(game.lastTurn).toEqual([
      { point: [0, 0], result: "Hit" },
      { point: [9, 9], result: "Miss" },
    ]);
  });
});

describe("Winning", () => {
  it("Ends when the last ship sinks and counts the win once", () => {
    const game = readyGame();
    const results = fleetSquares.map((point) => game.attack(point));
    expect(results.filter((result) => result === "Sunk")).toHaveLength(5);
    expect(game.phase).toBe("over");
    expect(game.winner.name).toBe("Player 1");
    expect(game.players.map((player) => player.wins)).toEqual([1, 0]);
  });
  it("Ignores shots after the game is over", () => {
    const game = readyGame();
    fleetSquares.forEach((point) => game.attack(point));
    expect(game.attack([9, 9])).toBe("Not In Battle");
    expect(game.winner.wins).toBe(1);
  });
  it("A new game clears both boards but keeps the wins", () => {
    const game = readyGame();
    fleetSquares.forEach((point) => game.attack(point));
    game.reset();
    expect(game.phase).toBe("setup");
    expect(game.winner).toBeNull();
    expect(game.lastTurn).toEqual([]);
    expect(game.active.name).toBe("Player 1");
    expect(game.players.map((player) => player.wins)).toEqual([1, 0]);
    for (const player of game.players) {
      expect(player.gameboard.ships).toEqual([]);
      expect(player.gameboard.board.flat()).not.toContain("hit");
    }
    deployBoth(game);
    expect(game.phase).toBe("battle");
  });
});
