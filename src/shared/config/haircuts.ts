export type HaircutMeshKey = "midFade" | "buzzCut" | "pompadour" | "mullet";

export interface HaircutStyle {
  readonly id: string;
  readonly code: string;
  readonly nome: string;
  readonly duracao: string;
  readonly preco: string;
  readonly categoria: string;
  readonly meshKey: HaircutMeshKey;
  readonly imageSrc: string;
  readonly modelSrc: string;
  readonly barber: string;
  readonly slots: readonly string[];
}

export const HAIRCUT_STYLES: readonly HaircutStyle[] = [
  {
    id: "mid-fade",
    code: "MOD. 01",
    nome: "Mid Fade Navalhado",
    duracao: "45 min",
    preco: "R$ 75,00",
    categoria: "Fade & Navalhado",
    meshKey: "midFade",
    imageSrc: "/images/haircuts/mid-fade.jpg",
    modelSrc: "/models/haircuts/mid-fade.glb",
    barber: "Arthur M.",
    slots: ["14:00", "15:15", "16:30", "17:45"],
  },
  {
    id: "buzz-cut",
    code: "MOD. 02",
    nome: "Buzz Cut Texturizado",
    duracao: "30 min",
    preco: "R$ 55,00",
    categoria: "Máquina & Acabamento",
    meshKey: "buzzCut",
    imageSrc: "/images/haircuts/buzz-cut.jpg",
    modelSrc: "/models/haircuts/buzz-cut.glb",
    barber: "Rafael V.",
    slots: ["13:30", "14:45", "16:00", "18:15"],
  },
  {
    id: "pompadour",
    code: "MOD. 03",
    nome: "Pompadour Clássico",
    duracao: "55 min",
    preco: "R$ 90,00",
    categoria: "Tesoura & Modelagem",
    meshKey: "pompadour",
    imageSrc: "/images/haircuts/pompadour.jpg",
    modelSrc: "/models/haircuts/pompadour.glb",
    barber: "Lucas S.",
    slots: ["14:15", "15:30", "17:00", "19:00"],
  },
  {
    id: "mullet",
    code: "MOD. 04",
    nome: "Mullet Contemporâneo",
    duracao: "50 min",
    preco: "R$ 85,00",
    categoria: "Visagismo & Taper",
    meshKey: "mullet",
    imageSrc: "/images/haircuts/mullet.jpg",
    modelSrc: "/models/haircuts/mullet.glb",
    barber: "Arthur M.",
    slots: ["13:45", "15:00", "16:45", "18:30"],
  },
];
