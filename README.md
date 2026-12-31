# Battleship

I built this to try out an idea: write the unit tests first, and then make the application out of them.

So before there was a board to click on, there were tests saying what a ship is, what happens when it gets hit, and when it sinks. The code came from trying to make those pass.

![A game in progress](docs/battle.jpg)

## Why tests first?

Battleship is really just a pile of small rules. A ship can't hang off the board. Two ships can't overlap. If you miss, your turn is over. You don't need a screen to check any of that, you only need to write it down.

Take the last one. As a test, it looks like this:

```js
it("A miss passes the turn", () => {
  const game = readyGame();
  expect(game.attack([9, 9])).toBe("Miss");
  expect(game.active.name).toBe("Player 2");
});
```

Run it and it fails, because nothing knows about turns yet. That's the point. Now you know exactly what to write next:

```js
if (result === "Miss") {
  this.lastTurn = this.shots;
  this.shots = [];
  this.turn = 1 - this.turn;
}
```

It passes, and you move on to the next rule. By the time you get to the screen, the game already works and the screen just has to show it.

## What I learned

I started with the ship, then the board, both with tests. Then I got to the screen and wrote the turns and the winning straight into it, with no tests.

That's where it went wrong. You could place all your ships and the battle would never start. Nobody's wins got counted. The restart button gave both players the exact same board.

The tested part wasn't perfect either. All my board tests used the Carrier, which is 5 squares long, so I never noticed that every vertical ship came out 5 squares long. Even the Destroyer, which is supposed to be 2. A test only catches what you thought to ask.

I finished the game by going back to the original idea: write down each bug as a failing test, then fix it. The turns and winning were pulled out of the screen and redone from tests too. If you look through the commits, the ones that start with "Test first" are full of failing tests, and the next commit makes them pass.

The tests are in [`ship.test.js`](src/ship.test.js), [`Gameboard.test.js`](src/Gameboard.test.js) and [`game.test.js`](src/game.test.js). Read them in that order and you'll see the game get built.

## Playing it

You'll need [Node.js](https://nodejs.org) (20 or newer) and someone to play against.

```bash
npm install
npm start
```

You share one screen. Hide your ships, pass it over, and take turns shooting. If you hit something you get to go again. Sink all five ships to win.

R turns a ship while you're placing it, and the arrow keys and Enter work if you don't want to use the mouse.

![Placing ships](docs/setup.jpg)

## Running the tests

```bash
npm test
```

Or `npm run test:watch` to have them rerun every time you save.

The rules are in `src/ship.js`, `src/Gameboard.js`, `src/player.js` and `src/game.js`. Everything you see on screen is in `src/index.js`, `src/dom.js` and `src/styles.css`. It's plain JavaScript with Jest and webpack.
