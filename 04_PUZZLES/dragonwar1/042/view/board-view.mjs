/**
 * MINDLAB VI — SACRED OMEGA III — THE AQUATIC FORGE (042 / pz_pipe)
 * R02 Certified CLEAN MODE Layered DOM Board View
 *
 * Corrections applied:
 *  - C08: Unobscured source fountain hub (48% centered) so all source tile ports remain clearly visible
 *  - C09: Directional channel-following living water derived from BFS inDir/outDirs + varied bubbles + victory wave
 *  - C10: visibilitychange pause/resume, zero hot-path innerHTML, AbortController lifecycle cleanup, reduced-motion
 */

import { MASK_INFO, PORT_N, PORT_E, PORT_S, PORT_W } from '../engine/core.mjs';

const LEAK_DIRS = [
  { bit: PORT_N, cls: 'leak-n' },
  { bit: PORT_E, cls: 'leak-e' },
  { bit: PORT_S, cls: 'leak-s' },
  { bit: PORT_W, cls: 'leak-w' },
];

const DIR_VEC = {
  [PORT_N]: [0, -1],
  [PORT_E]: [1, 0],
  [PORT_S]: [0, 1],
  [PORT_W]: [-1, 0],
};

/**
 * Compute world-space water flow vector (dx, dy) from BFS inflow -> outflow,
 * then rotate into the tile's local CSS frame so background-position scrolls ALONG the pipe channel.
 */
function computeLocalFlowVector(inDir, outDirs, totalQuarterTurns) {
  let wx = 0;
  let wy = 0;

  // Water enters from `inDir` edge toward center -> velocity is -DIR_VEC[inDir]
  if (inDir && DIR_VEC[inDir]) {
    wx -= DIR_VEC[inDir][0];
    wy -= DIR_VEC[inDir][1];
  }
  // Water exits toward each `outDirs` edge -> velocity is +DIR_VEC[bit]
  for (const bit of [PORT_N, PORT_E, PORT_S, PORT_W]) {
    if (outDirs & bit) {
      wx += DIR_VEC[bit][0];
      wy += DIR_VEC[bit][1];
    }
  }

  // Fallback for balanced cross/source hub: steady gentle diagonal outward drift
  if (wx === 0 && wy === 0) {
    wx = 1;
    wy = 1;
  }

  // Transform world vector into local rotated rotor coordinate space (inverse of CW angle)
  const r = ((totalQuarterTurns % 4) + 4) % 4;
  let lx = wx;
  let ly = wy;
  if (r === 1) {
    lx = wy;
    ly = -wx;
  } else if (r === 2) {
    lx = -wx;
    ly = -wy;
  } else if (r === 3) {
    lx = -wy;
    ly = wx;
  }

  // Normalize to clean CSS background-position step (-100%..+100%)
  const mag = Math.hypot(lx, ly) || 1;
  return {
    fx: Math.round((lx / mag) * 100),
    fy: Math.round((ly / mag) * 100),
  };
}

export function createAquaticBoardView({
  container,
  assetBase = '../assets/copper-r01',
  onTileTap = null,
  strictPointerBounds = false,
  withGlass = true,
}) {
  if (!container) throw new Error('createAquaticBoardView requires a DOM container');
  const doc = container.ownerDocument || (typeof document !== 'undefined' ? document : null);

  const controller = new AbortController();
  const { signal } = controller;

  let currentStageId = null;
  let tileRefs = [];
  let hintTileIndex = -1;
  let hintTimer = null;
  let domBuildsCount = 0;
  let interactionPatchesCount = 0;

  // Mobile browsers may retarget taps in the frame to the nearest button.
  // The raw pointer coordinates still reflect the real contact, unlike
  // the adjusted click. Keep the painted leaks decorative and the board
  // hit regions equal to the actual button boxes.
  let contact = null;
  const inside = (btn, { clientX: x, clientY: y }) => {
    const box = btn.getBoundingClientRect();
    return x >= box.left && x < box.right && y >= box.top && y < box.bottom;
  };
  const buttonFrom = ev => ev.target.closest('button.af-cell');
  if (strictPointerBounds) {
  container.addEventListener('pointerdown', ev => {
    if (!ev.isPrimary || ev.button !== 0) return;
    const btn = buttonFrom(ev);
    contact = btn && container.contains(btn)
      ? { btn, id: ev.pointerId, accepted: inside(btn, ev) }
      : null;
  }, { signal, capture: true });
  container.addEventListener('pointerup', ev => {
    if (contact?.id === ev.pointerId) contact.accepted &&= inside(contact.btn, ev);
  }, { signal, capture: true });
  container.addEventListener('pointercancel', ev => {
    if (contact?.id === ev.pointerId) contact.accepted = false;
  }, { signal, capture: true });

  }

  // Delegated keyboard and tap handler
  container.addEventListener(
    'click',
    (ev) => {
      const btn = buttonFrom(ev);
      const start = contact;
      contact = null;
      if (!btn || !container.contains(btn)) return;
      if (strictPointerBounds && ev.detail && start && (start.btn !== btn || !start.accepted)) return;
      const idx = Number(btn.dataset.index);
      if (Number.isInteger(idx) && typeof onTileTap === 'function') {
        onTileTap(idx);
      }
    },
    { signal }
  );

  // Correction 10: Pause water/leak CSS animations immediately when app/tab is hidden
  if (typeof document !== 'undefined') {
    document.addEventListener(
      'visibilitychange',
      () => {
        container.classList.toggle('is-paused', Boolean(document.hidden));
      },
      { signal }
    );
  }

  function clearHintHighlight() {
    if (hintTimer) {
      clearTimeout(hintTimer);
      hintTimer = null;
    }
    if (hintTileIndex >= 0 && tileRefs[hintTileIndex]) {
      tileRefs[hintTileIndex].cell.classList.remove('is-hinted');
    }
    hintTileIndex = -1;
  }

  function buildBoard(stage, snap) {
    clearHintHighlight();
    currentStageId = stage.layoutId ?? stage.id;
    domBuildsCount += 1;

    container.replaceChildren();
    container.style.setProperty('--grid-cols', String(stage.w));
    container.style.setProperty('--grid-rows', String(stage.h));
    container.dataset.stageId = stage.id;
    container.classList.remove('is-victory');

    const frag = doc.createDocumentFragment();
    tileRefs = new Array(stage.w * stage.h);

    for (let i = 0; i < stage.initial.length; i++) {
      const initMask = stage.initial[i];
      const info = MASK_INFO[initMask];
      const piece = info.piece;

      const cell = doc.createElement('button');
      cell.type = 'button';
      cell.className = 'af-cell';
      cell.dataset.index = String(i);
      cell.dataset.piece = piece;
      if (i === stage.src) cell.classList.add('is-source');

      const rotor = doc.createElement('span');
      rotor.className = 'af-rotor';

      // Layer 1: Dry recessed channel bed
      const imgChannel = doc.createElement('img');
      imgChannel.className = 'af-layer af-layer-channel';
      imgChannel.src = `${assetBase}/layers/${piece}_channel.webp`;
      imgChannel.alt = '';
      imgChannel.draggable = false;
      imgChannel.decoding = 'async';

      // Layer 2: Directional living watercolor water clipped strictly to glass channel mask
      const waterClip = doc.createElement('span');
      waterClip.className = 'af-layer af-layer-water';
      const maskUrl = `url("${assetBase}/layers/${piece}_channel_mask.webp")`;
      waterClip.style.webkitMaskImage = maskUrl;
      waterClip.style.maskImage = maskUrl;
      waterClip.style.setProperty('--water-tex', `url("${assetBase}/fx/water_flow_tile.webp")`);
      // Slight deterministic bubble/speed variation per tile for organic liveliness
      const dur = 4.2 + ((i * 7) % 5) * 0.45;
      waterClip.style.setProperty('--flow-dur', `${dur.toFixed(2)}s`);

      // Layer 3: Polished aged copper & bronze pipe body shell
      const imgBody = doc.createElement('img');
      imgBody.className = 'af-layer af-layer-body';
      imgBody.src = `${assetBase}/layers/${piece}_body.webp`;
      imgBody.alt = '';
      imgBody.draggable = false;
      imgBody.decoding = 'async';

      // Layer 4: Specular glass reflection sheen
      const imgGlass = withGlass ? doc.createElement('img') : null;
      if (imgGlass) {
        imgGlass.className = 'af-layer af-layer-glass';
        imgGlass.src = `${assetBase}/layers/${piece}_glass.webp`;
        imgGlass.alt = '';
        imgGlass.draggable = false;
        imgGlass.decoding = 'async';
      }

      // R05 copper workshop art has no glass layer: body, light and ink are painted into the body.
      if (withGlass) rotor.append(imgChannel, waterClip, imgBody, imgGlass);
      else rotor.append(imgChannel, waterClip, imgBody);
      cell.appendChild(rotor);

      // Correction 08: Compact 48% centered Source Fountain hub preserving full port visibility
      if (i === stage.src) {
        const imgSrc = doc.createElement('img');
        imgSrc.className = 'af-source-hub';
        imgSrc.src = `${assetBase}/fx/source_fountain.webp`;
        imgSrc.alt = 'منبع الماء';
        imgSrc.draggable = false;
        cell.appendChild(imgSrc);
      }

      // Natural watercolor leak sprays on powered open ports only
      const leakNodes = {};
      for (const ld of LEAK_DIRS) {
        const lk = doc.createElement('img');
        lk.className = `af-leak ${ld.cls}`;
        lk.src = `${assetBase}/fx/fx_water_leak.webp`;
        lk.alt = '';
        lk.draggable = false;
        cell.appendChild(lk);
        leakNodes[ld.bit] = lk;
      }

      frag.appendChild(cell);
      tileRefs[i] = {
        cell,
        rotor,
        waterClip,
        leakNodes,
        baseRot: info.baseRot,
        lastAngle: null,
        lastPowered: -1,
        lastLeaks: -1,
        lastFlowKey: '',
      };
    }

    container.appendChild(frag);
    if (snap) {
      update(snap, { fullRefresh: true });
    }
  }

  function patchTile(i, snap, acceptedTurn = false) {
    const ref = tileRefs[i];
    if (!ref) return;

    const totalTurns = ref.baseRot + snap.turns[i];
    const angle = totalTurns * 90;
    if (ref.lastAngle !== angle) {
      // G5 supplies press styling; its generic transition would otherwise make
      // the native 90-degree rotor jump. Restore only the artwork's authored
      // easing on a real rotation. Restore/reset/hidden/reduced remain instant.
      const doc = ref.rotor.ownerDocument;
      const smooth = acceptedTurn && ref.lastAngle !== null && !doc.hidden
        && doc.documentElement.dataset.motion !== 'reduce'
        && !doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches;
      ref.rotor.style.transition = smooth ? 'transform 190ms cubic-bezier(.22,1,.36,1)' : 'none';
      ref.rotor.style.transform = `rotate(${angle}deg)`;
      ref.lastAngle = angle;
    }

    const isPow = snap.flow.powered[i] ? 1 : 0;
    const dist = snap.flow.dist[i];
    if (ref.lastPowered !== isPow) {
      ref.cell.classList.toggle('is-powered', isPow === 1);
      const delayMs = isPow ? Math.min(Math.max(dist, 0) * 42, 340) : 0;
      ref.waterClip.style.transitionDelay = `${delayMs}ms`;
      ref.cell.style.setProperty('--win-delay', `${Math.max(dist, 0) * 55}ms`);
      ref.lastPowered = isPow;
    }

    // Correction 09: Directional channel-following flow vector derived from BFS inDir/outDirs
    if (isPow) {
      const inD = snap.flow.inDir[i] | 0;
      const outD = snap.flow.outDirs[i] | 0;
      const fKey = `${inD}:${outD}:${totalTurns % 4}`;
      if (ref.lastFlowKey !== fKey) {
        const { fx, fy } = computeLocalFlowVector(inD, outD, totalTurns);
        ref.waterClip.style.setProperty('--flow-x', `${fx}%`);
        ref.waterClip.style.setProperty('--flow-y', `${fy}%`);
        ref.lastFlowKey = fKey;
      }
    }

    const lkMask = snap.flow.leaks[i] | 0;
    if (ref.lastLeaks !== lkMask) {
      for (const ld of LEAK_DIRS) {
        ref.leakNodes[ld.bit].classList.toggle('is-leaking', (lkMask & ld.bit) !== 0);
      }
      ref.lastLeaks = lkMask;
    }

    const r = (i / snap.w) | 0;
    const c = i % snap.w;
    ref.cell.setAttribute(
      'aria-label',
      `قطعة صف ${r + 1} عمود ${c + 1} — ${isPow ? 'متصلة بالماء' : 'جافة'}`
    );
  }

  function update(snap, meta = {}) {
    if ((snap.stageMeta.layoutId ?? snap.stageId) !== currentStageId) {
      buildBoard(snap.stageMeta, snap);
      return;
    }

    if (meta.type === 'hint' && meta.hint) {
      clearHintHighlight();
      if (meta.hint.tileIndex >= 0 && tileRefs[meta.hint.tileIndex]) {
        hintTileIndex = meta.hint.tileIndex;
        tileRefs[hintTileIndex].cell.classList.add('is-hinted');
        hintTimer = setTimeout(() => clearHintHighlight(), 4200);
      }
      return;
    }

    if (meta.dirtyTiles && meta.dirtyTiles.size > 0 && !meta.fullRefresh) {
      clearHintHighlight();
      for (const idx of meta.dirtyTiles) {
        patchTile(idx, snap, meta.type === 'rotate');
        interactionPatchesCount += 1;
      }
    } else {
      for (let i = 0; i < tileRefs.length; i++) {
        patchTile(i, snap);
      }
    }

    container.classList.toggle('is-victory', Boolean(snap.isSolved));
  }

  function getMetrics() {
    return {
      domBuildsCount,
      interactionPatchesCount,
      cachedTileCount: tileRefs.length,
    };
  }

  function dispose() {
    clearHintHighlight();
    controller.abort();
    tileRefs = [];
    container.replaceChildren();
  }

  return {
    buildBoard,
    update,
    getMetrics,
    dispose,
  };
}
