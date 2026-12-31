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
});
