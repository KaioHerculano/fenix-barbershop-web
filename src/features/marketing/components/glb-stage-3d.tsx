"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { gsap, isReducedMotionPreferred } from "@/features/marketing/motion";
import { disposeObject3D } from "@/features/marketing/three/sculptural-bust";
import { cn } from "@/shared/lib/cn";

interface GlbStage3DProps {
  readonly modelSrc: string;
  readonly fallbackImageSrc: string;
  readonly fallbackAlt: string;
  readonly targetSize?: number;
  readonly autoRotateSpeed?: number;
  readonly bottomFade?: boolean;
  readonly studioHalo?: boolean;
  readonly expanded?: boolean;
  readonly className?: string;
  readonly testId?: string;
}

function normalizeModelGroup(
  root: THREE.Object3D,
  targetSize: number,
): THREE.Group {
  const wrapper = new THREE.Group();
  wrapper.add(root);

  const box = new THREE.Box3().setFromObject(root);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z, 0.001);
  const scale = targetSize / maxDim;

  root.scale.setScalar(scale);
  root.position.set(-center.x * scale, -center.y * scale, -center.z * scale);

  return wrapper;
}

export function GlbStage3D({
  modelSrc,
  fallbackImageSrc,
  fallbackAlt,
  targetSize = 2.05,
  autoRotateSpeed = 0.75,
  bottomFade = false,
  studioHalo = true,
  expanded = false,
  className,
  testId = "glb-stage-3d",
}: GlbStage3DProps) {
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const loaderRef = useRef<GLTFLoader | null>(null);
  const cacheRef = useRef<Map<string, THREE.Group>>(new Map());
  const activeSrcRef = useRef<string>(modelSrc);
  const [modelReady, setModelReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  activeSrcRef.current = modelSrc;

  // Inicializa cena Three.js única com RoomEnvironment + 3-point lighting
  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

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
    renderer.toneMappingExposure = 0.95;

    const getSize = () => ({
      w: Math.max(host.clientWidth, 160),
      h: Math.max(host.clientHeight, 160),
    });
    const { w, h } = getSize();
    renderer.setSize(w, h);
    renderer.domElement.style.touchAction = "pan-y";
    renderer.domElement.className = "block h-full w-full outline-none";
    host.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.25;

    const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 30);
    camera.position.set(0, 0.06, 4.35);
    cameraRef.current = camera;

    const key = new THREE.DirectionalLight(0xe09f5a, 1.45);
    key.position.set(3, 3.5, 3.5);
    const fill = new THREE.DirectionalLight(0x6e7f91, 0.35);
    fill.position.set(-4, 1.5, 2);
    const rim = new THREE.DirectionalLight(0xf4f2ee, 1.1);
    rim.position.set(0, 3, -4);
    scene.add(new THREE.AmbientLight(0xf4f2ee, 0.15), key, fill, rim);

    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath("/draco/");
    const gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(dracoLoader);
    loaderRef.current = gltfLoader;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minPolarAngle = Math.PI / 2.15;
    controls.maxPolarAngle = Math.PI / 2.15;
    controls.autoRotate = false;
    controls.autoRotateSpeed = autoRotateSpeed;
    controlsRef.current = controls;

    let rafId = 0;
    let inView = true;
    let tabVisible = document.visibilityState === "visible";

    const loop = () => {
      if (!inView || !tabVisible) {
        rafId = 0;
        return;
      }
      controls.update();
      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(loop);
    };

    const syncLoop = () => {
      if (inView && tabVisible && rafId === 0) {
        rafId = window.requestAnimationFrame(loop);
      } else if ((!inView || !tabVisible) && rafId !== 0) {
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
    observer.observe(host);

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

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => onResize())
        : null;
    resizeObserver?.observe(host);

    syncLoop();

    const cache = cacheRef.current;

    return () => {
      inView = false;
      syncLoop();
      observer.disconnect();
      resizeObserver?.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener(
        "webglcontextlost",
        onContextLost,
      );
      controls.dispose();
      cache.forEach((group) => {
        scene.remove(group);
        disposeObject3D(group);
      });
      cache.clear();
      envTarget.dispose();
      pmrem.dispose();
      dracoLoader.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
      sceneRef.current = null;
      cameraRef.current = null;
      controlsRef.current = null;
      rendererRef.current = null;
      loaderRef.current = null;
    };
  }, [autoRotateSpeed]);

  // Alterna câmera e OrbitControls ao expandir para inspeção em tela cheia
  useEffect(() => {
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    const renderer = rendererRef.current;
    if (!camera || !controls || !renderer) return;

    const reduceMotion = isReducedMotionPreferred();
    gsap.killTweensOf(camera.position);

    if (expanded) {
      controls.enableZoom = true;
      controls.minDistance = 2.0;
      controls.maxDistance = 5.2;
      controls.minPolarAngle = Math.PI / 3.2;
      controls.maxPolarAngle = Math.PI / 1.65;
      renderer.domElement.style.touchAction = "none";

      if (reduceMotion) {
        camera.position.z = 3.15;
      } else {
        gsap.to(camera.position, {
          z: 3.15,
          duration: 0.65,
          ease: "expo.out",
        });
      }
    } else {
      controls.enableZoom = false;
      controls.minPolarAngle = Math.PI / 2.15;
      controls.maxPolarAngle = Math.PI / 2.15;
      controls.target.set(0, 0, 0);
      renderer.domElement.style.touchAction = "pan-y";

      if (reduceMotion) {
        camera.position.set(0, 0.06, 4.35);
      } else {
        gsap.to(camera.position, {
          x: 0,
          y: 0.06,
          z: 4.35,
          duration: 0.45,
          ease: "power3.out",
        });
      }
    }
  }, [expanded]);

  // Carrega e alterna .glb em cache sem recriar cena
  useEffect(() => {
    if (webglFailed) return;
    const scene = sceneRef.current;
    const loader = loaderRef.current;
    if (!scene || !loader) return;

    const cache = cacheRef.current;
    const showOnly = (targetKey: string) => {
      cache.forEach((group, key) => {
        group.visible = key === targetKey;
      });
    };

    const cached = cache.get(modelSrc);
    if (cached) {
      showOnly(modelSrc);
      setModelReady(true);
      return;
    }

    let cancelled = false;
    setModelReady(false);

    loader.load(
      modelSrc,
      (gltf) => {
        if (cancelled) {
          disposeObject3D(gltf.scene);
          return;
        }
        const normalized = normalizeModelGroup(gltf.scene, targetSize);
        normalized.visible = activeSrcRef.current === modelSrc;
        scene.add(normalized);
        cache.set(modelSrc, normalized);
        if (activeSrcRef.current === modelSrc) {
          showOnly(modelSrc);
          setModelReady(true);
        }
      },
      undefined,
      () => {
        if (!cancelled) {
          setModelReady(false);
        }
      },
    );

    return () => {
      cancelled = true;
    };
  }, [modelSrc, targetSize, webglFailed]);

  return (
    <div
      data-testid={testId}
      className={cn("relative w-full select-none", className)}
      style={{ touchAction: expanded ? "none" : "pan-y" }}
    >
      {studioHalo ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 54% 58% at 50% 46%, rgba(200, 138, 75, 0.11) 0%, rgba(38, 38, 43, 0.28) 38%, rgba(14, 14, 16, 0) 74%)",
          }}
        />
      ) : null}

      {/* Fallback estático apenas quando WebGL não está disponível */}
      {webglFailed ? (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={fallbackImageSrc}
            alt={fallbackAlt}
            className="h-full w-full object-contain"
            style={{
              maskImage:
                "radial-gradient(ellipse 58% 64% at 50% 48%, black 40%, rgba(0, 0, 0, 0.55) 64%, transparent 86%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 58% 64% at 50% 48%, black 40%, rgba(0, 0, 0, 0.55) 64%, transparent 86%)",
            }}
          />
        </div>
      ) : null}

      {/* Indicador discreto enquanto o .glb carrega (sem piscar foto antiga) */}
      {!webglFailed ? (
        <div
          aria-hidden={modelReady}
          className={cn(
            "pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2.5 transition-opacity duration-300",
            modelReady ? "opacity-0" : "opacity-100",
          )}
        >
          <span className="border-primary/40 border-t-primary size-5 animate-spin rounded-full border-2" />
          <span className="text-muted-foreground/70 font-mono text-[10px] tracking-[0.22em] uppercase">
            CARREGANDO 3D
          </span>
        </div>
      ) : null}

      {/* Palco WebGL Three.js 100% frameless (alpha: true) */}
      <div
        ref={canvasHostRef}
        className={cn(
          "relative z-10 h-full w-full cursor-grab overflow-hidden transition-opacity duration-500 active:cursor-grabbing",
          modelReady && !webglFailed ? "opacity-100" : "opacity-0",
        )}
        style={{ touchAction: expanded ? "none" : "pan-y" }}
      />
      {bottomFade ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-20"
          style={{
            background:
              "linear-gradient(to top, #0E0E10 12%, transparent 100%)",
          }}
        />
      ) : null}
    </div>
  );
}
