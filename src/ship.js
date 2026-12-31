export class Ship {
  constructor(id, length, orientation) {
    (this.id = id), (this.length = length);

    (this.orientation = orientation),
      (this.hits = new Array(this.length).fill(null));
    this.noZone = new Set();
  }

  lengths() {
    return this.length;
  }
  space(point) {
    this.noZone.add(JSON.stringify(point));
  }

  gotHit(point) {
    for (let i = 0; i < this.hits.length; i++) {
      if (point[0] == this.hits[i][0] && point[1] == this.hits[i][1]) {
        this.hits.splice(i, 1);
      }
    }
    if (this.sunkChecking()) {
      return "Sunk";
    }
  }

  sunkChecking() {
    if (this.hits.length == 0) {
      return true;
    } else return false;
  }
  changeOrientation() {
    if (this.orientation == "hori") {
      this.orientation = "vert";
    } else {
      this.orientation = "hori";
    }
  }
}
