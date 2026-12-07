/**
 * MINDLAB VI — SACRED OMEGA III — THE ABYSSAL WORLD (005 / pz_pvalve)
 * Pure Pressure Valves Engine (R04/R05 Certified CORE VI)
 *
 * Preserves 100% of the exact R02/R04 mathematical rules across all 5 stages:
 *  - 4 tanks in a closed loop: 0 (أ), 1 (ب), 2 (ج), 3 (د)
 *  - 4 valves: 0 (أ→ب), 1 (ب→ج), 2 (ج→د), 3 (د→أ)
 *  - Rates wrap modulo (maxRate + 1) = 7 on tap (+1) or swipe/delta (-1/+1)
 *  - forecast[i] = start[i] + rates[(i + 3) % 4] - rates[i]
 *  - Supports both `relations + totalFlow` (VALVE-01, VALVE-10) and `linear-v2` constraints (VALVE-R02-01..03)
 *  - Win triggers ONLY on explicit `submit` when all constraints & capacity [0..10] hold
 */

export function isStrictInt(v) {
  return typeof v === 'number' && Number.isInteger(v) && Number.isFinite(v);
}

export const TANK_LABELS_AR = ['الخزان أ', 'الخزان ب', 'الخزان ج', 'الخزان د'];
export const VALVE_LABELS_AR = ['أ إلى ب', 'ب إلى ج', 'ج إلى د', 'د إلى أ'];

export function computeForecast(stage, rates) {
  const f = new Array(4);
  for (let i = 0; i < 4; i++) {
    const incoming = rates[(i + 3) % 4];
    const outgoing = rates[i];
    f[i] = stage.start[i] + incoming - outgoing;
  }
  return f;
}

export function evaluateStage(stage, rates) {
  const forecast = computeForecast(stage, rates);
  const totalFlow = rates[0] + rates[1] + rates[2] + rates[3];
  const capacityOk = forecast.every((v) => v >= 0 && v <= stage.tankCapacity);

  let constraintsOk = true;
  const constraintStatuses = [];

  if (stage.constraintSchema === 'linear-v2' && Array.isArray(stage.constraints)) {
    for (const c of stage.constraints) {
      const vec = c.domain === 'rate' ? rates : forecast;
      let sum = 0;
      for (let k = 0; k < 4; k++) sum += c.coefficients[k] * vec[k];
      const ok = sum === c.equals;
      constraintStatuses.push(ok);
      if (!ok) constraintsOk = false;
    }
  } else {
    if (Array.isArray(stage.relations)) {
      for (const [a, b, d] of stage.relations) {
        const ok = forecast[a] - forecast[b] === d;
        constraintStatuses.push(ok);
        if (!ok) constraintsOk = false;
      }
    }
    if (isStrictInt(stage.totalFlow)) {
      const flowOk = totalFlow === stage.totalFlow;
      constraintStatuses.push(flowOk);
      if (!flowOk) constraintsOk = false;
    }
  }

  return {
    rates: rates.slice(),
    forecast,
    totalWater: stage.start[0] + stage.start[1] + stage.start[2] + stage.start[3],
    totalFlow,
    capacityOk,
    constraintsOk,
    constraintStatuses,
    canSolveOnSubmit: capacityOk && constraintsOk,
  };
}

/** Generate Arabic clue strings dynamically from stage definition (never hardcoded!) */
export function buildClueLinesAr(stage) {
  if (Array.isArray(stage.clueText) && stage.clueText.length > 0) {
    return stage.clueText.slice();
  }
  const names = ['أ', 'ب', 'ج', 'د'];
  const lines = [];
  if (Array.isArray(stage.relations)) {
    for (const [a, b, d] of stage.relations) {
      if (d > 0) {
        lines.push(`منسوب ${names[a]} أعلى من ${names[b]} بمقدار ${d}.`);
      } else if (d < 0) {
        lines.push(`منسوب ${names[b]} أعلى من ${names[a]} بمقدار ${Math.abs(d)}.`);
      } else {
        lines.push(`منسوب ${names[a]} يساوي منسوب ${names[b]}.`);
      }
    }
  }
  if (isStrictInt(stage.totalFlow)) {
    lines.push(`إجمالي التدفق المطلوب ${stage.totalFlow}.`);
  }
  return lines;
}

/** Non-spoiler deductive hint based strictly on current rates/forecast without leaking solution. */
export function computeDeductiveHint(stage, evalState) {
  if (!evalState.capacityOk) {
    const idx = evalState.forecast.findIndex((v) => v < 0 || v > stage.tankCapacity);
    return {
      kind: 'capacity_violation',
      tankIndex: idx,
      messageAr: `منسوب ${TANK_LABELS_AR[idx]} خرج عن حدود السعة (0 إلى ${stage.tankCapacity})؛ عدّل الصمامين المتصلين به.`,
    };
  }
  if (isStrictInt(stage.totalFlow) && evalState.totalFlow !== stage.totalFlow) {
    return {
      kind: 'total_flow_mismatch',
      tankIndex: -1,
      messageAr: `إجمالي التدفق الحالي (${evalState.totalFlow}) لا يطابق المطلوب (${stage.totalFlow})؛ راجع مجموع الصمامات الأربعة.`,
    };
  }
  const failedIdx = evalState.constraintStatuses.findIndex((ok) => !ok);
  if (failedIdx >= 0) {
    return {
      kind: 'constraint_mismatch',
      constraintIndex: failedIdx,
      messageAr: `القيد رقم ${failedIdx + 1} غير متحقق بعد؛ تذكّر أن زيادة صمام تنقص الخزان السابق وتزيد الخزان التالي بنفس المقدار.`,
    };
  }
  return {
    kind: 'ready_to_submit',
    tankIndex: -1,
    messageAr: 'جميع القرائن والسعات متوازنة الآن! اضغط «اختبر الضغط» لتثبيت المنظومة.',
  };
}

/** Pure stage engine factory for pz_pvalve. */
export function createEngine(stage) {
  if (!stage || !Array.isArray(stage.start) || stage.start.length !== 4) {
    throw new Error(`Invalid stage definition for pz_pvalve: ${stage?.id}`);
  }
  const mod = stage.maxRate + 1; // 7
  let rates = [0, 0, 0, 0];
  let wheelAngles = [0, 0, 0, 0]; // cumulative degrees for smooth mechanical wheel spin
  let moves = 0;
  let hintsUsed = 0;
  let solved = false;
  let lastSubmitError = false;
  let evalState = evaluateStage(stage, rates);

  function turnValve(i, delta = 1) {
    if (solved) return { changed: false, evalState };
    if (!isStrictInt(i) || i < 0 || i >= 4) return { changed: false, evalState };
    if (!isStrictInt(delta) || delta === 0) return { changed: false, evalState };
    const step = delta > 0 ? 1 : -1;
    rates[i] = ((rates[i] + step) % mod + mod) % mod;
    wheelAngles[i] += step * 51.4285714; // 360 / 7 degrees per click!
    moves += 1;
    lastSubmitError = false;
    evalState = evaluateStage(stage, rates);
    return { changed: true, i, delta: step, evalState };
  }

  function submit() {
    if (solved) return { ok: true, alreadySolved: true, evalState };
    evalState = evaluateStage(stage, rates);
    if (evalState.canSolveOnSubmit) {
      solved = true;
      lastSubmitError = false;
      return { ok: true, newlySolved: true, evalState };
    }
    lastSubmitError = true;
    return { ok: false, newlySolved: false, evalState };
  }

  function reset() {
    rates = [0, 0, 0, 0];
    wheelAngles = [0, 0, 0, 0];
    moves = 0;
    solved = false;
    lastSubmitError = false;
    evalState = evaluateStage(stage, rates);
    return evalState;
  }

  function setState(newRates, newMoves = 0, newHintsUsed = 0, newSolved = false) {
    if (!Array.isArray(newRates) || newRates.length !== 4) return false;
    for (let k = 0; k < 4; k++) {
      if (!isStrictInt(newRates[k]) || newRates[k] < 0 || newRates[k] > stage.maxRate) return false;
    }
    rates = newRates.slice();
    wheelAngles = rates.map((r) => r * 51.4285714);
    moves = isStrictInt(newMoves) && newMoves >= 0 ? newMoves : 0;
    hintsUsed = isStrictInt(newHintsUsed) && newHintsUsed >= 0 ? newHintsUsed : 0;
    evalState = evaluateStage(stage, rates);
    // Engine-derived win truth: never allow solved=true unless canSolveOnSubmit is true
    solved = Boolean(newSolved) && evalState.canSolveOnSubmit;
    lastSubmitError = false;
    return true;
  }

  function useHint() {
    hintsUsed += 1;
    return computeDeductiveHint(stage, evalState);
  }

  function snapshot() {
    return {
      stageId: stage.id,
      rates: rates.slice(),
      wheelAngles: wheelAngles.slice(),
      forecast: evalState.forecast.slice(),
      start: stage.start.slice(),
      tankCapacity: stage.tankCapacity,
      maxRate: stage.maxRate,
      totalWater: evalState.totalWater,
      totalFlow: evalState.totalFlow,
      targetTotalFlow: isStrictInt(stage.totalFlow) ? stage.totalFlow : null,
      capacityOk: evalState.capacityOk,
      constraintsOk: evalState.constraintsOk,
      canSolveOnSubmit: evalState.canSolveOnSubmit,
      cluesAr: buildClueLinesAr(stage),
      moves,
      hintsUsed,
      isSolved: solved,
      lastSubmitError,
    };
  }

  return {
    stage,
    turnValve,
    submit,
    reset,
    setState,
    snapshot,
    isSolved: () => solved,
    getHint: useHint,
  };
}
