// The houses, the buildings, the lands and the walkers (with their number of steps) that are painted, and the place of every piece in art/pieces.webp, [x, y, width, height]. Written by check/art/fit_pipes.py.
export const HOUSES = ['07', '15', '25'], BLDGS = ['07', '16'], WALKS = {'03': 1, '06': 1}, LANDS = ['03', '06', '07'];
export const AT = {
  straight_dry: [428, 4, 204, 204],
  straight_wet: [636, 4, 204, 204],
  elbow_dry: [4, 332, 204, 204],
  elbow_wet: [212, 332, 204, 204],
  tee_dry: [420, 332, 204, 204],
  tee_wet: [628, 332, 204, 204],
  cross_dry: [4, 540, 204, 204],
  cross_wet: [212, 540, 204, 204],
  straight_m: [420, 540, 204, 204],
  elbow_m: [628, 540, 204, 204],
  tee_m: [4, 748, 204, 204],
  cross_m: [212, 748, 204, 204],
  bracket: [420, 748, 204, 204],
  inlet: [416, 956, 81, 150],
  leak: [501, 956, 96, 96],
  tank: [4, 4, 420, 324],
  tex: [4, 956, 408, 204]
};
