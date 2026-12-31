import { BOARD_SIZE } from "./Gameboard";

// Small helper: h("button", { class: "x", onclick: fn }, "Text", child)
export function h(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === false) continue;
    if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value === true ? "" : value);
  }
  node.append(...children);
  return node;
}

export const squareName = ([x, y]) => `${"ABCDEFGHIJ"[x]}${y + 1}`;

// A ship seen from above, drawn to fit its squares exactly.
export function shipArt(length, vertical = false) {
  const w = length * 20;
  const turrets = Array.from({ length: length - 1 }, (_, i) => {
    const x = 14 + i * 20;
    return i % 2
      ? `<rect x="${x - 3}" y="7" width="12" height="6" rx="1" class="deck"/>`
      : `<circle cx="${x}" cy="10" r="2.8" class="deck"/><path d="M${x} 10h8" class="gun"/>`;
  }).join("");
  const size = vertical ? `0 0 20 ${w}` : `0 0 ${w} 20`;
  const turn = vertical ? ' transform="matrix(0 1 1 0 0 0)"' : "";
  return `<svg viewBox="${size}" aria-hidden="true"><g${turn}>
    <path class="hull" d="M5 4H${w - 16}Q${w - 7} 5 ${w - 2} 10Q${w - 7} 15 ${w - 16} 16H5Q2 16 2 13V7Q2 4 5 4Z"/>
    ${turrets}</g></svg>`;
}

function shipPiece(ship) {
  const [x, y] = ship.squares[0];
  const vertical = ship.orientation === "vert";
  const piece = h("div", {
    class: `vessel${ship.sunkChecking() ? " sunk" : ""}`,
    style: vertical
      ? `grid-area: ${y + 1} / ${x + 1} / span ${ship.length} / span 1`
      : `grid-area: ${y + 1} / ${x + 1} / span 1 / span ${ship.length}`,
  });
  piece.innerHTML = shipArt(ship.length, vertical);
  return piece;
}

// options.showShips: draw every ship. Otherwise only sunk ones appear.
// options.onPick(point): makes the squares into buttons.
// options.onAim(point): the pointer or keyboard is on this square.
export function boardView(gameboard, { label, showShips, onPick, onAim, last }) {
  const grid = h("div", { class: "squares", role: "group", "aria-label": label });

  gameboard.board.forEach((row, y) =>
    row.forEach((state, x) => {
      const point = [x, y];
      const shown = state === "ship" && !showShips ? "blank" : state;
      const words = { blank: "open water", ship: "ship", hit: "hit", miss: "miss" };
      const isLast = last && last[0] === x && last[1] === y;
      const props = {
        class: `square ${shown}${isLast ? " last" : ""}`,
        style: `grid-area: ${y + 1} / ${x + 1}`,
        "data-point": `${x},${y}`,
        "aria-label": `${squareName(point)}, ${words[shown]}`,
      };
      if (onPick) {
        Object.assign(props, {
          type: "button",
          tabindex: x + y === 0 ? "0" : "-1",
          onclick: () => onPick(point),
          onmouseenter: () => onAim?.(point),
          onfocus: () => onAim?.(point),
        });
      } else {
        props.role = "img";
      }
      grid.append(h(onPick ? "button" : "div", props));
    })
  );

  for (const ship of gameboard.ships) {
    if (showShips || ship.sunkChecking()) grid.append(shipPiece(ship));
  }
  if (onPick) grid.addEventListener("keydown", moveWithArrows);
  if (onAim) grid.addEventListener("mouseleave", () => onAim(null));

  const axis = (names, name) =>
    h("div", { class: `axis ${name}`, "aria-hidden": "true" },
      ...names.map((text) => h("span", {}, text)));
  return h("div", { class: "chart" },
    axis([..."ABCDEFGHIJ"], "across"),
    axis(Array.from({ length: BOARD_SIZE }, (_, i) => String(i + 1)), "down"),
    h("div", { class: "neatline" }, grid));
}

export function focusSquare(grid, point) {
  const target = grid.querySelector(`[data-point="${point}"]`);
  if (!target) return;
  grid.querySelector('[tabindex="0"]')?.setAttribute("tabindex", "-1");
  target.setAttribute("tabindex", "0");
  target.focus();
}

function moveWithArrows(event) {
  const step = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
  }[event.key];
  if (!step || !event.target.dataset.point) return;
  event.preventDefault();
  const [x, y] = event.target.dataset.point.split(",").map(Number);
  focusSquare(event.currentTarget, [x + step[0], y + step[1]]);
}
