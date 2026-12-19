import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { X, Atom, RotateCcw, Search, ZoomIn } from "lucide-react";

interface ElementDef {
  z: number;
  sym: string;
  name: string;
  mass: string;
  cat: string;
  col: number; // 1..18
  row: number; // 1..9 (8=lanthanides, 9=actinides)
  color: number;
  image: string;
}

const CAT_COLORS: Record<string, number> = {
  "Nonmetal": 0x38bdf8,
  "Noble Gas": 0xa855f7,
  "Alkali Metal": 0xf43f5e,
  "Alkaline Earth": 0xf97316,
  "Metalloid": 0x10b981,
  "Post-Transition": 0x14b8a6,
  "Transition Metal": 0x3b82f6,
  "Lanthanide": 0xec4899,
  "Actinide": 0xeab308,
};

// Compact 118-element dataset: [z, sym, name, mass, cat, row, col]
const RAW_ELEMENTS: [number, string, string, string, string, number, number][] = [
  [1,"H","Hydrogen","1.008","Nonmetal",1,1],[2,"He","Helium","4.0026","Noble Gas",1,18],
  [3,"Li","Lithium","6.94","Alkali Metal",2,1],[4,"Be","Beryllium","9.0122","Alkaline Earth",2,2],
  [5,"B","Boron","10.81","Metalloid",2,13],[6,"C","Carbon","12.011","Nonmetal",2,14],
  [7,"N","Nitrogen","14.007","Nonmetal",2,15],[8,"O","Oxygen","15.999","Nonmetal",2,16],
  [9,"F","Fluorine","18.998","Nonmetal",2,17],[10,"Ne","Neon","20.180","Noble Gas",2,18],
  [11,"Na","Sodium","22.990","Alkali Metal",3,1],[12,"Mg","Magnesium","24.305","Alkaline Earth",3,2],
  [13,"Al","Aluminium","26.982","Post-Transition",3,13],[14,"Si","Silicon","28.085","Metalloid",3,14],
  [15,"P","Phosphorus","30.974","Nonmetal",3,15],[16,"S","Sulfur","32.06","Nonmetal",3,16],
  [17,"Cl","Chlorine","35.45","Nonmetal",3,17],[18,"Ar","Argon","39.948","Noble Gas",3,18],
  [19,"K","Potassium","39.098","Alkali Metal",4,1],[20,"Ca","Calcium","40.078","Alkaline Earth",4,2],
  [21,"Sc","Scandium","44.956","Transition Metal",4,3],[22,"Ti","Titanium","47.867","Transition Metal",4,4],
  [23,"V","Vanadium","50.942","Transition Metal",4,5],[24,"Cr","Chromium","51.996","Transition Metal",4,6],
  [25,"Mn","Manganese","54.938","Transition Metal",4,7],[26,"Fe","Iron","55.845","Transition Metal",4,8],
  [27,"Co","Cobalt","58.933","Transition Metal",4,9],[28,"Ni","Nickel","58.693","Transition Metal",4,10],
  [29,"Cu","Copper","63.546","Transition Metal",4,11],[30,"Zn","Zinc","65.38","Transition Metal",4,12],
  [31,"Ga","Gallium","69.723","Post-Transition",4,13],[32,"Ge","Germanium","72.630","Metalloid",4,14],
  [33,"As","Arsenic","74.922","Metalloid",4,15],[34,"Se","Selenium","78.971","Nonmetal",4,16],
  [35,"Br","Bromine","79.904","Nonmetal",4,17],[36,"Kr","Krypton","83.798","Noble Gas",4,18],
  [37,"Rb","Rubidium","85.468","Alkali Metal",5,1],[38,"Sr","Strontium","87.62","Alkaline Earth",5,2],
  [39,"Y","Yttrium","88.906","Transition Metal",5,3],[40,"Zr","Zirconium","91.224","Transition Metal",5,4],
  [41,"Nb","Niobium","92.906","Transition Metal",5,5],[42,"Mo","Molybdenum","95.95","Transition Metal",5,6],
  [43,"Tc","Technetium","98","Transition Metal",5,7],[44,"Ru","Ruthenium","101.07","Transition Metal",5,8],
  [45,"Rh","Rhodium","102.91","Transition Metal",5,9],[46,"Pd","Palladium","106.42","Transition Metal",5,10],
  [47,"Ag","Silver","107.87","Transition Metal",5,11],[48,"Cd","Cadmium","112.41","Transition Metal",5,12],
  [49,"In","Indium","114.82","Post-Transition",5,13],[50,"Sn","Tin","118.71","Post-Transition",5,14],
  [51,"Sb","Antimony","121.76","Metalloid",5,15],[52,"Te","Tellurium","127.60","Metalloid",5,16],
  [53,"I","Iodine","126.90","Nonmetal",5,17],[54,"Xe","Xenon","131.29","Noble Gas",5,18],
  [55,"Cs","Cesium","132.91","Alkali Metal",6,1],[56,"Ba","Barium","137.33","Alkaline Earth",6,2],
  [57,"La","Lanthanum","138.91","Lanthanide",8,3],[58,"Ce","Cerium","140.12","Lanthanide",8,4],
  [59,"Pr","Praseodymium","140.91","Lanthanide",8,5],[60,"Nd","Neodymium","144.24","Lanthanide",8,6],
  [61,"Pm","Promethium","145","Lanthanide",8,7],[62,"Sm","Samarium","150.36","Lanthanide",8,8],
  [63,"Eu","Europium","151.96","Lanthanide",8,9],[64,"Gd","Gadolinium","157.25","Lanthanide",8,10],
  [65,"Tb","Terbium","158.93","Lanthanide",8,11],[66,"Dy","Dysprosium","162.50","Lanthanide",8,12],
  [67,"Ho","Holmium","164.93","Lanthanide",8,13],[68,"Er","Erbium","167.26","Lanthanide",8,14],
  [69,"Tm","Thulium","168.93","Lanthanide",8,15],[70,"Yb","Ytterbium","173.05","Lanthanide",8,16],
  [71,"Lu","Lutetium","174.97","Lanthanide",8,17],
  [72,"Hf","Hafnium","178.49","Transition Metal",6,4],[73,"Ta","Tantalum","180.95","Transition Metal",6,5],
  [74,"W","Tungsten","183.84","Transition Metal",6,6],[75,"Re","Rhenium","186.21","Transition Metal",6,7],
  [76,"Os","Osmium","190.23","Transition Metal",6,8],[77,"Ir","Iridium","192.22","Transition Metal",6,9],
  [78,"Pt","Platinum","195.08","Transition Metal",6,10],[79,"Au","Gold","196.97","Transition Metal",6,11],
  [80,"Hg","Mercury","200.59","Transition Metal",6,12],[81,"Tl","Thallium","204.38","Post-Transition",6,13],
  [82,"Pb","Lead","207.2","Post-Transition",6,14],[83,"Bi","Bismuth","208.98","Post-Transition",6,15],
  [84,"Po","Polonium","209","Metalloid",6,16],[85,"At","Astatine","210","Metalloid",6,17],
  [86,"Rn","Radon","222","Noble Gas",6,18],
  [87,"Fr","Francium","223","Alkali Metal",7,1],[88,"Ra","Radium","226","Alkaline Earth",7,2],
  [89,"Ac","Actinium","227","Actinide",9,3],[90,"Th","Thorium","232.04","Actinide",9,4],
  [91,"Pa","Protactinium","231.04","Actinide",9,5],[92,"U","Uranium","238.03","Actinide",9,6],
  [93,"Np","Neptunium","237","Actinide",9,7],[94,"Pu","Plutonium","244","Actinide",9,8],
  [95,"Am","Americium","243","Actinide",9,9],[96,"Cm","Curium","247","Actinide",9,10],
  [97,"Bk","Berkelium","247","Actinide",9,11],[98,"Cf","Californium","251","Actinide",9,12],
  [99,"Es","Einsteinium","252","Actinide",9,13],[100,"Fm","Fermium","257","Actinide",9,14],
  [101,"Md","Mendelevium","258","Actinide",9,15],[102,"No","Nobelium","259","Actinide",9,16],
  [103,"Lr","Lawrencium","266","Actinide",9,17],
  [104,"Rf","Rutherfordium","267","Transition Metal",7,4],[105,"Db","Dubnium","268","Transition Metal",7,5],
  [106,"Sg","Seaborgium","269","Transition Metal",7,6],[107,"Bh","Bohrium","270","Transition Metal",7,7],
  [108,"Hs","Hassium","277","Transition Metal",7,8],[109,"Mt","Meitnerium","278","Transition Metal",7,9],
  [110,"Ds","Darmstadtium","281","Transition Metal",7,10],[111,"Rg","Roentgenium","282","Transition Metal",7,11],
  [112,"Cn","Copernicium","285","Transition Metal",7,12],[113,"Nh","Nihonium","286","Post-Transition",7,13],
  [114,"Fl","Flerovium","289","Post-Transition",7,14],[115,"Mc","Moscovium","290","Post-Transition",7,15],
  [116,"Lv","Livermorium","293","Post-Transition",7,16],[117,"Ts","Tennessine","294","Metalloid",7,17],
  [118,"Og","Oganesson","294","Noble Gas",7,18],
];

const ELEMENTS: ElementDef[] = RAW_ELEMENTS.map(([z, sym, name, mass, cat, row, col]) => ({
  z,
  sym,
  name,
  mass,
  cat,
  row,
  col,
  color: CAT_COLORS[cat] || 0x64748b,
  image: `/images/elements/${name.toLowerCase().replace(/[^a-z]/g, "")}.png`,
}));

function getPhysicalForm(el: ElementDef): { state: "Gas" | "Liquid" | "Solid"; detail: string } {
  const gases = new Set([1, 2, 7, 8, 9, 10, 17, 18, 36, 54, 86, 118]);
  if (el.z === 35) return { state: "Liquid", detail: "Red-brown volatile liquid at room temp" };
  if (el.z === 80) return { state: "Liquid", detail: "Dense silvery-white liquid metal" };
  if (gases.has(el.z)) return { state: "Gas", detail: "Colorless or pale gas at room temp" };
  if (el.cat.includes("Metal") || el.cat === "Lanthanide" || el.cat === "Actinide") {
    return { state: "Solid", detail: "Lustrous metallic solid" };
  }
  if (el.cat === "Metalloid") return { state: "Solid", detail: "Brittle crystalline semiconductor solid" };
  return { state: "Solid", detail: "Non-metallic crystalline/powdery solid" };
}

function makeTileTexture(el: ElementDef): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 296;
  const ctx = c.getContext("2d")!;
  const hex = `#${el.color.toString(16).padStart(6, "0")}`;
  ctx.fillStyle = hex;
  ctx.fillRect(0, 0, 256, 296);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(6, 6, 244, 284);
  ctx.fillStyle = hex;
  ctx.globalAlpha = 0.12;
  ctx.fillRect(6, 6, 244, 284);
  ctx.globalAlpha = 1;
  ctx.fillRect(6, 6, 244, 20);

  ctx.fillStyle = "#334155";
  ctx.font = "800 36px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(String(el.z), 20, 64);

  ctx.fillStyle = "#0f172a";
  ctx.font = "900 92px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(el.sym, 128, 174);

  ctx.fillStyle = "#0f172a";
  ctx.font = "700 28px system-ui, sans-serif";
  ctx.fillText(el.name.slice(0, 12), 128, 244);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export const PeriodicTable3DModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<ElementDef>(ELEMENTS[5]); // Carbon default
  const [search, setSearch] = useState("");
  const [activeCat, setActiveCat] = useState<string>("All");
  const [zoomedImg, setZoomedImg] = useState(false);
  const orbitRef = useRef({ yaw: 0, pitch: 0.12, dist: 18 });
  const meshesRef = useRef<THREE.Mesh[]>([]);

  useEffect(() => {
    meshesRef.current.forEach((mesh) => {
      const el = mesh.userData.element as ElementDef | undefined;
      if (!el) return;
      const matchesCat = activeCat === "All" || el.cat === activeCat;
      const isSel = selected.z === el.z;
      mesh.position.z = isSel ? 0.55 : matchesCat && activeCat !== "All" ? 0.35 : activeCat === "All" ? 0 : -0.18;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((m) => {
        if (m instanceof THREE.MeshPhysicalMaterial) {
          m.opacity = isSel ? 1 : matchesCat ? 0.96 : 0.18;
        }
      });
    });
  }, [activeCat, selected]);

  const handleSearchSelect = (query: string) => {
    setSearch(query);
    const q = query.trim().toLowerCase();
    if (!q) return;
    const match = ELEMENTS.find(
      (e) => e.name.toLowerCase().startsWith(q) || e.sym.toLowerCase() === q || String(e.z) === q
    );
    if (match) setSelected(match);
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const w = container.clientWidth || 900;
    const h = container.clientHeight || 540;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf8fafc);

    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
    const getDefaultDist = (width: number) => (width < 520 ? 30 : width < 820 ? 23 : 18);
    orbitRef.current.dist = getDefaultDist(w);
    scene.add(new THREE.HemisphereLight(0xffffff, 0xe2e8f0, 1.1));
    const dir = new THREE.DirectionalLight(0xffffff, 0.9);
    dir.position.set(5, 10, 12);
    scene.add(dir);

    const tableGroup = new THREE.Group();
    scene.add(tableGroup);

    const tileGeo = new THREE.BoxGeometry(0.88, 1.02, 0.16);
    const textures: THREE.CanvasTexture[] = [];
    const meshes: THREE.Mesh[] = [];

    ELEMENTS.forEach((el) => {
      const tex = makeTileTexture(el);
      textures.push(tex);
      const sideMat = new THREE.MeshPhysicalMaterial({
        color: el.color,
        roughness: 0.15,
        metalness: 0.1,
        clearcoat: 0.8,
        transparent: true,
        opacity: 0.85,
      });
      const frontMat = new THREE.MeshPhysicalMaterial({
        map: tex,
        roughness: 0.18,
        clearcoat: 0.7,
        transparent: true,
        opacity: 0.96,
      });
      const mesh = new THREE.Mesh(tileGeo, [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat]);
      const x = (el.col - 9.5) * 0.98;
      const y = (5 - el.row - (el.row >= 8 ? 0.45 : 0)) * 1.12;
      mesh.position.set(x, y, 0);
      mesh.userData.element = el;
      tableGroup.add(mesh);
      meshes.push(mesh);
    });
    meshesRef.current = meshes;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let dragging = false;
    let moved = false;
    let lx = 0;
    let ly = 0;

    const dom = renderer.domElement;
    dom.style.cursor = "grab";

    const onDown = (e: PointerEvent) => {
      dragging = true;
      moved = false;
      lx = e.clientX;
      ly = e.clientY;
      dom.style.cursor = "grabbing";
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lx;
      const dy = e.clientY - ly;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) moved = true;
      lx = e.clientX;
      ly = e.clientY;
      orbitRef.current.yaw = Math.max(-0.9, Math.min(0.9, orbitRef.current.yaw - dx * 0.005));
      orbitRef.current.pitch = Math.max(-0.5, Math.min(0.6, orbitRef.current.pitch + dy * 0.005));
    };
    const onUp = (e: PointerEvent) => {
      dragging = false;
      dom.style.cursor = "grab";
      if (moved) return;
      const rect = dom.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(meshes, false);
      if (hits.length > 0) {
        const el = hits[0].object.userData.element as ElementDef | undefined;
        if (el) setSelected(el);
      }
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      orbitRef.current.dist = Math.max(8, Math.min(28, orbitRef.current.dist + e.deltaY * 0.01));
    };

    const handleResize = () => {
      const nw = container.clientWidth || 900;
      const nh = container.clientHeight || 540;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
      orbitRef.current.dist = getDefaultDist(nw);
    };

    dom.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    dom.addEventListener("wheel", onWheel, { passive: false });
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    let raf = 0;
    const animate = () => {
      raf = requestAnimationFrame(animate);
      const { yaw, pitch, dist } = orbitRef.current;
      camera.position.set(
        dist * Math.sin(yaw) * Math.cos(pitch),
        dist * Math.sin(pitch),
        dist * Math.cos(yaw) * Math.cos(pitch)
      );
      camera.lookAt(0, -0.4, 0);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      dom.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      dom.removeEventListener("wheel", onWheel);
      ro.disconnect();
      tileGeo.dispose();
      textures.forEach((t) => t.dispose());
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-md flex items-center justify-center p-2 sm:p-6">
      <div className="relative w-full max-w-6xl h-[92dvh] sm:h-[86vh] rounded-2xl sm:rounded-3xl bg-white/75 backdrop-blur-2xl border border-white/70 shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-3 bg-white/80 backdrop-blur-xl border-b border-slate-200/80">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-600 to-cyan-500 flex items-center justify-center text-white shadow-sm">
              <Atom className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-display font-extrabold text-slate-900 leading-tight">
                3D Interactive Periodic Table
              </h2>
              <p className="hidden sm:block text-[11px] text-slate-500 font-semibold">
                Drag to rotate • Scroll to zoom • Click any element
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => handleSearchSelect(e.target.value)}
                placeholder="Find element (Au, 79...)"
                className="w-36 sm:w-48 pl-8 pr-3 py-1.5 rounded-xl bg-slate-100/90 border border-slate-200 text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>
            <button
              onClick={() => {
                orbitRef.current = { yaw: 0, pitch: 0.12, dist: 18 };
              }}
              className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl bg-slate-100 hover:bg-rose-500 text-slate-700 hover:text-white cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Category Color Legend Strip */}
        <div className="shrink-0 px-4 sm:px-6 py-2 bg-white/65 border-b border-slate-200/70 flex items-center gap-1.5 overflow-x-auto">
          {["All", ...Object.keys(CAT_COLORS)].map((cat) => {
            const hex = cat === "All" ? "#475569" : `#${CAT_COLORS[cat].toString(16).padStart(6, "0")}`;
            const isActive = activeCat === cat;
            return (
              <button
                key={cat}
                onClick={() => {
                  setActiveCat(cat);
                  if (cat !== "All") {
                    const first = ELEMENTS.find((e) => e.cat === cat);
                    if (first) setSelected(first);
                  }
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap border cursor-pointer transition-all ${
                  isActive
                    ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                    : "bg-white/90 text-slate-700 border-slate-200 hover:bg-slate-50"
                }`}
              >
                <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: hex }} />
                <span>{cat}</span>
              </button>
            );
          })}
        </div>

        {/* 3D Canvas */}
        <div className="relative flex-1 overflow-hidden bg-slate-50 min-h-0">
          <div ref={mountRef} className="w-full h-full touch-none" />
        </div>

        {/* Dedicated Non-Overlapping Selected Element Info Bar */}
        <div className="shrink-0 bg-white/92 backdrop-blur-xl border-t border-slate-200 px-4 sm:px-6 py-3.5 text-slate-900 flex flex-wrap sm:flex-nowrap items-center gap-4">
          <button
            type="button"
            onClick={() => setZoomedImg(true)}
            title="Click to enlarge specimen"
            className="relative group w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-slate-50 border border-slate-200 p-1 shrink-0 shadow-xs cursor-pointer overflow-hidden"
          >
            <img
              src={selected.image}
              alt={`${selected.name} (${selected.sym})`}
              className="w-full h-full object-contain transition-transform duration-200 group-hover:scale-105"
            />
            <span className="absolute bottom-1 right-1 p-1 rounded-lg bg-slate-900/70 text-white opacity-0 group-hover:opacity-100 transition-opacity">
              <ZoomIn className="w-3 h-3" />
            </span>
          </button>
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="text-xs font-black px-2.5 py-0.5 rounded-lg text-white shadow-xs"
                style={{ backgroundColor: `#${selected.color.toString(16).padStart(6, "0")}` }}
              >
                #{selected.z} • {selected.sym}
              </span>
              <h3 className="text-base sm:text-lg font-display font-extrabold truncate">{selected.name}</h3>
              <span className="px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-[11px] font-extrabold text-slate-700">
                {getPhysicalForm(selected).state}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-[11px] font-extrabold text-indigo-700">
                {selected.cat}
              </span>
            </div>
            <p className="text-xs text-slate-600 font-medium">
              <strong className="text-slate-800">Appearance:</strong> {getPhysicalForm(selected).detail}
            </p>
            <p className="text-xs text-slate-500 font-semibold">
              <strong className="text-slate-700">Atomic Mass:</strong> {selected.mass} u
            </p>
          </div>
        </div>

        {/* Enlarged Specimen Lightbox */}
        {zoomedImg && (
          <div
            onClick={() => setZoomedImg(false)}
            className="fixed inset-0 z-[60] bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-6 cursor-pointer"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-md w-full rounded-3xl bg-white p-5 shadow-2xl border border-slate-200 text-center space-y-3"
            >
              <button
                onClick={() => setZoomedImg(false)}
                className="absolute top-3 right-3 p-1.5 rounded-xl bg-slate-100 hover:bg-rose-500 text-slate-700 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <img
                src={selected.image}
                alt={`${selected.name} (${selected.sym})`}
                className="w-64 h-64 mx-auto object-contain rounded-2xl bg-slate-50 border border-slate-200 p-2"
              />
              <div>
                <h3 className="text-lg font-display font-extrabold text-slate-900">
                  #{selected.z} {selected.name} ({selected.sym})
                </h3>
                <p className="text-xs font-bold text-indigo-600">{selected.cat} • {getPhysicalForm(selected).state}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
