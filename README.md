# Battleship

A two-player Battleship game. I made this a while ago as a project idea from [The Odin Project](https://www.theodinproject.com), to understand test-driven development (TDD).

![A game in progress](docs/battle.jpg)

## The idea

Write the tests first, then build the app after.

1. Write a test for what a function should do.
2. Write the function until it gives the right answer.
3. Once the functions work, build the game on top of them.

For example, this test says that missing a shot ends your turn:

```js
it("A miss passes the turn", () => {
  const game = readyGame();
  expect(game.attack([9, 9])).toBe("Miss");
  expect(game.active.name).toBe("Player 2");
});
```

The tests are in `src`, in the files ending in `.test.js`.

## Run it

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install
npm start
```

To run the tests:

```bash
npm test
```

## How to play

Two players share one screen. Place your ships, pass the screen over, and take turns firing. A hit gives you another shot. Sink all five ships to win.

Made with JavaScript, Jest and webpack.
