"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { isReducedMotionPreferred } from "@/features/marketing/motion/gsap";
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
  const glContainerRef = useRef<HTMLDivElement | null>(null);
  const hairGroupsRef = useRef<Record<HaircutMeshKey, THREE.Group> | null>(
    null,
  );
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const [hasGlbModel, setHasGlbModel] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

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

  // Ativa Three.js automaticamente se /models/bust-base.glb existir
  useEffect(() => {
    let active = true;
    fetch("/models/bust-base.glb", { method: "HEAD" })
      .then((res) => {
        if (active && res.ok) setHasGlbModel(true);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hasGlbModel) return;
    const container = glContainerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setHasGlbModel(false);
      return;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;

    const w = Math.max(container.clientWidth, 280);
    const h = Math.max(container.clientHeight, 360);
    renderer.setSize(w, h);
    renderer.domElement.style.touchAction = "pan-y";
    renderer.domElement.className = "block h-full w-full outline-none";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, w / h, 0.1, 20);
    camera.position.set(0, 0.18, 3.35);

    const key = new THREE.DirectionalLight(0xe09f5a, 2.2);
    key.position.set(3, 4, 4);
    const fill = new THREE.DirectionalLight(0x6e7f91, 0.65);
    fill.position.set(-4, 1.5, 2);
    const rim = new THREE.DirectionalLight(0xf4f2ee, 1.4);
    rim.position.set(0, 3, -4);
    scene.add(new THREE.AmbientLight(0xf4f2ee, 0.22), key, fill, rim);

    const stageRoot = new THREE.Group();
    const bust = createSculpturalBust();
    const hairs = createProceduralHairStyles();
    (Object.keys(hairs) as HaircutMeshKey[]).forEach((k) => {
      hairs[k].visible = k === activeStyle.meshKey;
      stageRoot.add(hairs[k]);
    });
    stageRoot.add(bust);
    scene.add(stageRoot);
    hairGroupsRef.current = hairs;
    void tryLoadGlbModels(bust, hairs);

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
    const loop = () => {
      if (!inView) {
        rafId = 0;
        return;
      }
      controls.update();
      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(loop);
    };
    const obs = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        if (inView && rafId === 0) rafId = window.requestAnimationFrame(loop);
      },
      { threshold: 0.05 },
    );
    obs.observe(container);
    rafId = window.requestAnimationFrame(loop);

    return () => {
      inView = false;
      if (rafId) window.cancelAnimationFrame(rafId);
      obs.disconnect();
      controls.dispose();
      disposeObject3D(stageRoot);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      hairGroupsRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasGlbModel]);

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch" || isReducedMotionPreferred()) return;
    const r = e.currentTarget.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    setTilt({ rx: -ny * 6, ry: nx * 8 });
  };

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
      className="relative flex flex-col items-center justify-center select-none"
      onPointerMove={onPointerMove}
      onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      style={{ touchAction: "pan-y" }}
    >
      <div
        ref={glContainerRef}
        className="relative flex h-[360px] w-full max-w-[380px] items-center justify-center sm:h-[430px] lg:h-[480px]"
        style={{ touchAction: "pan-y" }}
      >
        {!hasGlbModel ? (
          <div
            data-testid="haircut-studio-stage"
            className="relative h-full w-full transition-transform duration-300 ease-out will-change-transform"
            style={{
              transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={activeStyle.id}
              src={activeStyle.imageSrc}
              alt={`Busto escultórico com corte ${activeStyle.nome}`}
              className="h-full w-full object-contain opacity-100 transition-opacity duration-300"
              style={{
                maskImage:
                  "radial-gradient(ellipse 56% 64% at 50% 48%, black 38%, rgba(0, 0, 0, 0.55) 62%, transparent 85%)",
                WebkitMaskImage:
                  "radial-gradient(ellipse 56% 64% at 50% 48%, black 38%, rgba(0, 0, 0, 0.55) 62%, transparent 85%)",
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse 58% 64% at 50% 46%, transparent 42%, #0E0E10 86%), linear-gradient(to top, #0E0E10 6%, transparent 28%)",
              }}
            />
          </div>
        ) : null}
      </div>

      <button
        type="button"
        onClick={onPrev}
        aria-label="Corte anterior"
        className="border-border bg-surface/80 text-foreground hover:border-primary hover:text-primary absolute top-1/2 -left-2 hidden size-10 -translate-y-1/2 items-center justify-center rounded-md border transition-colors lg:inline-flex"
      >
        <ChevronLeft className="size-4" strokeWidth={ICON_STROKE_WIDTH} />
      </button>

      <button
        type="button"
        onClick={onNext}
        aria-label="Próximo corte"
        className="border-border bg-surface/80 text-foreground hover:border-primary hover:text-primary absolute top-1/2 -right-2 hidden size-10 -translate-y-1/2 items-center justify-center rounded-md border transition-colors lg:inline-flex"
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
