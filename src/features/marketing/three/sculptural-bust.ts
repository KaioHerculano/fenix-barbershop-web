import * as THREE from "three";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { HaircutMeshKey } from "@/shared/config/haircuts";

const mat = (color: string, roughness: number, metalness: number) =>
  new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    roughness,
    metalness,
  });

export function createSculpturalBust(): THREE.Group {
  const bustGroup = new THREE.Group();
  bustGroup.name = "sculptural-bust-base";
  const m = mat("#2A2A2F", 0.78, 0.12);

  const torsoGeo = new THREE.LatheGeometry(
    [
      [0, -1.12],
      [0.72, -1.12],
      [0.76, -0.96],
      [0.68, -0.78],
      [0.32, -0.58],
      [0.22, -0.44],
      [0.21, -0.22],
      [0, -0.22],
    ].map(([x, y]) => new THREE.Vector2(x, y)),
    48,
  );
  torsoGeo.scale(1.15, 1, 0.62);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.46, 48, 36), m);
  head.scale.set(0.88, 1.18, 0.96);
  head.position.set(0, 0.24, 0.02);

  const jaw = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.22, 0.34, 36),
    m,
  );
  jaw.scale.set(0.92, 1, 0.88);
  jaw.position.set(0, -0.04, 0.05);

  bustGroup.add(new THREE.Mesh(torsoGeo, m), head, jaw);
  return bustGroup;
}

function makeCrown(m: THREE.Material, r = 0.45, theta = Math.PI * 0.48) {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(r, 40, 28, 0, Math.PI * 2, 0, theta),
    m,
  );
  mesh.scale.set(0.9, 1.05, 0.98);
  mesh.position.set(0, 0.29, 0.02);
  return mesh;
}

export function createProceduralHairStyles(): Record<
  HaircutMeshKey,
  THREE.Group
> {
  const dark = mat("#1E1D20", 0.62, 0.16);
  const accent = mat("#4A3728", 0.62, 0.16);

  const midFade = new THREE.Group();
  const mfWave = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.16, 0.68),
    accent,
  );
  mfWave.position.set(0.02, 0.68, 0.07);
  mfWave.rotation.set(-0.14, 0, -0.08);
  midFade.add(makeCrown(dark), mfWave);

  const buzzCut = new THREE.Group();
  buzzCut.add(makeCrown(dark, 0.435, Math.PI * 0.52));

  const pompadour = new THREE.Group();
  const ppCrest = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.18, 0.42, 16, 24),
    accent,
  );
  ppCrest.rotation.set(Math.PI / 2.25, 0, 0);
  ppCrest.position.set(0, 0.69, 0.14);
  pompadour.add(makeCrown(dark, 0.445, Math.PI * 0.46), ppCrest);

  const mullet = new THREE.Group();
  const mlTail = new THREE.Mesh(
    new THREE.CylinderGeometry(0.27, 0.34, 0.56, 28, 1, false, 2.04, 2.2),
    accent,
  );
  mlTail.position.set(0, 0.08, -0.14);
  mlTail.rotation.x = 0.12;
  mullet.add(makeCrown(dark), mlTail);

  return { midFade, buzzCut, pompadour, mullet };
}

export async function tryLoadGlbModels(
  bustTarget: THREE.Group,
  hairTargets: Record<HaircutMeshKey, THREE.Group>,
): Promise<void> {
  if (typeof window === "undefined") return;
  const draco = new DRACOLoader().setDecoderPath("/draco/");
  const gltf = new GLTFLoader().setDRACOLoader(draco);
  const load = async (url: string): Promise<THREE.Group | null> => {
    try {
      const res = await fetch(url, { method: "HEAD" });
      return res.ok ? (await gltf.loadAsync(url)).scene : null;
    } catch {
      return null;
    }
  };
  try {
    const bustGlb = await load("/models/bust-base.glb");
    if (bustGlb) {
      disposeObject3D(bustTarget);
      bustTarget.clear();
      bustTarget.add(bustGlb);
    }
    await Promise.all(
      (Object.keys(hairTargets) as HaircutMeshKey[]).map(async (key) => {
        const hairGlb = await load(`/models/hair/${key}.glb`);
        if (hairGlb) {
          disposeObject3D(hairTargets[key]);
          hairTargets[key].clear();
          hairTargets[key].add(hairGlb);
        }
      }),
    );
  } finally {
    draco.dispose();
  }
}

export function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((node) => {
    if (node instanceof THREE.Mesh) {
      node.geometry.dispose();
      if (Array.isArray(node.material))
        node.material.forEach((m) => m.dispose());
      else if (node.material instanceof THREE.Material) node.material.dispose();
    }
  });
}
