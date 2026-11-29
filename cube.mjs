// Cube model for the Rubik's Cube solver entry.
//
// A cube is stored in cubie form: 8 corners (permutation cp, orientation co)
// and 12 edges (permutation ep, orientation eo). Faces are ordered U R F D L B.
// A move number is face * 3 + power (0 = clockwise quarter, 1 = half, 2 = counter).
//
// The facelet string is Kociemba's: 54 letters, faces U R F D L B, nine facelets
// each, read row by row as the face is seen from outside with U up.

export const FACES = 'URFDLB';

// Corner slots: URF UFL ULB UBR DFR DLF DBL DRB. Edge slots:
// UR UF UL UB DR DF DL DB FR FL BL BR.
const C_URF = 0, C_UFL = 1, C_ULB = 2, C_UBR = 3, C_DFR = 4, C_DLF = 5, C_DBL = 6, C_DRB = 7;
const E_UR = 0, E_UF = 1, E_UL = 2, E_UB = 3, E_DR = 4, E_DF = 5, E_DL = 6, E_DB = 7,
  E_FR = 8, E_FL = 9, E_BL = 10, E_BR = 11;

// Facelet indices of each cubie slot (U/D colour first for corners).
const facelet = (face, n) => 9 * FACES.indexOf(face) + n - 1;
const CORNER_FACELETS = [
  [facelet('U', 9), facelet('R', 1), facelet('F', 3)],
  [facelet('U', 7), facelet('F', 1), facelet('L', 3)],
  [facelet('U', 1), facelet('L', 1), facelet('B', 3)],
  [facelet('U', 3), facelet('B', 1), facelet('R', 3)],
  [facelet('D', 3), facelet('F', 9), facelet('R', 7)],
  [facelet('D', 1), facelet('L', 9), facelet('F', 7)],
  [facelet('D', 7), facelet('B', 9), facelet('L', 7)],
  [facelet('D', 9), facelet('R', 9), facelet('B', 7)],
];
const EDGE_FACELETS = [
  [facelet('U', 6), facelet('R', 2)],
  [facelet('U', 8), facelet('F', 2)],
  [facelet('U', 4), facelet('L', 2)],
  [facelet('U', 2), facelet('B', 2)],
  [facelet('D', 6), facelet('R', 8)],
  [facelet('D', 2), facelet('F', 8)],
  [facelet('D', 4), facelet('L', 8)],
  [facelet('D', 8), facelet('B', 8)],
  [facelet('F', 6), facelet('R', 4)],
  [facelet('F', 4), facelet('L', 6)],
  [facelet('B', 6), facelet('L', 4)],
  [facelet('B', 4), facelet('R', 6)],
];
const CORNER_NAMES = ['URF', 'UFL', 'ULB', 'UBR', 'DFR', 'DLF', 'DBL', 'DRB'];
const EDGE_NAMES = ['UR', 'UF', 'UL', 'UB', 'DR', 'DF', 'DL', 'DB', 'FR', 'FL', 'BL', 'BR'];

// The six clockwise quarter turns, as cubie permutations with orientation
// deltas. `cp[i]` is the slot the cubie now at slot i came from; `co[i]` is the
// orientation added to that cubie. Same for edges. These are the cube's
// geometry: the quarter turn of a face cycles its four corners and four edges.
const QUARTER = [
  // U
  { cp: [C_UBR, C_URF, C_UFL, C_ULB, C_DFR, C_DLF, C_DBL, C_DRB], co: [0, 0, 0, 0, 0, 0, 0, 0],
    ep: [E_UB, E_UR, E_UF, E_UL, E_DR, E_DF, E_DL, E_DB, E_FR, E_FL, E_BL, E_BR], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  // R
  { cp: [C_DFR, C_UFL, C_ULB, C_URF, C_DRB, C_DLF, C_DBL, C_UBR], co: [2, 0, 0, 1, 1, 0, 0, 2],
    ep: [E_FR, E_UF, E_UL, E_UB, E_BR, E_DF, E_DL, E_DB, E_DR, E_FL, E_BL, E_UR], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  // F
  { cp: [C_UFL, C_DLF, C_ULB, C_UBR, C_URF, C_DFR, C_DBL, C_DRB], co: [1, 2, 0, 0, 2, 1, 0, 0],
    ep: [E_UR, E_FL, E_UL, E_UB, E_DR, E_FR, E_DL, E_DB, E_UF, E_DF, E_BL, E_BR], eo: [0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0] },
  // D
  { cp: [C_URF, C_UFL, C_ULB, C_UBR, C_DLF, C_DBL, C_DRB, C_DFR], co: [0, 0, 0, 0, 0, 0, 0, 0],
    ep: [E_UR, E_UF, E_UL, E_UB, E_DF, E_DL, E_DB, E_DR, E_FR, E_FL, E_BL, E_BR], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  // L
  { cp: [C_URF, C_ULB, C_DBL, C_UBR, C_DFR, C_UFL, C_DLF, C_DRB], co: [0, 1, 2, 0, 0, 2, 1, 0],
    ep: [E_UR, E_UF, E_BL, E_UB, E_DR, E_DF, E_FL, E_DB, E_FR, E_UL, E_DL, E_BR], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  // B
  { cp: [C_URF, C_UFL, C_UBR, C_DRB, C_DFR, C_DLF, C_ULB, C_DBL], co: [0, 0, 1, 2, 0, 0, 2, 1],
    ep: [E_UR, E_UF, E_UL, E_BR, E_DR, E_DF, E_DL, E_BL, E_FR, E_FL, E_UB, E_DB], eo: [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1] },
];

export class Cubie {
  constructor() {
    this.cp = [0, 1, 2, 3, 4, 5, 6, 7];
    this.co = [0, 0, 0, 0, 0, 0, 0, 0];
    this.ep = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    this.eo = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  }

  clone() {
    const c = new Cubie();
    c.cp = this.cp.slice(); c.co = this.co.slice();
    c.ep = this.ep.slice(); c.eo = this.eo.slice();
    return c;
  }

  // Compose this cube with a quarter turn: this := this * turn.
  multiplyQuarter(q) {
    const cp = new Array(8), co = new Array(8);
    for (let i = 0; i < 8; i++) {
      cp[i] = this.cp[q.cp[i]];
      co[i] = (this.co[q.cp[i]] + q.co[i]) % 3;
    }
    const ep = new Array(12), eo = new Array(12);
    for (let i = 0; i < 12; i++) {
      ep[i] = this.ep[q.ep[i]];
      eo[i] = (this.eo[q.ep[i]] + q.eo[i]) % 2;
    }
    this.cp = cp; this.co = co; this.ep = ep; this.eo = eo;
    return this;
  }

  // Apply move m (face * 3 + power).
  turn(m) {
    const q = QUARTER[(m / 3) | 0];
    for (let k = 0; k <= m % 3; k++) this.multiplyQuarter(q);
    return this;
  }

  apply(moves) {
    for (const m of moves) this.turn(m);
    return this;
  }

  isSolved() {
    for (let i = 0; i < 8; i++) if (this.cp[i] !== i || this.co[i] !== 0) return false;
    for (let i = 0; i < 12; i++) if (this.ep[i] !== i || this.eo[i] !== 0) return false;
    return true;
  }

  toFacelets() {
    const out = new Array(54);
    for (let i = 0; i < 6; i++) out[9 * i + 4] = FACES[i];
    for (let i = 0; i < 8; i++) {
      const name = CORNER_NAMES[this.cp[i]];
      for (let n = 0; n < 3; n++) out[CORNER_FACELETS[i][(n + this.co[i]) % 3]] = name[n];
    }
    for (let i = 0; i < 12; i++) {
      const name = EDGE_NAMES[this.ep[i]];
      for (let n = 0; n < 2; n++) out[EDGE_FACELETS[i][(n + this.eo[i]) % 2]] = name[n];
    }
    return out.join('');
  }

  static fromFacelets(s) {
    if (typeof s !== 'string' || !/^[URFDLB]{54}$/.test(s)) return null;
    for (let i = 0; i < 6; i++) if (s[9 * i + 4] !== FACES[i]) return null;
    const c = new Cubie();
    const seenC = new Set();
    for (let i = 0; i < 8; i++) {
      let ori = 0;
      while (ori < 3 && s[CORNER_FACELETS[i][ori]] !== 'U' && s[CORNER_FACELETS[i][ori]] !== 'D') ori++;
      if (ori === 3) return null;
      const col1 = s[CORNER_FACELETS[i][(ori + 1) % 3]];
      const col2 = s[CORNER_FACELETS[i][(ori + 2) % 3]];
      const first = s[CORNER_FACELETS[i][ori]];
      const j = CORNER_NAMES.findIndex((nm) => nm[0] === first && nm[1] === col1 && nm[2] === col2);
      if (j < 0 || seenC.has(j)) return null;
      seenC.add(j);
      c.cp[i] = j;
      c.co[i] = ori;
    }
    const seenE = new Set();
    for (let i = 0; i < 12; i++) {
      const a = s[EDGE_FACELETS[i][0]];
      const b = s[EDGE_FACELETS[i][1]];
      let j = EDGE_NAMES.findIndex((nm) => nm[0] === a && nm[1] === b);
      let o = 0;
      if (j < 0) {
        j = EDGE_NAMES.findIndex((nm) => nm[0] === b && nm[1] === a);
        o = 1;
      }
      if (j < 0 || seenE.has(j)) return null;
      seenE.add(j);
      c.ep[i] = j;
      c.eo[i] = o;
    }
    if (c.toFacelets() !== s) return null;
    return c;
  }
}

export const moveName = (m) => FACES[(m / 3) | 0] + ['', '2', "'"][m % 3];

export function parseMoves(text) {
  const out = [];
  for (const tok of text.split(/\s+/)) {
    if (tok === '') continue;
    const m = /^([URFDLB])([2']?)$/.exec(tok);
    if (m === null) return null;
    out.push(FACES.indexOf(m[1]) * 3 + (m[2] === '' ? 0 : m[2] === '2' ? 1 : 2));
  }
  return out;
}

// ---------------------------------------------------------------- coordinates
// A coordinate packs one aspect of the cube into a small integer. The two-phase
// search tracks: corner twist (3^7), edge flip (2^11), the positions of the
// four middle-slice edges (C(12,4) * 4!), the permutation of six corners
// (P(8,6)), of six U/D edges (P(8,6) inside the phase-2 subgroup), and of the
// two triples of U/D edges (P(12,3) each) whose merge gives the six-edge one.

const factorial = (n) => {
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
};

const cnk = (n, k) => {
  if (n < k || k < 0) return 0;
  if (k > n / 2) k = n - k;
  let s = 1;
  for (let i = n, j = 1; i !== n - k; i--, j++) {
    s *= i;
    s /= j;
  }
  return s;
};

const rotLeft = (a, l, r) => {
  const t = a[l];
  for (let i = l; i < r; i++) a[i] = a[i + 1];
  a[r] = t;
};
const rotRight = (a, l, r) => {
  const t = a[r];
  for (let i = r; i > l; i--) a[i] = a[i - 1];
  a[l] = t;
};

// Permutation coordinate for the cubies start..end (inclusive) of the corners
// (isCorner) or the edges. Index = combinationRank * k! + lehmerRank, where
// combinationRank ranks the set of slots holding those cubies and lehmerRank
// ranks their order. `fromEnd` ranks the combination from the last slot,
// which is the convention for the four middle-slice edges.
export function permCoord(isCorner, start, end, fromEnd = false) {
  const slots = isCorner ? 8 : 12;
  const k = end - start + 1;
  const kFact = factorial(k);
  const field = isCorner ? 'cp' : 'ep';
  const our = new Array(k).fill(0);
  return {
    size: cnk(slots, k) * kFact,
    get(cube) {
      const perm = cube[field];
      for (let i = 0; i < k; i++) our[i] = -1;
      let a = 0, x = 0;
      if (fromEnd) {
        for (let j = slots - 1; j >= 0; j--) {
          if (perm[j] >= start && perm[j] <= end) {
            a += cnk(slots - 1 - j, x + 1);
            our[k - 1 - x] = perm[j];
            x++;
          }
        }
      } else {
        for (let j = 0; j < slots; j++) {
          if (perm[j] >= start && perm[j] <= end) {
            a += cnk(j, x + 1);
            our[x] = perm[j];
            x++;
          }
        }
      }
      let b = 0;
      for (let j = k - 1; j >= 0; j--) {
        let r = 0;
        while (our[j] !== start + j) {
          rotLeft(our, 0, j);
          r++;
        }
        b = (j + 1) * b + r;
      }
      return a * kFact + b;
    },
    set(cube, index) {
      const perm = cube[field];
      for (let i = 0; i < k; i++) our[i] = i + start;
      let b = index % kFact;
      let a = (index / kFact) | 0;
      for (let j = 1; j < k; j++) {
        let r = b % (j + 1);
        b = (b / (j + 1)) | 0;
        while (r > 0) {
          rotRight(our, 0, j);
          r--;
        }
      }
      for (let i = 0; i < slots; i++) perm[i] = -1;
      let x = k - 1;
      if (fromEnd) {
        for (let j = 0; j < slots; j++) {
          const c = cnk(slots - 1 - j, x + 1);
          if (a - c >= 0) {
            perm[j] = our[k - 1 - x];
            a -= c;
            x--;
          }
        }
      } else {
        for (let j = slots - 1; j >= 0; j--) {
          const c = cnk(j, x + 1);
          if (a - c >= 0) {
            perm[j] = our[x];
            a -= c;
            x--;
          }
        }
      }
      return cube;
    },
  };
}

// Corner twist: base-3 number of co[0..6] (co[7] follows from the sum).
export const twistCoord = {
  size: 2187,
  get(cube) {
    let v = 0;
    for (let i = 0; i <= 6; i++) v = 3 * v + cube.co[i];
    return v;
  },
  set(cube, v) {
    let parity = 0;
    for (let i = 6; i >= 0; i--) {
      const o = v % 3;
      v = (v / 3) | 0;
      cube.co[i] = o;
      parity += o;
    }
    cube.co[7] = (3 - (parity % 3)) % 3;
    return cube;
  },
};

// Edge flip: base-2 number of eo[0..10] (eo[11] follows from the parity).
export const flipCoord = {
  size: 2048,
  get(cube) {
    let v = 0;
    for (let i = 0; i <= 10; i++) v = 2 * v + cube.eo[i];
    return v;
  },
  set(cube, v) {
    let parity = 0;
    for (let i = 10; i >= 0; i--) {
      const o = v % 2;
      v = (v / 2) | 0;
      cube.eo[i] = o;
      parity += o;
    }
    cube.eo[11] = (2 - (parity % 2)) % 2;
    return cube;
  },
};

export const COORDS = {
  twist: twistCoord,
  flip: flipCoord,
  sliceEdges: permCoord(false, 8, 11, true), // FR FL BL BR: 11880
  corners6: permCoord(true, 0, 5), // URF..DLF: 20160
  edges6: permCoord(false, 0, 5), // UR..DF: 20160 inside phase 2
  edges3a: permCoord(false, 0, 2), // UR UF UL: 1320
  edges3b: permCoord(false, 3, 5), // UB DR DF: 1320
};

export function cornerParity(cube) {
  let s = 0;
  for (let i = 7; i >= 1; i--) for (let j = i - 1; j >= 0; j--) if (cube.cp[j] > cube.cp[i]) s++;
  return s % 2;
}
