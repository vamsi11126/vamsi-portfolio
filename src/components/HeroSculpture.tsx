import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { PROJECTS, type Project } from '../data/projects';
import { ProjectSceneController } from '../three/projectSceneController';

interface HeroSculptureProps {
  projects?: readonly Project[];
}

export function HeroSculpture({ projects = PROJECTS }: HeroSculptureProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<ProjectSceneController | null>(null);
  const projectsRef = useRef<readonly Project[]>(projects);
  const hoveredIdRef = useRef<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const navigate = useNavigate();

  projectsRef.current = projects;

  const hoveredProject = useMemo(
    () => (hoveredId ? projects.find((p) => p.id === hoveredId) ?? null : null),
    [hoveredId, projects]
  );

  // Mount Three.js scene once
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const width = container.clientWidth || 560;
    const height = container.clientHeight || 560;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 0.05, 7.6);

    // Procedural monochrome studio environment (ready to swap for a Poly Haven 1K .hdr)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Root V assembly group
    const vRoot = new THREE.Group();
    scene.add(vRoot);

    const controller = new ProjectSceneController(vRoot);
    controllerRef.current = controller;
    controller.updateProjectScene(projectsRef.current, true);

    // Minimalist monochrome studio lighting
    const keyLight = new THREE.DirectionalLight('#ffffff', 2.4);
    keyLight.position.set(4, 5, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#cfd8e3', 1.6);
    rimLight.position.set(-5, -2, -3);
    scene.add(rimLight);

    const fillLight = new THREE.AmbientLight('#8a939e', 0.35);
    scene.add(fillLight);

    // Pointer parallax, raycasting & scroll state
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    let scrollProgress = 0;

    const setHoverState = (nextId: string | null) => {
      const prevId = hoveredIdRef.current;
      if (prevId === nextId) return;

      if (prevId) {
        const prevGroup = controller.getGroupById(prevId);
        if (prevGroup && !prevGroup.userData.removing) {
          const base = Number(prevGroup.userData.baseScale) || 1;
          gsap.to(prevGroup.scale, {
            x: base,
            y: base,
            z: base,
            duration: 0.32,
            ease: 'power2.out',
          });
        }
      }

      if (nextId) {
        const nextGroup = controller.getGroupById(nextId);
        if (nextGroup && !nextGroup.userData.removing) {
          const base = Number(nextGroup.userData.baseScale) || 1;
          const boosted = base * 1.18;
          gsap.to(nextGroup.scale, {
            x: boosted,
            y: boosted,
            z: boosted,
            duration: 0.32,
            ease: 'back.out(1.6)',
          });
        }
      }

      hoveredIdRef.current = nextId;
      setHoveredId(nextId);
      renderer.domElement.style.cursor = nextId ? 'pointer' : 'default';
    };

    const pickProjectId = (clientX: number, clientY: number): string | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;

      ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(ndc, camera);
      const targets = controller.getProjectGroups().filter((g) => !g.userData.removing);
      const hits = raycaster.intersectObjects(targets, true);

      for (const hit of hits) {
        if (hit.object.userData?.isStructural) continue;
        const pid = hit.object.userData?.projectId;
        if (typeof pid === 'string') return pid;
      }
      return null;
    };

    const handleWindowPointerMove = (e: PointerEvent) => {
      pointer.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.targetY = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const handleCanvasPointerMove = (e: PointerEvent) => {
      setHoverState(pickProjectId(e.clientX, e.clientY));
    };

    const handleCanvasPointerLeave = () => {
      setHoverState(null);
    };

    const handleCanvasClick = (e: MouseEvent) => {
      const pid = pickProjectId(e.clientX, e.clientY);
      if (pid) {
        navigate(`/projects/${pid}`);
      }
    };

    const handleScroll = () => {
      const heroHeight = container.parentElement?.offsetHeight || window.innerHeight;
      scrollProgress = Math.min(Math.max(window.scrollY / Math.max(heroHeight, 1), 0), 1.4);
    };

    const handleResize = () => {
      const nextW = container.clientWidth || 560;
      const nextH = container.clientHeight || 560;
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
    };

    window.addEventListener('pointermove', handleWindowPointerMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);
    renderer.domElement.addEventListener('pointermove', handleCanvasPointerMove, { passive: true });
    renderer.domElement.addEventListener('pointerleave', handleCanvasPointerLeave);
    renderer.domElement.addEventListener('click', handleCanvasClick);
    handleScroll();

    // Pause render loop when offscreen or tab hidden
    let isVisible = true;
    let isPageVisible = !document.hidden;
    let rafId = 0;
    const clock = new THREE.Clock();
    const projVec = new THREE.Vector3();

    const renderFrame = () => {
      if (!isVisible || !isPageVisible) {
        rafId = 0;
        return;
      }

      const elapsed = clock.getElapsedTime();

      pointer.x += (pointer.targetX - pointer.x) * 0.045;
      pointer.y += (pointer.targetY - pointer.y) * 0.045;

      // Subtle global breathing & parallax for the V assembly
      vRoot.position.y = Math.sin(elapsed * 0.65) * 0.06 - scrollProgress * 0.45;
      vRoot.rotation.y = Math.sin(elapsed * 0.25) * 0.08 + pointer.x * 0.18 + scrollProgress * 0.22;
      vRoot.rotation.x = pointer.y * 0.1;

      renderer.render(scene, camera);

      // Position tooltip right above the hovered 3D project regardless of where it is
      if (hoveredIdRef.current && tipRef.current) {
        const hoveredGroup = controller.getGroupById(hoveredIdRef.current);
        if (hoveredGroup && !hoveredGroup.userData.removing) {
          hoveredGroup.getWorldPosition(projVec);
          projVec.project(camera);
          const cw = container.clientWidth || 520;
          const ch = container.clientHeight || 520;
          const rawX = (projVec.x * 0.5 + 0.5) * cw;
          const rawY = (-projVec.y * 0.5 + 0.5) * ch;
          const clampedX = Math.min(Math.max(rawX, 96), cw - 96);
          const clampedY = Math.min(Math.max(rawY - 24, 38), ch - 24);
          tipRef.current.style.left = `${clampedX}px`;
          tipRef.current.style.top = `${clampedY}px`;
        }
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    const startLoop = () => {
      const active = isVisible && isPageVisible;
      controller.setLoopPaused(!active);
      if (!rafId && active) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        startLoop();
      },
      { threshold: 0.02 }
    );
    observer.observe(container);

    const handleVisibilityChange = () => {
      isPageVisible = !document.hidden;
      startLoop();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    startLoop();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pointermove', handleWindowPointerMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointermove', handleCanvasPointerMove);
      renderer.domElement.removeEventListener('pointerleave', handleCanvasPointerLeave);
      renderer.domElement.removeEventListener('click', handleCanvasClick);

      controller.dispose();
      controllerRef.current = null;
      envTarget.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [navigate]);

  // Reflow existing Three.js scene whenever project data changes
  useEffect(() => {
    if (!controllerRef.current) return;
    controllerRef.current.updateProjectScene(projects, false);
  }, [projects]);

  return (
    <div ref={containerRef} className="hero-sculpture" aria-label="Interactive 3D project sculpture">
      {hoveredProject && (
        <div ref={tipRef} className="hero-sculpture-tip" role="status">
          <span className="tip-name">{hoveredProject.name}</span>
          <span className="tip-meta">{hoveredProject.category} · Open ↗</span>
        </div>
      )}
    </div>
  );
}
