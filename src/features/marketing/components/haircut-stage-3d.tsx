"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { HaircutStageFallback } from "@/features/marketing/components/haircut-stage-fallback";
import {
  createProceduralHairStyles,
  createSculpturalBust,
  disposeObject3D,
  tryLoadGlbModels,
} from "@/features/marketing/three/sculptural-bust";
import type { HaircutMeshKey, HaircutStyle } from "@/shared/config/haircuts";
import { ICON_STROKE_WIDTH } from "@/shared/ui/icon";

const SWIPE_THRESHOLD_PX = 40;

interface HaircutStage3DProps {
  readonly activeStyle: HaircutStyle;
  readonly onPrev: () => void;
  readonly onNext: () => void;
}

export function HaircutStage3D({
  activeStyle,
  onPrev,
  onNext,
}: HaircutStage3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const hairGroupsRef = useRef<Record<HaircutMeshKey, THREE.Group> | null>(
    null,
  );
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const groups = hairGroupsRef.current;
    if (!groups) return;
    (Object.keys(groups) as HaircutMeshKey[]).forEach((k) => {
      groups[k].visible = k === activeStyle.meshKey;
    });
  }, [activeStyle.meshKey]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowLeft") onPrev();
      if (e.key === "ArrowRight") onNext();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onPrev, onNext]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    const getSize = () => ({
      w: Math.max(container.clientWidth, 280),
      h: Math.max(container.clientHeight, 340),
    });
    const { w, h } = getSize();
    renderer.setSize(w, h);
    renderer.domElement.style.touchAction = "pan-y";
    renderer.domElement.className = "block h-full w-full outline-none";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, w / h, 0.1, 20);
    camera.position.set(0, 0.18, 3.35);

    const lights: Array<[number, number, [number, number, number]]> = [
      [0xe09f5a, 2.2, [3, 4, 4]],
      [0x6e7f91, 0.65, [-4, 1.5, 2]],
      [0xf4f2ee, 1.4, [0, 3, -4]],
    ];
    scene.add(new THREE.AmbientLight(0xf4f2ee, 0.22));
    lights.forEach(([color, intensity, pos]) => {
      const l = new THREE.DirectionalLight(color, intensity);
      l.position.set(...pos);
      scene.add(l);
    });

    const stageRoot = new THREE.Group();
    const bustGroup = createSculpturalBust();
    const hairGroups = createProceduralHairStyles();
    (Object.keys(hairGroups) as HaircutMeshKey[]).forEach((k) => {
      hairGroups[k].visible = k === activeStyle.meshKey;
      stageRoot.add(hairGroups[k]);
    });
    stageRoot.add(bustGroup);
    scene.add(stageRoot);
    hairGroupsRef.current = hairGroups;
    void tryLoadGlbModels(bustGroup, hairGroups);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minPolarAngle = Math.PI / 2.15;
    controls.maxPolarAngle = Math.PI / 2.15;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.85;

    let rafId = 0;
    let inView = true;
    let tabVisible = document.visibilityState === "visible";

    const renderLoop = () => {
      if (!inView || !tabVisible) {
        rafId = 0;
        return;
      }
      controls.update();
      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(renderLoop);
    };
    const syncLoop = () => {
      if (inView && tabVisible && rafId === 0)
        rafId = window.requestAnimationFrame(renderLoop);
      else if ((!inView || !tabVisible) && rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        syncLoop();
      },
      { threshold: 0.05 },
    );
    observer.observe(container);

    const onVis = () => {
      tabVisible = document.visibilityState === "visible";
      syncLoop();
    };
    const onResize = () => {
      const next = getSize();
      camera.aspect = next.w / next.h;
      camera.updateProjectionMatrix();
      renderer.setSize(next.w, next.h);
    };
    const onContextLost = (e: Event) => {
      e.preventDefault();
      inView = false;
      syncLoop();
      setWebglFailed(true);
    };

    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("resize", onResize);
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);
    syncLoop();

    return () => {
      inView = false;
      syncLoop();
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener(
        "webglcontextlost",
        onContextLost,
      );
      controls.dispose();
      disposeObject3D(stageRoot);
      renderer.dispose();
      if (renderer.domElement.parentNode === container)
        container.removeChild(renderer.domElement);
      hairGroupsRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0];
    if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const onTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    const t = e.changedTouches[0];
    touchStartRef.current = null;
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    if (
      Math.abs(dx) >= SWIPE_THRESHOLD_PX &&
      Math.abs(dx) > Math.abs(t.clientY - start.y)
    ) {
      if (dx < 0) onNext();
      else onPrev();
    }
  };

  return (
    <div
      className="relative flex flex-col items-center justify-center"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      style={{ touchAction: "pan-y" }}
    >
      <div
        ref={containerRef}
        className="relative h-[340px] w-full max-w-[420px] sm:h-[420px] lg:h-[470px]"
        style={{ touchAction: "pan-y" }}
      >
        {webglFailed ? (
          <HaircutStageFallback activeStyle={activeStyle} />
        ) : null}
      </div>
      <button
        type="button"
        onClick={onPrev}
        aria-label="Corte anterior"
        className="border-border bg-surface/80 text-foreground hover:border-primary hover:text-primary absolute top-1/2 left-0 hidden size-10 -translate-y-1/2 items-center justify-center border transition-colors lg:inline-flex"
      >
        <ChevronLeft className="size-4" strokeWidth={ICON_STROKE_WIDTH} />
      </button>
      <button
        type="button"
        onClick={onNext}
        aria-label="Próximo corte"
        className="border-border bg-surface/80 text-foreground hover:border-primary hover:text-primary absolute top-1/2 right-0 hidden size-10 -translate-y-1/2 items-center justify-center border transition-colors lg:inline-flex"
      >
        <ChevronRight className="size-4" strokeWidth={ICON_STROKE_WIDTH} />
      </button>
      <p
        aria-live="polite"
        className="text-muted-foreground mt-2 text-center font-mono text-xs tracking-widest uppercase"
      >
        <span className="text-primary">{activeStyle.code}</span>
        <span className="mx-2">/</span>
        <span>{activeStyle.nome}</span>
      </p>
    </div>
  );
}
