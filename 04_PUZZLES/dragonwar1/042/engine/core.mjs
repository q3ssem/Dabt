/**
 * MINDLAB VI — SACRED OMEGA III — THE AQUATIC FORGE (042 / pz_pipe)
 * R02 Certified Pure Pipe Engine & Directional Flow Evaluation (CORE VI)
 *
 * Corrections applied:
 *  - C04: Symmetric no-op detection (rotating CROSS / mask 15 does not mutate state, moves, or flow)
 *  - C09: BFS directional propagation (inDir & outDirs per tile) for channel-following living water
 */

export const PORT_N = 1;
export const PORT_E = 2;
export const PORT_S = 4;
export const PORT_W = 8;

export const DIRS = [
  { bit: PORT_N, opp: PORT_S, dr: -1, dc: 0, name: 'N' },
  { bit: PORT_E, opp: PORT_W, dr: 0, dc: 1, name: 'E' },
  { bit: PORT_S, opp: PORT_N, dr: 1, dc: 0, name: 'S' },
  { bit: PORT_W, opp: PORT_E, dr: 0, dc: -1, name: 'W' },
];

/** Strict integer check (rejects floats, NaN, Infinity, strings, booleans). */
export function isStrictInt(v) {
  return typeof v === 'number' && Number.isInteger(v) && Number.isFinite(v);
}

/** Rotate a 4-bit port mask clockwise by `steps` quarter-turns. */
export function rotateMaskCW(mask, steps = 1) {
  let m = mask & 15;
  const s = ((steps % 4) + 4) % 4;
  for (let i = 0; i < s; i++) {
    m = ((m & 1) << 1) | ((m & 2) << 1) | ((m & 4) << 1) | ((m & 8) >> 3);
  }
  return m;
}

const CANONICAL_BASES = [
  { base: 1, piece: 'pipe_1_end', symmetry: 4 },
  { base: 3, piece: 'pipe_3_elbow', symmetry: 4 },
  { base: 5, piece: 'pipe_5_straight', symmetry: 2 },
  { base: 7, piece: 'pipe_7_tee', symmetry: 4 },
  { base: 15, piece: 'pipe_15_cross', symmetry: 1 },
];

export const MASK_INFO = Object.freeze(
  (() => {
    const map = {};
    for (const { base, piece, symmetry } of CANONICAL_BASES) {
      for (let r = 0; r < 4; r++) {
        const m = rotateMaskCW(base, r);
        if (!map[m]) {
          map[m] = Object.freeze({ mask: m, base, piece, baseRot: r, symmetry });
        }
      }
    }
    return map;
  })()
);

/**
 * Evaluate water flow from stage.src via BFS.
 * Computes:
 *  - powered[i]: 1 if connected to source, else 0
 *  - dist[i]: BFS hop distance from source (-1 if dry)
 *  - inDir[i]: cardinal port bit from which water enters tile i (0 for src or dry)
 *  - outDirs[i]: bitmask of cardinal ports through which water flows outward to children/peers
 *  - leaks[i]: bitmask of open leaking ports on powered tiles
 *  - isSolved: true iff connectedCount === n && totalOpenPorts === 0
 */
export function evaluateFlow(stage, masks) {
  const { w, h, src } = stage;
  const n = w * h;
  const powered = new Uint8Array(n);
  const dist = new Int16Array(n).fill(-1);
  const inDir = new Uint8Array(n);
  const outDirs = new Uint8Array(n);
  const leaks = new Uint8Array(n);

  const queue = new Int32Array(n);
  let head = 0;
  let tail = 0;

  if (src >= 0 && src < n && masks[src] > 0) {
    powered[src] = 1;
    dist[src] = 0;
    queue[tail++] = src;
  }

  let connectedCount = 0;
  let maxDist = 0;

  while (head < tail) {
    const idx = queue[head++];
    connectedCount++;
    const r = (idx / w) | 0;
    const c = idx % w;
    const m = masks[idx];
    const d = dist[idx];
    if (d > maxDist) maxDist = d;

    for (let k = 0; k < 4; k++) {
      const dir = DIRS[k];
      if ((m & dir.bit) === 0) continue;
      const nr = r + dir.dr;
      const nc = c + dir.dc;
      if (nr < 0 || nr >= h || nc < 0 || nc >= w) {
        leaks[idx] |= dir.bit;
        continue;
      }
      const nidx = nr * w + nc;
      if ((masks[nidx] & dir.opp) === 0) {
        leaks[idx] |= dir.bit;
        continue;
      }
      if (!powered[nidx]) {
        powered[nidx] = 1;
        dist[nidx] = d + 1;
        inDir[nidx] = dir.opp; // Water enters neighbor from opposite side
        outDirs[idx] |= dir.bit;
        queue[tail++] = nidx;
      } else if (dist[nidx] >= d) {
        // Stable outward visual propagation on cycles (never reverses upstream)
        outDirs[idx] |= dir.bit;
      }
    }
  }

  let totalOpenPorts = 0;
  let poweredLeakPorts = 0;
  for (let idx = 0; idx < n; idx++) {
    const r = (idx / w) | 0;
    const c = idx % w;
    const m = masks[idx];
    for (let k = 0; k < 4; k++) {
      const dir = DIRS[k];
      if ((m & dir.bit) === 0) continue;
      const nr = r + dir.dr;
      const nc = c + dir.dc;
      if (nr < 0 || nr >= h || nc < 0 || nc >= w || (masks[nr * w + nc] & dir.opp) === 0) {
        totalOpenPorts++;
        if (powered[idx]) poweredLeakPorts++;
      }
    }
  }

  const isSolved = connectedCount === n && totalOpenPorts === 0;

  return {
    powered,
    dist,
    inDir,
    outDirs,
    leaks,
    connectedCount,
    totalCount: n,
    maxDist,
    totalOpenPorts,
    poweredLeakPorts,
    isSolved,
  };
}

/** Non-spoiler deductive hint generator based strictly on current board geometry. */
export function computeDeductiveHint(stage, masks, flow) {
  if (flow.isSolved) {
    return {
      kind: 'solved',
      tileIndex: -1,
      messageAr: 'اكتملت شبكة المياه الحية وتدفق النبع إلى جميع القنوات دون أي تسريب.',
    };
  }
  const { w, h } = stage;
  const n = w * h;

  for (let idx = 0; idx < n; idx++) {
    const r = (idx / w) | 0;
    const c = idx % w;
    const m = masks[idx];
    if (
      (r === 0 && (m & PORT_N)) ||
      (r === h - 1 && (m & PORT_S)) ||
      (c === 0 && (m & PORT_W)) ||
      (c === w - 1 && (m & PORT_E))
    ) {
      return {
        kind: 'border_violation',
        tileIndex: idx,
        messageAr: 'هذه القطعة عند الحافة لها منفذ مفتوح نحو الخارج؛ لا يمكن أن يتجه منفذ خارج حدود الشبكة.',
      };
    }
  }

  for (let idx = 0; idx < n; idx++) {
    if (flow.powered[idx] && flow.leaks[idx] > 0) {
      return {
        kind: 'active_leak',
        tileIndex: idx,
        messageAr: 'يوجد تسريب مائي من هذه الوصلة المتصلة بالنبع؛ راجع اتجاهها أو اتجاه القطعة المجاورة لإغلاق التسريب.',
      };
    }
  }

  for (let idx = 0; idx < n; idx++) {
    if (flow.powered[idx]) continue;
    const r = (idx / w) | 0;
    const c = idx % w;
    for (const dir of DIRS) {
      const nr = r + dir.dr;
      const nc = c + dir.dc;
      if (nr >= 0 && nr < h && nc >= 0 && nc < w && flow.powered[nr * w + nc]) {
        return {
          kind: 'disconnected_frontier',
          tileIndex: idx,
          messageAr: 'هذه القطعة جافة ومجاورة لمسار مائي نشط؛ تحقق كيف يمكن ربطها بشبكة النبع دون ترك منافذ مفتوحة.',
        };
      }
    }
  }

  return {
    kind: 'general',
    tileIndex: stage.src,
    messageAr: 'ابدأ من الزوايا والحواف (حيث لا يمكن للمنافذ أن تشير للخارج) ثم تتبّع التدفق انطلاقًا من النبع.',
  };
}

/** Create a pure engine instance for a given stage definition (preserves createEngine(L) contract). */
export function createEngine(stage) {
  if (!stage || !Array.isArray(stage.initial) || stage.initial.length !== stage.w * stage.h) {
    throw new Error(`Invalid stage definition for pz_pipe: ${stage?.id}`);
  }
  const n = stage.w * stage.h;
  const masks = new Uint8Array(stage.initial);
  const turns = new Int32Array(n);
  let moves = 0;
  let hintsUsed = 0;
  let flow = evaluateFlow(stage, masks);

  function rotateTile(idx) {
    if (!isStrictInt(idx) || idx < 0 || idx >= n) {
      return { changed: false, invalidIndex: true, flow };
    }
    if (flow.isSolved) {
      return { changed: false, alreadySolved: true, flow };
    }

    // Correction 04: Symmetric no-op check (e.g. CROSS / Mask 15)
    const curMask = masks[idx];
    const nextMask = rotateMaskCW(curMask, 1);
    if (nextMask === curMask) {
      return { changed: false, symmetricNoOp: true, idx, flow };
    }

    const prevPowered = new Uint8Array(flow.powered);
    const prevLeaks = new Uint8Array(flow.leaks);
    const prevInDir = new Uint8Array(flow.inDir);
    const prevOutDirs = new Uint8Array(flow.outDirs);

    masks[idx] = nextMask;
    turns[idx] += 1;
    moves += 1;
    flow = evaluateFlow(stage, masks);

    const dirtyTiles = new Set([idx]);
    for (let i = 0; i < n; i++) {
      if (
        flow.powered[i] !== prevPowered[i] ||
        flow.leaks[i] !== prevLeaks[i] ||
        flow.inDir[i] !== prevInDir[i] ||
        flow.outDirs[i] !== prevOutDirs[i]
      ) {
        dirtyTiles.add(i);
      }
    }
    return { changed: true, idx, dirtyTiles, flow };
  }

  function reset() {
    for (let i = 0; i < n; i++) {
      masks[i] = stage.initial[i];
      turns[i] = 0;
    }
    moves = 0;
    flow = evaluateFlow(stage, masks);
    return flow;
  }

  function setMasks(newMasks, newMoves = 0, newHintsUsed = 0) {
    if (!Array.isArray(newMasks) && !(newMasks instanceof Uint8Array)) return false;
    if (newMasks.length !== n) return false;
    for (let i = 0; i < n; i++) {
      const m = newMasks[i];
      if (!isStrictInt(m) || m < 1 || m > 15) return false;
      const initInfo = MASK_INFO[stage.initial[i]];
      const candInfo = MASK_INFO[m];
      if (!initInfo || !candInfo || initInfo.base !== candInfo.base) {
        return false;
      }
    }
    for (let i = 0; i < n; i++) {
      masks[i] = newMasks[i];
      let r = 0;
      while (r < 4 && rotateMaskCW(stage.initial[i], r) !== masks[i]) r++;
      turns[i] = r;
    }
    moves = isStrictInt(newMoves) && newMoves >= 0 ? newMoves : 0;
    hintsUsed = isStrictInt(newHintsUsed) && newHintsUsed >= 0 ? newHintsUsed : 0;
    flow = evaluateFlow(stage, masks);
    return true;
  }

  function useHint() {
    hintsUsed += 1;
    return computeDeductiveHint(stage, masks, flow);
  }

  function snapshot() {
    return {
      stageId: stage.id,
      w: stage.w,
      h: stage.h,
      src: stage.src,
      masks: Array.from(masks),
      turns: Array.from(turns),
      moves,
      hintsUsed,
      connectedCount: flow.connectedCount,
      totalCount: flow.totalCount,
      poweredLeakPorts: flow.poweredLeakPorts,
      totalOpenPorts: flow.totalOpenPorts,
      isSolved: flow.isSolved,
      flow,
    };
  }

  return {
    stage,
    rotateTile,
    reset,
    setMasks,
    snapshot,
    isSolved: () => flow.isSolved,
    getHint: useHint,
  };
}
