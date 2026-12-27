import { resolveProjectVisual, type Project } from '../data/projects';

export type VArm = 'apex' | 'left' | 'right';

export interface VLayoutOptions {
  /** Maximum horizontal half-span of the V arms in world units. */
  maxHalfWidth?: number;
  /** Maximum vertical half-height of the V in world units. */
  maxHalfHeight?: number;
  /** Minimum spacing multiplier between adjacent project footprints. */
  spacingFactor?: number;
  /** Minimum allowed scale for dense project lists (15+). */
  minScale?: number;
  /** Maximum allowed scale for sparse project lists (1–3). */
  maxScale?: number;
}

export interface VLayoutItem {
  id: string;
  arm: VArm;
  /** Normalized position along the arm [0 = near apex, 1 = top tip]. */
  armProgress: number;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
}

export interface VFrameSpec {
  halfWidth: number;
  apexY: number;
  topY: number;
  /** Opacity boost when project count is small so the V remains clearly recognizable. */
  structuralStrength: number;
}

export interface VLayoutResult {
  items: VLayoutItem[];
  byId: Record<string, VLayoutItem>;
  frame: VFrameSpec;
  densityScale: number;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(Math.max(value, min), max);
}

function safeNum(value: number, fallback = 0): number {
  return Number.isFinite(value) ? value : fallback;
}

/**
 * Deterministic procedural V layout engine.
 *
 * Distributes any number of projects (0 to 15+) symmetrically along both arms
 * of a V (and the apex when count is odd), adapting proportions, spacing, and
 * object scale to prevent overcrowding or awkward empty gaps.
 */
export function calculateVLayout(
  projects: readonly Project[],
  options: VLayoutOptions = {}
): VLayoutResult {
  const maxHalfWidth = options.maxHalfWidth ?? 1.98;
  const maxHalfHeight = options.maxHalfHeight ?? 1.88;
  const spacingFactor = options.spacingFactor ?? 1.24;
  const minScale = options.minScale ?? 0.34;
  const maxScale = options.maxScale ?? 1.05;

  // Deduplicate defensively by id while preserving order
  const uniqueProjects: Project[] = [];
  const seenIds = new Set<string>();
  for (const project of projects) {
    if (!project || !project.id || seenIds.has(project.id)) continue;
    seenIds.add(project.id);
    uniqueProjects.push(project);
  }

  const n = uniqueProjects.length;

  // Adaptive V envelope: slightly tighter for 1-3 projects, expanding up to max for 10+
  const envelopeFactor = clamp(0.76 + Math.min(n, 16) * 0.015, 0.76, 1);
  const halfWidth = maxHalfWidth * envelopeFactor;
  const halfHeight = maxHalfHeight * envelopeFactor;
  const apexY = -halfHeight * 0.92;
  const topY = halfHeight * 0.98;
  const armLength = Math.hypot(halfWidth, topY - apexY);

  // Structural V frame is more prominent for 0-3 projects, subtler when dense
  const structuralStrength = n <= 1 ? 0.9 : n <= 3 ? 0.72 : n <= 6 ? 0.48 : 0.34;
  const frame: VFrameSpec = {
    halfWidth: safeNum(halfWidth, 1.8),
    apexY: safeNum(apexY, -1.5),
    topY: safeNum(topY, 1.6),
    structuralStrength,
  };

  if (n === 0) {
    return { items: [], byId: {}, frame, densityScale: 1 };
  }

  // Average footprint across projects for density-aware scaling
  const footprints = uniqueProjects.map((p) => {
    const { dimensions } = resolveProjectVisual(p);
    return Math.max(dimensions.width, dimensions.height, dimensions.depth, 0.5);
  });
  const avgFootprint =
    footprints.reduce((sum, f) => sum + f, 0) / Math.max(footprints.length, 1);

  const hasApexProject = n % 2 === 1;
  const armProjectCount = n - (hasApexProject ? 1 : 0);
  const perArmCount = Math.ceil(armProjectCount / 2);

  // Available slot length along one arm
  const usableArmLength = armLength * 0.88;
  const slotLength =
    perArmCount > 0 ? usableArmLength / perArmCount : usableArmLength;

  // Compute global adaptive scale from both slot availability and total count
  const slotBasedScale = slotLength / (avgFootprint * spacingFactor);
  const countDamping = n <= 2 ? 1.05 : n <= 6 ? 0.86 : clamp(2.1 / Math.sqrt(n), minScale, 0.85);
  const densityScale = clamp(Math.min(slotBasedScale, countDamping), minScale, maxScale);

  const items: VLayoutItem[] = [];
  const byId: Record<string, VLayoutItem> = {};

  const pushItem = (item: VLayoutItem) => {
    const sanitized: VLayoutItem = {
      ...item,
      armProgress: clamp(item.armProgress, 0, 1),
      position: [
        safeNum(item.position[0]),
        safeNum(item.position[1]),
        safeNum(item.position[2]),
      ],
      rotation: [
        safeNum(item.rotation[0]),
        safeNum(item.rotation[1]),
        safeNum(item.rotation[2]),
      ],
      scale: clamp(item.scale, minScale * 0.8, maxScale * 1.15),
    };
    items.push(sanitized);
    byId[sanitized.id] = sanitized;
  };

  // Single project sits slightly above the apex inside the structural V cradle
  if (n === 1) {
    const p = uniqueProjects[0];
    const dims = resolveProjectVisual(p).dimensions;
    const normAdjust = clamp(0.92 / Math.max(dims.width, dims.height, 0.5), 0.78, 1.1);
    pushItem({
      id: p.id,
      arm: 'apex',
      armProgress: 0.28,
      position: [0, apexY + (topY - apexY) * 0.36, 0.18],
      rotation: [0.16, -0.24, 0],
      scale: clamp(densityScale * normAdjust, minScale, maxScale),
    });
    return { items, byId, frame, densityScale };
  }

  let cursor = 0;

  // Odd count (3, 5, 7, 15...): place first project at the V apex
  if (hasApexProject) {
    const p = uniqueProjects[cursor++];
    const dims = resolveProjectVisual(p).dimensions;
    const normAdjust = clamp(0.9 / Math.max(dims.width, dims.height, 0.5), 0.8, 1.1);
    pushItem({
      id: p.id,
      arm: 'apex',
      armProgress: 0,
      position: [0, apexY + 0.08, 0.16],
      rotation: [0.14, 0, 0],
      scale: clamp(densityScale * normAdjust, minScale, maxScale),
    });
  }

  // Remaining projects alternate symmetrically between left arm and right arm
  const armItems: { project: Project; arm: 'left' | 'right'; slotIndex: number; armTotal: number }[] = [];
  let leftSlot = 0;
  let rightSlot = 0;

  const remaining = uniqueProjects.slice(cursor);
  const leftTotal = Math.ceil(remaining.length / 2);
  const rightTotal = Math.floor(remaining.length / 2);

  remaining.forEach((project, idx) => {
    if (idx % 2 === 0) {
      armItems.push({ project, arm: 'left', slotIndex: leftSlot++, armTotal: leftTotal });
    } else {
      armItems.push({ project, arm: 'right', slotIndex: rightSlot++, armTotal: rightTotal });
    }
  });

  // V arm angle for subtle inward architectural tilt
  const armAngle = Math.atan2(halfWidth, topY - apexY);

  for (const entry of armItems) {
    const { project, arm, slotIndex, armTotal } = entry;
    const dims = resolveProjectVisual(project).dimensions;
    const footprint = Math.max(dims.width, dims.height, dims.depth, 0.5);

    // Distribute along arm from near-apex (tMin) to top tip (tMax)
    const tMin = hasApexProject ? 0.28 : 0.18;
    const tMax = 0.96;
    const t =
      armTotal <= 1
        ? (tMin + tMax) * 0.52
        : tMin + (slotIndex / (armTotal - 1)) * (tMax - tMin);

    const sign = arm === 'left' ? -1 : 1;
    const x = sign * halfWidth * t;
    const y = apexY + (topY - apexY) * t;
    // Gentle forward arc in Z for 3D sculptural depth
    const z = Math.sin(t * Math.PI) * 0.28 - (slotIndex % 2) * 0.08;

    // Normalize per-project scale slightly so oversized/undersized footprints stay balanced
    const footprintBalance = clamp(avgFootprint / footprint, 0.84, 1.16);
    const scale = clamp(densityScale * footprintBalance, minScale, maxScale);

    pushItem({
      id: project.id,
      arm,
      armProgress: t,
      position: [x, y, z],
      rotation: [0.18 - t * 0.12, sign * -0.26, sign * -armAngle * 0.22],
      scale,
    });
  }

  // Ensure deterministic ordering matching input array
  const ordered = uniqueProjects
    .map((p) => byId[p.id])
    .filter((item): item is VLayoutItem => Boolean(item));

  return {
    items: ordered,
    byId,
    frame,
    densityScale,
  };
}
