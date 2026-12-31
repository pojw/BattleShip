# Battleship, tests first

A two-player Battleship game for the browser, built around one idea: **write the unit tests first, then create the application from them.**

![A battle in progress, with hits, misses and two sunk ships](docs/battle.jpg)

## The idea

Before building a screen, describe what the game must do as small tests. Then write just enough code to make each test pass. Once the rules work, the screen only has to show them.

1. **Write a test** that says what should happen.
2. **Run it and watch it fail.** The feature does not exist yet, so it should.
3. **Write the code** until the test passes.
4. **Repeat**, and run every test each time so nothing old breaks.

Battleship suits this well. "A ship cannot hang off the board" and "a miss ends your turn" are clear rules, and you can check them without opening a browser.

## One rule, from test to game

Start with the rule, written as a test in [`src/game.test.js`](src/game.test.js):

```js
it("A miss passes the turn", () => {
  const game = readyGame();
  expect(game.attack([9, 9])).toBe("Miss");
  expect(game.active.name).toBe("Player 2");
});
```

It fails, because there is no game yet. This is the part of [`src/game.js`](src/game.js) that makes it pass:

```js
if (result === "Miss") {
  this.lastTurn = this.shots;
  this.shots = [];
  this.turn = 1 - this.turn;
}
```

The screen comes last. It calls `game.attack()` when a player clicks a square and shows the answer.

## How the project grew

| Step | Built | Tests |
| --- | --- | --- |
| 1 | A ship that can turn, take hits and sink | [`ship.test.js`](src/ship.test.js) |
| 2 | A board that places ships and receives attacks | [`Gameboard.test.js`](src/Gameboard.test.js) |
| 3 | A full match: setup, turns, winning and restarting | [`game.test.js`](src/game.test.js) |
| 4 | The screen you play on | Checked by playing |

The ship and board had tests before work on the game screen began. The first version of the match rules was written straight into the screen, without tests. When the project was finished later, the difference was easy to see:

- **The part without tests had the biggest bugs.** After both players placed their ships, the battle never started. Wins were never counted, and restarting gave both players the same fixed layout.
- **Tests only protect what they describe.** Every board test used a ship of length 5, so nobody noticed that every vertical ship took up 5 squares, even the Destroyer, which should take 2.
- **Tests help only when you run them.** Two edge-of-the-board tests no longer matched the code and were failing.

The fix was to go back to the idea. Each board bug was written down as a test before it was repaired, and the match rules were moved out of the screen and rebuilt from tests. You can see it in the commit history: commits starting with "Test first" contain failing tests, and the commit after each one makes them pass.

## Play it

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install
npm start
```

Two players share one screen. Each places five ships in secret, then they take turns firing. A hit earns another shot and a miss ends the turn. The first to sink the whole enemy fleet wins.

You can play with a mouse, by touch, or with the keyboard: arrow keys move around the board, Enter picks a square and R rotates a ship.

![Placing ships on the board](docs/setup.jpg)

## Run the tests

```bash
npm test
```

While you work, `npm run test:watch` runs them again each time you save.

## What is where

| File | Job |
| --- | --- |
| `src/ship.js` | One ship and its hits |
| `src/Gameboard.js` | One player's board |
| `src/player.js` | A player, their fleet and their wins |
| `src/game.js` | Turns, winning and restarting |
| `src/index.js`, `src/dom.js`, `src/styles.css` | The screen |

Built with plain JavaScript, [Jest](https://jestjs.io) and [webpack](https://webpack.js.org). `npm run build` creates a ready-to-host copy in `dist/`.
