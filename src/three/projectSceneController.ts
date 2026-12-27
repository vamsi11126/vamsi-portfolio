import * as THREE from 'three';
import gsap from 'gsap';
import type { Project } from '../data/projects';
import { calculateVLayout, type VLayoutItem, type VLayoutResult } from './vLayout';
import {
  createProjectGroup,
  createStructuralVFrame,
  disposeObject3D,
  updateProjectGroupVisuals,
} from './projectMesh';

interface ScatterTarget {
  position: [number, number, number];
  rotation: [number, number, number];
  delayOffset: number;
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededUnit(seed: number, salt: number): number {
  const x = Math.sin(seed * 0.0001 + salt * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Computes a deterministic, visually balanced 3D scattered target for a project
 * within the camera frustum so all objects remain clearly visible in STATE B.
 */
function computeScatterTarget(item: VLayoutItem, index: number, total: number): ScatterTarget {
  const seed = hashString(item.id);
  const u1 = seededUnit(seed, 1);
  const u2 = seededUnit(seed, 2);
  const u3 = seededUnit(seed, 3);
  const u4 = seededUnit(seed, 4);

  // Outward radial direction from the V center, combined with deterministic angular spread
  const baseAngle = Math.atan2(item.position[1], item.position[0] || (index % 2 === 0 ? -0.3 : 0.3));
  const angleOffset = (u1 - 0.5) * 1.35 + (index / Math.max(total, 1) - 0.5) * 0.45;
  const angle = baseAngle + angleOffset;

  const radiusX = 1.45 + u2 * 0.65;
  const radiusY = 1.25 + u3 * 0.5;

  const scatterX = Math.max(-2.05, Math.min(2.05, Math.cos(angle) * radiusX));
  const scatterY = Math.max(-1.65, Math.min(1.65, Math.sin(angle) * radiusY));
  const scatterZ = (u4 - 0.5) * 1.65;

  const rotX = item.rotation[0] + (u1 - 0.5) * Math.PI * 1.4;
  const rotY = item.rotation[1] + (u2 > 0.5 ? 1 : -1) * (0.9 + u3 * 1.2);
  const rotZ = item.rotation[2] + (u4 - 0.5) * Math.PI * 1.1;

  // Slight organic stagger so pieces detach & land with natural momentum
  const delayOffset = (index % Math.max(total, 1)) * 0.045 + u1 * 0.06;

  return {
    position: [scatterX, scatterY, scatterZ],
    rotation: [rotX, rotY, rotZ],
    delayOffset,
  };
}

export class ProjectSceneController {
  private readonly root: THREE.Group;
  private readonly groupsById = new Map<string, THREE.Group>();
  private readonly structuralFrame: ReturnType<typeof createStructuralVFrame>;
  private assemblyTimeline: gsap.core.Timeline | null = null;
  private currentLayout: VLayoutResult | null = null;

  constructor(root: THREE.Group) {
    this.root = root;
    this.structuralFrame = createStructuralVFrame();
    this.root.add(this.structuralFrame.group);
  }

  /**
   * Synchronizes the 3D scene with the current project data without recreating
   * the Three.js renderer or scene. Preserves existing project groups by ID,
   * animates removed ones out, creates added ones, reflows the V layout,
   * and starts/restarts the continuous assembly loop.
   */
  public updateProjectScene(projects: readonly Project[], immediate = false): VLayoutResult {
    this.stopAssemblyLoop();

    const layout = calculateVLayout(projects);
    this.currentLayout = layout;
    this.structuralFrame.updateFrame(layout.frame);

    const nextIds = new Set(layout.items.map((item) => item.id));
    const projectById = new Map(projects.map((p) => [p.id, p]));

    // 1. Animate out & remove deleted projects
    for (const [id, group] of this.groupsById.entries()) {
      if (!nextIds.has(id)) {
        this.groupsById.delete(id);
        group.userData.removing = true;
        gsap.killTweensOf(group.position);
        gsap.killTweensOf(group.scale);
        gsap.killTweensOf(group.rotation);

        if (immediate) {
          this.root.remove(group);
          disposeObject3D(group);
        } else {
          gsap.to(group.scale, {
            x: 0.001,
            y: 0.001,
            z: 0.001,
            duration: 0.38,
            ease: 'power2.in',
          });
          gsap.to(group.position, {
            y: group.position.y - 0.35,
            duration: 0.38,
            ease: 'power2.in',
            onComplete: () => {
              this.root.remove(group);
              disposeObject3D(group);
            },
          });
        }
      }
    }

    // 2. Preserve/update existing projects & create newly added ones
    for (const item of layout.items) {
      const project = projectById.get(item.id);
      if (!project) continue;

      const existing = this.groupsById.get(item.id);
      if (existing) {
        updateProjectGroupVisuals(existing, project);
      } else {
        const created = createProjectGroup(project);
        created.position.set(
          item.position[0],
          immediate ? item.position[1] : item.position[1] - 0.3,
          item.position[2]
        );
        created.rotation.set(item.rotation[0], item.rotation[1], item.rotation[2]);
        const initialScale = immediate ? item.scale : 0.001;
        created.scale.set(initialScale, initialScale, initialScale);
        created.userData.baseScale = item.scale;
        this.groupsById.set(item.id, created);
        this.root.add(created);
      }
    }

    // 3. Reflow all active project groups to their new V targets, then start loop
    this.animateProjectReflow(layout, immediate);
    return layout;
  }

  /**
   * Smoothly animates all active project groups to their target V positions,
   * rotations, and adaptive scales using GSAP, then starts the continuous loop.
   */
  public animateProjectReflow(layout: VLayoutResult, immediate = false): void {
    if (immediate) {
      for (const item of layout.items) {
        const group = this.groupsById.get(item.id);
        if (!group) continue;
        group.userData.baseScale = item.scale;
        group.position.set(item.position[0], item.position[1], item.position[2]);
        group.rotation.set(item.rotation[0], item.rotation[1], item.rotation[2]);
        group.scale.set(item.scale, item.scale, item.scale);
      }
      this.startAssemblyLoop(layout);
      return;
    }

    const reflowTl = gsap.timeline({
      onComplete: () => {
        if (this.currentLayout === layout) {
          this.startAssemblyLoop(layout);
        }
      },
    });

    for (const item of layout.items) {
      const group = this.groupsById.get(item.id);
      if (!group) continue;

      group.userData.baseScale = item.scale;
      gsap.killTweensOf(group.position);
      gsap.killTweensOf(group.rotation);
      gsap.killTweensOf(group.scale);

      reflowTl.to(
        group.position,
        {
          x: item.position[0],
          y: item.position[1],
          z: item.position[2],
          duration: 0.72,
          ease: 'power3.out',
        },
        0
      );

      reflowTl.to(
        group.rotation,
        {
          x: item.rotation[0],
          y: item.rotation[1],
          z: item.rotation[2],
          duration: 0.72,
          ease: 'power3.out',
        },
        0
      );

      reflowTl.to(
        group.scale,
        {
          x: item.scale,
          y: item.scale,
          z: item.scale,
          duration: 0.68,
          ease: 'back.out(1.35)',
        },
        0
      );
    }
  }

  /**
   * Builds and starts a single seamless, infinitely repeating GSAP timeline:
   * Hold V (~1.5s) -> Detach & Scatter (~2.0s) -> Hold Scattered (~1.0s) ->
   * Reassemble V (~2.0s) -> Settle V (~1.5s) -> Repeat.
   */
  public startAssemblyLoop(layout: VLayoutResult): void {
    this.stopAssemblyLoop();
    if (layout.items.length === 0) return;

    const tl = gsap.timeline({ repeat: -1 });

    // Record original & deterministic scattered transforms once
    const entries = layout.items
      .map((item, idx) => {
        const group = this.groupsById.get(item.id);
        if (!group || group.userData.removing) return null;
        return {
          group,
          originPos: item.position,
          originRot: item.rotation,
          scatter: computeScatterTarget(item, idx, layout.items.length),
        };
      })
      .filter((e): e is NonNullable<typeof e> => Boolean(e));

    if (entries.length === 0) return;

    const holdAssembled = 1.5;
    const scatterDuration = 2.0;
    const holdScattered = 1.0;
    const reassembleDuration = 2.0;
    const settleDuration = 1.5;

    const maxDelay = Math.max(...entries.map((e) => e.scatter.delayOffset), 0);
    const scatterStart = holdAssembled;
    const reassembleStart = scatterStart + scatterDuration + maxDelay + holdScattered;
    const cycleEnd = reassembleStart + reassembleDuration + maxDelay + settleDuration;

    // Anchor timeline start & end for exact seamless holds
    tl.set({}, {}, 0);

    for (const entry of entries) {
      const { group, originPos, originRot, scatter } = entry;
      const d = scatter.delayOffset;

      // STATE A -> STATE B: Detach & scatter into 3D space
      tl.to(
        group.position,
        {
          x: scatter.position[0],
          y: scatter.position[1],
          z: scatter.position[2],
          duration: scatterDuration,
          ease: 'power3.inOut',
        },
        scatterStart + d
      );

      tl.to(
        group.rotation,
        {
          x: scatter.rotation[0],
          y: scatter.rotation[1],
          z: scatter.rotation[2],
          duration: scatterDuration,
          ease: 'power2.inOut',
        },
        scatterStart + d
      );

      // STATE B -> STATE A: Smoothly reconstruct the exact original V
      tl.to(
        group.position,
        {
          x: originPos[0],
          y: originPos[1],
          z: originPos[2],
          duration: reassembleDuration,
          ease: 'expo.inOut',
        },
        reassembleStart + d
      );

      tl.to(
        group.rotation,
        {
          x: originRot[0],
          y: originRot[1],
          z: originRot[2],
          duration: reassembleDuration,
          ease: 'expo.inOut',
        },
        reassembleStart + d
      );
    }

    // Hold settled STATE A before repeating seamlessly
    tl.set({}, {}, cycleEnd);

    this.assemblyTimeline = tl;
  }

  public stopAssemblyLoop(): void {
    if (this.assemblyTimeline) {
      this.assemblyTimeline.kill();
      this.assemblyTimeline = null;
    }
  }

  public setLoopPaused(paused: boolean): void {
    if (!this.assemblyTimeline) return;
    if (paused) {
      this.assemblyTimeline.pause();
    } else {
      this.assemblyTimeline.play();
    }
  }

  public getProjectGroups(): THREE.Group[] {
    return Array.from(this.groupsById.values());
  }

  public getGroupById(id: string): THREE.Group | undefined {
    return this.groupsById.get(id);
  }

  public dispose(): void {
    this.stopAssemblyLoop();
    for (const group of this.groupsById.values()) {
      gsap.killTweensOf(group.position);
      gsap.killTweensOf(group.rotation);
      gsap.killTweensOf(group.scale);
      this.root.remove(group);
      disposeObject3D(group);
    }
    this.groupsById.clear();
    this.root.remove(this.structuralFrame.group);
    disposeObject3D(this.structuralFrame.group);
  }
}
