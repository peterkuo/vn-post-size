'use strict';

// Annual review is a maintenance checkpoint, not a statutory sunset.
const LAW_META = Object.freeze({
  region: 'VN',
  taxYear: 2026,
  effectiveFrom: null, // VNPost publishes specifications without a commencement date.
  reviewDue: '2026-12-31',
  authority: "VNPost · Bưu kiện",
  officialUrl: 'https://vnpost.vn/vi/dich-vu/chuyen-phat-trong-nuoc-dn/buu-kien'
});

function needsLawReview(now = new Date()) {
  // Both jurisdictions use UTC+7, including at the year boundary.
  return new Date(now.getTime() + 7 * 3600000).toISOString().slice(0, 10) > LAW_META.reviewDue;
}

// Vietnam domestic parcel volumetric weight & oversized limit model (2025-2026 rules).
// Sources: VNPost (Vietnam Post), Viettel Post, GHTK (Giao Hang Tiet Kiem) published guidelines.

const CARRIERS = Object.freeze({
  vnpost: Object.freeze({
    id: 'vnpost',
    defaultDivisor: 6000,
    stdMaxSideCm: 150,
    stdMaxGirthLengthCm: 300,
    bulkySum3Cm: 100,
    stdMaxWeightKg: 30,
    hardMaxSideCm: 150,
    hardMaxGirthLengthCm: 300,
    hardMaxWeightKg: 30
  }),
  vtp: Object.freeze({
    id: 'vtp',
    defaultDivisor: 6000,
    stdMaxSideCm: 150,
    stdMaxGirthLengthCm: 300,
    bulkySum3Cm: 100,
    stdMaxWeightKg: 15,
    hardMaxSideCm: 150,
    hardMaxGirthLengthCm: 300,
    hardMaxWeightKg: 30
  }),
  ghtk: Object.freeze({
    id: 'ghtk',
    defaultDivisor: 6000,
    stdMaxSideCm: 100,
    stdMaxGirthLengthCm: 300,
    bulkySum3Cm: 100,
    stdMaxWeightKg: 20,
    hardMaxSideCm: 150,
    hardMaxGirthLengthCm: 300,
    hardMaxWeightKg: 50
  })
});

const VALID_DIVISORS = new Set([6000, 5000, 4000]);

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

function roundNum(n, decimals = 2) {
  const factor = 10 ** decimals;
  return Math.round((n + Number.EPSILON) * factor) / factor;
}

function normalizeConfig(raw = {}) {
  const carrier = Object.hasOwn(CARRIERS, raw.carrier) ? raw.carrier : 'vnpost';
  const divisorNum = Number(raw.divisor);
  const divisor = VALID_DIVISORS.has(divisorNum) ? divisorNum : CARRIERS[carrier].defaultDivisor;
  const lengthCm = clamp(Number.isFinite(Number(raw.lengthCm)) ? roundNum(Number(raw.lengthCm), 1) : 35, 1, 300);
  const widthCm = clamp(Number.isFinite(Number(raw.widthCm)) ? roundNum(Number(raw.widthCm), 1) : 25, 1, 300);
  const heightCm = clamp(Number.isFinite(Number(raw.heightCm)) ? roundNum(Number(raw.heightCm), 1) : 20, 1, 300);
  const actualKg = clamp(Number.isFinite(Number(raw.actualKg)) ? roundNum(Number(raw.actualKg), 2) : 1.5, 0.1, 150);

  return {
    schemaVersion: 1,
    carrier,
    divisor,
    lengthCm,
    widthCm,
    heightCm,
    actualKg
  };
}

function evaluateParcel(raw = {}) {
  const config = normalizeConfig(raw);
  const spec = CARRIERS[config.carrier];
  const { lengthCm, widthCm, heightCm, actualKg, divisor } = config;

  const sorted = [lengthCm, widthCm, heightCm].sort((a, b) => b - a);
  const longestCm = sorted[0];
  const midCm = sorted[1];
  const shortestCm = sorted[2];

  const volumeCm3 = roundNum(lengthCm * widthCm * heightCm, 1);
  const sum3Cm = roundNum(lengthCm + widthCm + heightCm, 1);
  const girthPlusLengthCm = roundNum(longestCm + 2 * (midCm + shortestCm), 1);

  const volumetricKg = roundNum(volumeCm3 / divisor, 2);
  const chargeableKg = roundNum(Math.max(actualKg, volumetricKg), 2);
  const diffKg = roundNum(volumetricKg - actualKg, 2);

  let billedBy = 'equal';
  if (volumetricKg > actualKg) billedBy = 'volumetric';
  else if (actualKg > volumetricKg) billedBy = 'actual';

  // Safe max height (along the 3rd user dimension) that keeps volumetricKg <= actualKg
  const baseArea = lengthCm * widthCm;
  const maxSafeHeightCm = baseArea > 0 ? Math.floor((actualKg * divisor) / baseArea) : 0;

  // Oversized & Bulky limit classification per carrier
  const flags = [];
  if (longestCm > spec.hardMaxSideCm) flags.push('sideHard');
  if (girthPlusLengthCm > spec.hardMaxGirthLengthCm) flags.push('girthHard');
  if (actualKg > spec.hardMaxWeightKg) flags.push('weightHard');

  if (config.carrier === 'vnpost') {
    if (chargeableKg > spec.stdMaxWeightKg && actualKg <= spec.hardMaxWeightKg) flags.push('weightVolOver');
    if (sum3Cm >= spec.bulkySum3Cm) flags.push('bulkySum3');
  } else if (config.carrier === 'vtp') {
    if (sum3Cm >= spec.bulkySum3Cm) flags.push('bulkySum3');
    if (actualKg > spec.stdMaxWeightKg && actualKg <= spec.hardMaxWeightKg) flags.push('vtpHeavy');
    if (volumetricKg > spec.hardMaxWeightKg && actualKg <= spec.hardMaxWeightKg) flags.push('weightVolOver');
  } else if (config.carrier === 'ghtk') {
    if (longestCm > spec.stdMaxSideCm && longestCm <= spec.hardMaxSideCm) flags.push('ghtkSideBbs');
    if (chargeableKg > spec.stdMaxWeightKg && actualKg <= spec.hardMaxWeightKg) flags.push('ghtkWeightBbs');
  }

  let status = 'ok';
  const hasHard = flags.some(f => f === 'sideHard' || f === 'girthHard' || f === 'weightHard');
  const hasBulky = flags.some(f =>
    f === 'weightVolOver' || f === 'bulkySum3' || f === 'vtpHeavy' || f === 'ghtkSideBbs' || f === 'ghtkWeightBbs'
  );

  if (hasHard) status = 'oversized';
  else if (hasBulky) status = 'bulky';
  else if (billedBy === 'volumetric') status = 'volume';

  return {
    config,
    spec,
    sortedCm: sorted,
    longestCm,
    girthPlusLengthCm,
    sum3Cm,
    volumeCm3,
    volumetricKg,
    chargeableKg,
    diffKg,
    billedBy,
    maxSafeHeightCm,
    flags,
    status
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META, needsLawReview,
    CARRIERS,
    VALID_DIVISORS,
    normalizeConfig,
    evaluateParcel
  };
}
