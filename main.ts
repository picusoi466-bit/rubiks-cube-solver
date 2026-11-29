// Rubik's Cube solver entry: Kociemba's two-phase algorithm, written from
// scratch (see cube.mjs and solver.mjs). Reads every cube in
// MAKEFUN_INPUT_DIR (default /input) and writes a solution for each into
// MAKEFUN_OUTPUT_DIR (default /output). The search is budgeted by node count,
// never by wall clock, so repeated runs produce byte-identical output.
// Local run on the practice set:
//   mkdir -p out && MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cubie, moveName } from './cube.mjs';
import { solve } from './solver.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const NODES_PER_CUBE = 20_000_000;
const RETRY_NODES_PER_CUBE = 50_000_000;
const MAX_LENGTH = 22;

for (const id of readdirSync(I).sort()) {
  const facelets = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  const cube = Cubie.fromFacelets(facelets);
  let { moves } = solve(cube, { maxLength: MAX_LENGTH, nodes: NODES_PER_CUBE });
  // Insurance: if the first budget found nothing (never seen in testing),
  // retry once with a larger node budget rather than leaving the cube unsolved.
  if (!moves) {
    ({ moves } = solve(cube, { maxLength: MAX_LENGTH, nodes: RETRY_NODES_PER_CUBE }));
  }
  const text = moves ? moves.map(moveName).join(' ') : '';
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), text + '\n');
}
