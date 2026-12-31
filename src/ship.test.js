import { Ship } from "./ship";

describe("Ship functions", () => {
  let Carrier;
  beforeEach(() => {
    Carrier = new Ship("Carrier", 5, "hori");
  });
  it("Name of ship", () => {
    expect(Carrier.length).toBe(5);
  });
  it("Orientation change", () => {
    expect(Carrier.orientation).toBe("hori");
    Carrier.changeOrientation();
    expect(Carrier.orientation).toBe("vert");
  });
  it("Turns back to horizontal", () => {
    Carrier.changeOrientation();
    Carrier.changeOrientation();
    expect(Carrier.orientation).toBe("hori");
  });
  it("Lists the squares it would cover from a starting point", () => {
    const Destroyer = new Ship("Destroyer", 2, "hori");
    expect(Destroyer.squaresFrom([3, 4])).toEqual([[3, 4], [4, 4]]);
    Destroyer.changeOrientation();
    expect(Destroyer.squaresFrom([3, 4])).toEqual([[3, 4], [3, 5]]);
  });
  it("Sinks only after every square is hit", () => {
    const Destroyer = new Ship("Destroyer", 2, "hori");
    Destroyer.occupy([[0, 0], [1, 0]]);
    Destroyer.gotHit([0, 0]);
    expect(Destroyer.sunkChecking()).toBe(false);
    Destroyer.gotHit([0, 0]);
    expect(Destroyer.sunkChecking()).toBe(false);
    expect(Destroyer.gotHit([1, 0])).toBe("Sunk");
    expect(Destroyer.sunkChecking()).toBe(true);
  });
  it("A ship that was never placed is not sunk", () => {
    expect(Carrier.sunkChecking()).toBe(false);
    expect(Carrier.gotHit([0, 0])).toBeUndefined();
    expect(Carrier.sunkChecking()).toBe(false);
  });
});
