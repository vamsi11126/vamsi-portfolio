import * as THREE from 'three';
import {
  resolveProjectVisual,
  type Project,
  type ProjectVisualConfig,
  type ProjectVisualTone,
} from '../data/projects';
import type { VFrameSpec } from './vLayout';

const TONE_PARAMS: Record<
  ProjectVisualTone,
  { color: string; metalness: number; roughness: number; clearcoat: number; opacity: number }
> = {
  silver: {
    color: '#d4dae2',
    metalness: 0.92,
    roughness: 0.16,
    clearcoat: 1.0,
    opacity: 1,
  },
  obsidian: {
    color: '#20242a',
    metalness: 0.88,
    roughness: 0.18,
    clearcoat: 1.0,
    opacity: 1,
  },
  frosted: {
    color: '#eef2f6',
    metalness: 0.35,
    roughness: 0.22,
    clearcoat: 0.9,
    opacity: 0.86,
  },
  graphite: {
    color: '#5a626e',
    metalness: 0.85,
    roughness: 0.26,
    clearcoat: 0.75,
    opacity: 1,
  },
};

export function getVisualSignature(project: Project): string {
  const v = resolveProjectVisual(project);
  return `${v.motif}:${v.subElements}:${v.tone}:${v.dimensions.width.toFixed(2)}:${v.dimensions.height.toFixed(2)}:${v.dimensions.depth.toFixed(2)}`;
}

function createMaterial(tone: ProjectVisualTone, accent = false): THREE.MeshPhysicalMaterial {
  const cfg = TONE_PARAMS[tone];
  const transparent = cfg.opacity < 1;
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(accent ? '#f4f6f8' : cfg.color),
    metalness: accent ? 0.96 : cfg.metalness,
    roughness: accent ? 0.1 : cfg.roughness,
    clearcoat: cfg.clearcoat,
    clearcoatRoughness: 0.08,
    reflectivity: 1.0,
    envMapIntensity: 1.35,
    transparent,
    opacity: cfg.opacity,
  });
}

function populateProjectChildren(group: THREE.Group, project: Project, v: ProjectVisualConfig): void {
  const primaryMat = createMaterial(v.tone, false);
  const accentMat = createMaterial('silver', true);
  const wireMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#c8cfd8'),
    metalness: 0.9,
    roughness: 0.25,
    transparent: true,
    opacity: 0.42,
  });

  const count = v.subElements;

  switch (v.motif) {
    case 'prism': {
      // Stepped chrome auction/signal bars + floating pulse orb
      const barCount = Math.max(3, count);
      const span = 0.56;
      for (let i = 0; i < barCount; i++) {
        const t = barCount === 1 ? 0.5 : i / (barCount - 1);
        const h = 0.22 + Math.sin(t * Math.PI * 0.85 + 0.35) * 0.44;
        const bar = new THREE.Mesh(
          new THREE.BoxGeometry(0.09, h, 0.09),
          i === barCount - 2 ? accentMat : primaryMat
        );
        bar.position.set((t - 0.5) * span, (h - 0.45) * 0.5, 0);
        group.add(bar);
      }
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 16), accentMat);
      orb.position.set(0.18, 0.32, 0.08);
      group.add(orb);
      break;
    }

    case 'lattice': {
      // Modular bento blocks arranged in a balanced 3D cluster
      const cols = Math.min(3, Math.max(2, Math.ceil(count / 2)));
      for (let i = 0; i < count; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const isWide = i === 0;
        const block = new THREE.Mesh(
          new THREE.BoxGeometry(isWide ? 0.36 : 0.2, 0.16, 0.16),
          isWide ? accentMat : primaryMat
        );
        block.position.set(
          (col - (cols - 1) / 2) * 0.24,
          (row - 0.5) * -0.22,
          (i % 2 === 0 ? 1 : -1) * 0.06
        );
        group.add(block);
      }
      break;
    }

    case 'stack': {
      // Layered frosted/chrome resume sheets
      const layers = Math.max(2, Math.min(5, count));
      for (let i = 0; i < layers; i++) {
        const sheet = new THREE.Mesh(
          new THREE.BoxGeometry(0.52, 0.34, 0.035),
          i === layers - 1 ? accentMat : primaryMat
        );
        const offset = (i - (layers - 1) / 2) * 0.09;
        sheet.position.set(offset * 0.65, offset * 0.45, offset);
        sheet.rotation.z = (i - (layers - 1) / 2) * -0.07;
        group.add(sheet);
      }
      break;
    }

    case 'matrix': {
      // 3D QR-inspired cube matrix
      const gridSize = count >= 5 ? 3 : 2;
      let placed = 0;
      for (let x = 0; x < gridSize; x++) {
        for (let y = 0; y < gridSize; y++) {
          if (placed >= count + 2 && (x + y) % 2 === 1) continue;
          const isAccent = x === gridSize - 1 && y === gridSize - 1;
          const cell = new THREE.Mesh(
            new THREE.BoxGeometry(0.15, 0.15, 0.15),
            isAccent ? accentMat : primaryMat
          );
          cell.position.set(
            (x - (gridSize - 1) / 2) * 0.21,
            (y - (gridSize - 1) / 2) * 0.21,
            isAccent ? 0.07 : 0
          );
          group.add(cell);
          placed++;
        }
      }
      break;
    }

    case 'orbit': {
      // Central knowledge node + orbiting satellite nodes + hairline ring
      const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 1), primaryMat);
      group.add(core);

      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.01, 12, 64), wireMat);
      ring.rotation.x = Math.PI * 0.35;
      ring.rotation.y = Math.PI * 0.18;
      group.add(ring);

      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const sat = new THREE.Mesh(
          new THREE.SphereGeometry(0.055, 14, 14),
          i === 0 ? accentMat : primaryMat
        );
        sat.position.set(
          Math.cos(angle) * 0.4,
          Math.sin(angle) * 0.26,
          Math.sin(angle) * 0.28
        );
        group.add(sat);
      }
      break;
    }

    case 'vector':
    default: {
      // Central embedding octahedron + directional vector nodes
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), accentMat);
      group.add(core);

      for (let i = 0; i < count; i++) {
        const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
        const theta = Math.PI * (1 + Math.sqrt(5)) * i;
        const r = 0.38;
        const nx = r * Math.sin(phi) * Math.cos(theta);
        const ny = r * Math.sin(phi) * Math.sin(theta);
        const nz = r * Math.cos(phi);

        const node = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 12), primaryMat);
        node.position.set(nx, ny, nz);
        group.add(node);

        const dir = new THREE.Vector3(nx, ny, nz);
        const len = dir.length();
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, len, 6), wireMat);
        stem.position.copy(dir.clone().multiplyScalar(0.5));
        stem.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
        group.add(stem);
      }
      break;
    }
  }

  // Invisible hit-volume sphere so small/gapped motifs are easy to hover & click
  const hitRadius = Math.max(v.dimensions.width, v.dimensions.height, v.dimensions.depth) * 0.55;
  const hitMat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const hitMesh = new THREE.Mesh(new THREE.SphereGeometry(hitRadius, 12, 12), hitMat);
  hitMesh.userData.isHitVolume = true;
  group.add(hitMesh);

  // Tag every child with projectId for raycaster lookup
  group.traverse((child) => {
    child.userData.projectId = project.id;
  });
}

/**
 * Creates a self-contained Three.js Group representing a single project.
 */
export function createProjectGroup(project: Project): THREE.Group {
  const group = new THREE.Group();
  const visual = resolveProjectVisual(project);
  group.name = `project-${project.id}`;
  group.userData = {
    projectId: project.id,
    isProjectGroup: true,
    visualSignature: getVisualSignature(project),
    baseScale: 1,
    hoverLift: 0,
  };

  populateProjectChildren(group, project, visual);
  return group;
}

/**
 * Updates an existing project group's geometry/materials only if its visual config changed.
 * Returns true if visuals were rebuilt.
 */
export function updateProjectGroupVisuals(group: THREE.Group, project: Project): boolean {
  const nextSignature = getVisualSignature(project);
  if (group.userData.visualSignature === nextSignature) {
    return false;
  }

  while (group.children.length > 0) {
    const child = group.children[0];
    group.remove(child);
    disposeObject3D(child);
  }

  const visual = resolveProjectVisual(project);
  group.userData.visualSignature = nextSignature;
  populateProjectChildren(group, project, visual);
  return true;
}

/**
 * Creates the non-interactive structural V frame so the V silhouette remains
 * unmistakable even when the project list is empty or very small (1–3 projects).
 */
export function createStructuralVFrame(): {
  group: THREE.Group;
  updateFrame: (spec: VFrameSpec) => void;
} {
  const group = new THREE.Group();
  group.name = 'structural-v-frame';
  group.userData.isStructural = true;

  const railMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#aeb6c2'),
    metalness: 0.9,
    roughness: 0.25,
    transparent: true,
    opacity: 0.35,
  });

  const apexRingMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#d8dee6'),
    metalness: 0.95,
    roughness: 0.18,
    transparent: true,
    opacity: 0.45,
  });

  const unitCyl = new THREE.CylinderGeometry(0.011, 0.011, 1, 10);
  const leftRail = new THREE.Mesh(unitCyl, railMat);
  const rightRail = new THREE.Mesh(unitCyl, railMat);
  const apexRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.009, 12, 64), apexRingMat);
  apexRing.rotation.x = Math.PI * 0.35;

  group.add(leftRail, rightRail, apexRing);
  group.traverse((obj) => {
    obj.userData.isStructural = true;
  });

  const updateFrame = (spec: VFrameSpec) => {
    // Option 1: Pure floating V formation when 3+ projects are present.
    // Only show subtle structural guides for edge cases (0-2 projects).
    const showGuide = spec.structuralStrength >= 0.75;
    group.visible = showGuide;
    if (!showGuide) return;

    const apex = new THREE.Vector3(0, spec.apexY, -0.18);
    const leftTip = new THREE.Vector3(-spec.halfWidth, spec.topY, -0.18);
    const rightTip = new THREE.Vector3(spec.halfWidth, spec.topY, -0.18);

    const alignRail = (mesh: THREE.Mesh, start: THREE.Vector3, end: THREE.Vector3) => {
      const dir = new THREE.Vector3().subVectors(end, start);
      const len = Math.max(dir.length(), 0.1);
      mesh.position.copy(start).addScaledVector(dir, 0.5);
      mesh.scale.set(1, len, 1);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    };

    alignRail(leftRail, apex, leftTip);
    alignRail(rightRail, apex, rightTip);
    apexRing.position.copy(apex);

    railMat.opacity = 0.22;
    apexRingMat.opacity = 0.35;
  };

  return { group, updateFrame };
}

/**
 * Recursively disposes geometries and materials of an Object3D subtree.
 */
export function disposeObject3D(obj: THREE.Object3D): void {
  obj.traverse((node) => {
    if (node instanceof THREE.Mesh) {
      node.geometry?.dispose();
      const materials = Array.isArray(node.material) ? node.material : [node.material];
      for (const mat of materials) {
        mat?.dispose();
      }
    }
  });
}
