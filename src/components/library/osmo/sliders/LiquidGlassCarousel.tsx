"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import * as THREE from "three";
import { createRenderer, releaseRenderer } from "@/components/kit/webgl";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import CornerTicks from "@/components/kit/CornerTicks";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export interface LiquidGlassItem {
  image: string;
  title: string;
  subtitle?: string;
  alt?: string;
  href?: string;
}

export interface LiquidGlassCarouselProps {
  items?: LiquidGlassItem[];
  wheel?: "horizontal" | "all" | "off";
  lensColor?: string;
  className?: string;
}

const vertexShader = `
  varying vec2 vUv;
  void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const fragmentShader = `
  #define PI 3.14159265
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uTex;
  uniform vec2  uCenter;
  uniform float uSizeX;
  uniform float uSizeY;
  uniform float uAspect;
  uniform float uZoom;
  uniform float uDispersion;
  uniform float uGlow;
  uniform float uWhiteGlow;
  uniform float uNovaSize;
  uniform float uBlueRing;
  uniform float uRingRadius;
  uniform float uRingWidth;
  uniform float uShimmer;
  uniform float uShimmerFreq;
  uniform float uShimmerSpeed;
  uniform float uShimmerDepth;
  uniform float uTime;
  uniform float uRimStart;
  uniform float uRimTangential;
  uniform float uRimFreq1;
  uniform float uRimFreq2;
  uniform vec3  uBlueColor;
  uniform float uRimLine;
  uniform float uRimLinePos;
  uniform float uRimLineWidth;
  uniform float uVignette;
  uniform float uVignetteSize;
  uniform float uRotation;
  uniform int   uSamples;
  uniform float uInner;
  const int MAX_SAMPLES = 16;
  vec3 scene(vec2 at) { return texture2D(uTex, vec2((at.x - 0.5) * uInner + 0.5, at.y)).rgb; }
  vec3 discLens(vec2 center, float aspectCorrect, out float outA) {
    vec2 p = (vUv - center);
    p.x *= aspectCorrect;
    float ca = cos(uRotation), sa = sin(uRotation);
    p = mat2(ca, -sa, sa, ca) * p;
    vec2 halfSize = vec2(uSizeX, uSizeY);
    float dist = length(p / halfSize);
    outA = 0.0;
    float maskND = dist;
    if (maskND > 1.0) return vec3(0.0);
    float shapeND = clamp(maskND, 0.0, 1.0);
    float nd = clamp(dist, 0.0, 1.0);
    vec2  offset = vUv - center;
    vec2  radialDir = normalize(offset + 1e-6);
    vec2  tangentDir = vec2(-radialDir.y, radialDir.x);
    float angle = atan(p.y, p.x);
    float pull = uZoom * 0.30 * (nd * nd);
    float rimStrength = smoothstep(uRimStart, 1.0, nd);
    float fluidWave = sin(angle * uRimFreq1) * 0.55 + sin(angle * uRimFreq2) * 0.25;
    float rScreen = (uSizeX + uSizeY) * 0.5;
    vec2  rimOff = tangentDir * fluidWave * rimStrength * rScreen * uRimTangential;
    vec2 baseUV = center + offset * (1.0 - pull) + rimOff;
    float rimMask = smoothstep(0.55, 1.0, nd);
    vec2  dispDir = offset * uDispersion * 0.004 * rimMask;
    int N = uSamples;
    if (N < 2) N = 2;
    if (N > MAX_SAMPLES) N = MAX_SAMPLES;
    vec3 col = vec3(0.0);
    vec3 caW = vec3(0.0);
    for (int i = 0; i < MAX_SAMPLES; i++) {
      if (i >= N) break;
      float t = float(i) / float(N - 1);
      vec2 sUV = baseUV + dispDir * (t - 0.5);
      vec3 s = scene(sUV);
      vec3 w = vec3(
        exp(-pow((t - 0.00) / 0.38, 2.0)),
        exp(-pow((t - 0.50) / 0.38, 2.0)),
        exp(-pow((t - 1.00) / 0.38, 2.0))
      );
      col += s * w;
      caW += w;
    }
    col /= max(caW, vec3(0.001));
    col *= mix(0.91, 1.0, smoothstep(0.0, 0.38, shapeND));
    float r2 = shapeND * shapeND * 0.25;
    float gs = max(uNovaSize * uGlow * 0.003, 0.004);
    float nova = exp(-r2 / gs) + exp(-r2 / (gs * 7.0)) * 0.18;
    nova *= uWhiteGlow * (uGlow / 17.0) * 1.15;
    col += vec3(nova);
    float dC = shapeND * 0.5;
    float tR = clamp(uRingRadius, 0.1, 0.49);
    float rW = max(uRingWidth, 0.003);
    float ring = exp(-pow((dC - tR) / rW, 2.0));
    ring *= uBlueRing * (uGlow / 17.0) * 1.8;
    if (uShimmer > 0.5) ring *= sin(angle * uShimmerFreq + uTime * uShimmerSpeed) * uShimmerDepth + (1.0 - uShimmerDepth);
    float ringAura = exp(-pow((dC - tR) / (rW * 6.0), 2.0)) * 0.28 * uBlueRing * (uGlow / 17.0);
    col += uBlueColor * (ring + ringAura);
    col += vec3(exp(-pow((dC - uRimLinePos) / max(uRimLineWidth, 0.0001), 2.0)) * uRimLine);
    outA = smoothstep(1.0, 0.93, maskND);
    return col;
  }
  void main(){
    vec3 base = scene(vUv);
    vec3 outc = base;
    float a = 0.0;
    vec3 c = discLens(uCenter, uAspect, a);
    outc = mix(outc, c, a);
    if (uVignette > 0.001) {
      vec2 vc = vUv - 0.5;
      vc.x *= uAspect;
      float d = length(vc) / max(uVignetteSize, 0.0001);
      float vig = 1.0 - uVignette * smoothstep(0.5, 1.0, d);
      outc *= clamp(vig, 0.0, 1.0);
    }
    gl_FragColor = vec4(outc, 1.0);
    #include <colorspace_fragment>
  }
`;

const toColor = (css: string, fallback: string) => {
  const c = document.createElement("canvas");
  c.width = 1;
  c.height = 1;
  const ctx = c.getContext("2d");
  if (!ctx) return new THREE.Color(fallback);
  ctx.fillStyle = fallback;
  ctx.fillStyle = css;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);
};

const backgroundOf = (element: HTMLElement) => {
  let node: HTMLElement | null = element;
  while (node && node !== document.documentElement) {
    const color = getComputedStyle(node).backgroundColor;
    if (color && color !== "transparent" && color !== "rgba(0, 0, 0, 0)") return color;
    node = node.parentElement;
  }
  return "#f5f4f2";
};

const readRadiusPx = (element: HTMLElement, cssVar: string, fallbackPx: number) => {
  const raw = getComputedStyle(element).getPropertyValue(cssVar).trim();
  if (!raw) return fallbackPx;
  const probe = document.createElement("div");
  probe.style.cssText = `position:fixed;visibility:hidden;pointer-events:none;width:${raw}`;
  element.appendChild(probe);
  const px = probe.getBoundingClientRect().width;
  probe.remove();
  return px > 0 ? px : fallbackPx;
};

const Arrow = ({ flip }: { flip?: boolean }) => (
  <svg aria-hidden="true" viewBox="0 0 16 16" className={cn("size-[1rem]", flip && "rotate-180")} fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" />
  </svg>
);

const LiquidGlassCarousel = ({ items = [], wheel = "horizontal", lensColor, className }: LiquidGlassCarouselProps) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLElement | null)[]>([]);
  const goRef = useRef<(step: number) => void>(() => {});
  const [canvasOn, setCanvasOn] = useState(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const mount = canvasRef.current;
    if (!wrapper || !mount || !items.length) return;

    const sideRoom = 0.25;
    const panelHeight = 0.44;
    const panelGap = 32;
    const lensWidth = 1;
    const lensHeight = 0.6;
    const lensRotation = 90;
    const lensWidthNarrow = 1;
    const lensHeightNarrow = 0.7;
    const lensRotationNarrow = 90;
    const textureDetail = 1.5;
    const panelWidthMax = 0.78;
    const narrowBreakpoint = 768;
    const repeats = 4;
    const ease = 0.09;
    const wheelSpeed = 1.4;
    const dragSpeed = 1.6;
    const touchSpeed = 1;
    const touchEase = 0.22;
    const friction = 0.865;
    const snapIdle = 120;
    const snapEase = 0.05;
    const shrinkMax = 60;
    const shrinkAttack = 0.25;
    const shrinkDecay = 0.06;
    const clickSlop = 6;
    const touchClickSlop = 12;
    const flickIdle = 90;

    const setup = () => {
      const total = items.length;
      let W = Math.max(1, mount.clientWidth);
      let H = Math.max(1, mount.clientHeight);
      let narrow = W < narrowBreakpoint;
      let panelH = 0;
      const renderer = createRenderer({ antialias: true, alpha: false, canvas: mount });
      if (!renderer) return undefined;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(W, H, false);
      renderer.setClearColor(toColor(backgroundOf(wrapper), "#f5f4f2"), 1);
      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, -100, 100);
      camera.position.z = 10;
      const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
      const sources: { tex: THREE.Texture | null; aspect: number }[] = items.map(() => ({ tex: null, aspect: 1.4 }));
      const loader = new THREE.TextureLoader();
      loader.setCrossOrigin("anonymous");
      const radiusPx = readRadiusPx(wrapper, "--radius-image", 24);
      let disposed = false;
      let failedCount = 0;
      let loadedCount = 0;
      let raf = 0;
      let visible = true;

      const measurePanel = () => {
        let widest = 1;
        for (let i = 0; i < sources.length; i++) widest = Math.max(widest, sources[i].aspect);
        panelH = Math.min(H * panelHeight, (W * panelWidthMax) / widest);
      };
      measurePanel();

      const fitToPanel = (image: HTMLImageElement) => {
        const cap = Math.round(panelH * dpr * textureDetail);
        const height = image.naturalHeight || image.height;
        const width = image.naturalWidth || image.width;
        if (!height || !width) return image;
        const targetH = Math.min(height, cap);
        const targetW = Math.max(1, Math.round(width * (targetH / height)));
        const scaled = document.createElement("canvas");
        scaled.width = targetW;
        scaled.height = Math.max(1, targetH);
        const ctx = scaled.getContext("2d");
        if (!ctx) return image;
        const scaleRatio = targetH / Math.max(1, panelH);
        const r = Math.min(radiusPx * scaleRatio, scaled.width * 0.12, scaled.height * 0.12);
        if (typeof ctx.roundRect === "function" && r > 0) {
          ctx.beginPath();
          ctx.roundRect(0, 0, scaled.width, scaled.height, r);
          ctx.closePath();
          ctx.clip();
        }
        ctx.drawImage(image, 0, 0, scaled.width, scaled.height);
        return scaled;
      };

      const slotWidth = (index: number) => sources[index].aspect * panelH + panelGap;
      let offsets: number[] = [];
      let totalWidth = 0;
      const recomputeTotal = () => {
        offsets = [];
        let acc = 0;
        for (let i = 0; i < sources.length; i++) {
          offsets.push(acc);
          acc += slotWidth(i);
        }
        totalWidth = acc;
      };
      recomputeTotal();
      const slotCenter = (index: number) => offsets[index] + slotWidth(index) / 2 - panelGap / 2;
      const centerForIndex = (index: number) => {
        const loop = Math.floor(index / total);
        const s = ((index % total) + total) % total;
        return slotCenter(s) + loop * totalWidth;
      };
      const nearestIndex = (value: number) => {
        if (!totalWidth) return 0;
        let best = 0;
        let bestDist = Infinity;
        for (let i = 0; i < total; i++) {
          const center = slotCenter(i);
          const k = Math.round((value - center) / totalWidth);
          const dist = Math.abs(center + k * totalWidth - value);
          if (dist < bestDist) {
            bestDist = dist;
            best = i + k * total;
          }
        }
        return best;
      };
      const sourceIndex = (value: number) => ((nearestIndex(value) % total) + total) % total;

      let scroll = centerForIndex(0);
      let target = scroll;
      let userInteracted = false;
      let velocity = 0;
      let prevScroll = 0;
      let scrollEnergy = 0;
      let lastInput = performance.now();
      let snapped = false;
      let lastCenter = -1;

      items.forEach((item, i) => {
        loader.load(
          item.image,
          (tex) => {
            if (disposed) {
              tex.dispose();
              return;
            }
            const img = tex.image as HTMLImageElement;
            if (!img.naturalWidth || !img.naturalHeight) return;
            loadedCount += 1;
            sources[i].aspect = img.naturalWidth / img.naturalHeight;
            measurePanel();
            tex.image = fitToPanel(img) as HTMLImageElement;
            tex.minFilter = THREE.LinearMipmapLinearFilter;
            tex.magFilter = THREE.LinearFilter;
            tex.generateMipmaps = true;
            tex.anisotropy = maxAnisotropy;
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.needsUpdate = true;
            sources[i].tex = tex;
            recomputeTotal();
            if (!userInteracted) {
              scroll = centerForIndex(0);
              target = scroll;
            }
          },
          undefined,
          () => {
            if (disposed) return;
            failedCount += 1;
            if (failedCount >= total && loadedCount === 0) {
              visible = false;
              cancelAnimationFrame(raf);
              raf = 0;
              setCanvasOn(false);
            }
          },
        );
      });

      const placeholderColor = toColor(getComputedStyle(wrapper).getPropertyValue("--muted").trim() || "#ecebe7", "#ecebe7");
      const panelGeometry = new THREE.PlaneGeometry(1, 1);
      const pool: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; srcIndex: number; bound: boolean }[] = [];
      for (let r = 0; r < repeats; r++) {
        for (let i = 0; i < total; i++) {
          const mat = new THREE.MeshBasicMaterial({ color: placeholderColor, transparent: true });
          const mesh = new THREE.Mesh(panelGeometry, mat);
          mesh.visible = false;
          scene.add(mesh);
          pool.push({ mesh, mat, srcIndex: i, bound: false });
        }
      }

      const activeDpr = renderer.getPixelRatio() || 1;
      const bufferW = () => Math.max(1, Math.round(W * activeDpr));
      const bufferH = () => Math.max(1, Math.round(H * activeDpr));
      const wideW = () => bufferW() + 2 * Math.ceil(bufferW() * sideRoom);
      const rt = new THREE.WebGLRenderTarget(wideW(), bufferH());
      const widenCamera = () => {
        const reach = (W / 2) * (wideW() / bufferW());
        camera.left = -reach;
        camera.right = reach;
        camera.top = H / 2;
        camera.bottom = -H / 2;
        camera.updateProjectionMatrix();
      };
      widenCamera();
      const lensScene = new THREE.Scene();
      const lensCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const rawLens = lensColor ?? getComputedStyle(wrapper).getPropertyValue("--accent").trim();
      const ringColor = rawLens || "#c6f19d";
      const lensUniforms = {
        uTex: { value: rt.texture },
        uInner: { value: bufferW() / wideW() },
        uCenter: { value: new THREE.Vector2(0.5, 0.5) },
        uSizeX: { value: (narrow ? lensWidthNarrow : lensWidth) * (W / H) },
        uSizeY: { value: (narrow ? lensHeightNarrow : lensHeight) * (W / H) },
        uRotation: { value: ((narrow ? lensRotationNarrow : lensRotation) * Math.PI) / 180 },
        uAspect: { value: W / H },
        uZoom: { value: 0.4 },
        uDispersion: { value: 11 },
        uGlow: { value: 4 },
        uWhiteGlow: { value: 0.1 },
        uNovaSize: { value: 12 },
        uBlueRing: { value: 1 },
        uRingRadius: { value: 0.49 },
        uRingWidth: { value: 0.01 },
        uShimmer: { value: 1 },
        uShimmerFreq: { value: 12 },
        uShimmerSpeed: { value: 3.5 },
        uShimmerDepth: { value: 0.12 },
        uTime: { value: 0 },
        uRimStart: { value: 0.578 },
        uRimTangential: { value: 0.3 },
        uRimFreq1: { value: 2 },
        uRimFreq2: { value: 1 },
        uBlueColor: { value: toColor(ringColor, "#c6f19d") },
        uRimLine: { value: 1 },
        uRimLinePos: { value: 0.488 },
        uRimLineWidth: { value: 0.003 },
        uVignette: { value: 0 },
        uVignetteSize: { value: 0.3 },
        uSamples: { value: 16 },
      };
      const lensMat = new THREE.ShaderMaterial({ uniforms: lensUniforms, vertexShader, fragmentShader });
      const lensQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), lensMat);
      lensScene.add(lensQuad);

      const applyLook = () => {
        renderer.setClearColor(toColor(backgroundOf(wrapper), "#f5f4f2"), 1);
        const current = sourceIndex(scroll);
        measurePanel();
        recomputeTotal();
        scroll = centerForIndex(current);
        target = scroll;
        lensUniforms.uAspect.value = W / H;
        lensUniforms.uSizeX.value = (narrow ? lensWidthNarrow : lensWidth) * (W / H);
        lensUniforms.uSizeY.value = (narrow ? lensHeightNarrow : lensHeight) * (W / H);
        lensUniforms.uRotation.value = ((narrow ? lensRotationNarrow : lensRotation) * Math.PI) / 180;
      };

      type PanelRect = { left: number; right: number; top: number; bottom: number; poolIdx: number; srcIndex: number; centerX: number };
      let panelRects: PanelRect[] = [];
      let centeredPanel: { srcIndex: number; poolIdx: number } | null = null;
      const layout = () => {
        panelRects = [];
        centeredPanel = null;
        let centeredDist = Infinity;
        const half = W * (0.5 + sideRoom);
        pool.forEach((p, poolIdx) => {
          const rep = Math.floor(poolIdx / total);
          const i = p.srcIndex;
          const src = sources[i];
          let x = slotCenter(i) - scroll;
          x = ((x % totalWidth) + totalWidth) % totalWidth;
          x += (rep - Math.floor(repeats / 2)) * totalWidth;
          if (x > half + totalWidth) x -= totalWidth * repeats;
          const centerX = x;
          if (Math.abs(centerX) > half + slotWidth(i)) {
            p.mesh.visible = false;
            return;
          }
          const shrink = 1 - 0.25 * scrollEnergy;
          const h = panelH * shrink;
          const w = src.aspect * panelH * shrink;
          if (src.tex && !p.bound) {
            p.mat.map = src.tex;
            p.mat.color.set(0xffffff);
            p.mat.needsUpdate = true;
            p.bound = true;
          }
          p.mesh.visible = true;
          p.mesh.position.set(centerX, 0, 0);
          p.mesh.scale.set(w, h, 1);
          const sx = centerX + W / 2;
          const sy = H / 2;
          panelRects.push({ left: sx - w / 2, right: sx + w / 2, top: sy - h / 2, bottom: sy + h / 2, poolIdx, srcIndex: i, centerX });
          if (Math.abs(centerX) < centeredDist) {
            centeredDist = Math.abs(centerX);
            centeredPanel = { srcIndex: i, poolIdx };
          }
        });
      };

      const el = mount;
      el.style.touchAction = wheel === "all" ? "none" : "pan-y";
      const rectOf = (px: number, py: number) => {
        const bounds = el.getBoundingClientRect();
        const x = px - bounds.left;
        const y = py - bounds.top;
        for (let i = 0; i < panelRects.length; i++) {
          const r = panelRects[i];
          if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return r;
        }
        return null;
      };

      let dragging = false;
      let dragPointerId: number | null = null;
      let dragLastX = 0;
      let dragDist = 0;
      let dragVel = 0;
      let dragMoveT = 0;
      let suppressClick = false;
      let dragPointerType = "mouse";
      let lastPointerX = NaN;
      let lastPointerY = NaN;
      let pointerInside = false;
      let lastPointerType = "mouse";
      const setHover = (on: boolean) => {
        el.style.cursor = dragging ? "grabbing" : on ? "grab" : "";
      };
      const refreshHover = () => {
        if (!pointerInside || lastPointerType !== "mouse") return;
        if (!Number.isFinite(lastPointerX)) return;
        setHover(rectOf(lastPointerX, lastPointerY) !== null);
      };
      const onWheel = (e: WheelEvent) => {
        if (wheel === "off") return;
        const sideways = Math.abs(e.deltaX) > Math.abs(e.deltaY);
        if (wheel === "horizontal" && !sideways) return;
        e.preventDefault();
        userInteracted = true;
        target += (sideways ? e.deltaX : e.deltaY) * wheelSpeed;
        lastInput = performance.now();
        snapped = false;
      };
      const onPointerDown = (e: PointerEvent) => {
        suppressClick = false;
        if (dragging) return;
        if (e.button !== 0 && e.pointerType === "mouse") return;
        dragging = true;
        dragPointerId = e.pointerId;
        dragPointerType = e.pointerType || "mouse";
        try {
          el.setPointerCapture(e.pointerId);
        } catch {
          dragPointerId = e.pointerId;
        }
        dragLastX = e.clientX;
        lastPointerX = e.clientX;
        lastPointerY = e.clientY;
        dragDist = 0;
        dragVel = 0;
        dragMoveT = performance.now();
        setHover(false);
        velocity = 0;
        userInteracted = true;
        snapped = false;
        lastInput = dragMoveT;
      };
      const onPointerMove = (e: PointerEvent) => {
        if (dragging && e.pointerId === dragPointerId) {
          const sens = dragPointerType === "mouse" ? dragSpeed : touchSpeed;
          const dx = e.clientX - dragLastX;
          dragLastX = e.clientX;
          dragDist += Math.abs(dx);
          target -= dx * sens;
          dragVel = dragVel * 0.6 + -dx * sens * 0.4;
          dragMoveT = performance.now();
          lastInput = dragMoveT;
          snapped = false;
        }
        lastPointerX = e.clientX;
        lastPointerY = e.clientY;
        lastPointerType = e.pointerType || "mouse";
        pointerInside = true;
        if (e.pointerType !== "mouse") return;
        setHover(rectOf(e.clientX, e.clientY) !== null);
      };
      const onPointerUp = (e: PointerEvent) => {
        if (!dragging) return;
        if (dragPointerId !== null && e.pointerId !== dragPointerId) return;
        dragging = false;
        if (dragPointerId !== null) {
          if (el.hasPointerCapture(dragPointerId)) el.releasePointerCapture(dragPointerId);
          dragPointerId = null;
        }
        velocity = performance.now() - dragMoveT > flickIdle ? 0 : dragVel;
        dragVel = 0;
        lastInput = performance.now();
        snapped = false;
        suppressClick = dragDist > (dragPointerType === "mouse" ? clickSlop : touchClickSlop);
        if (dragPointerType === "mouse") setHover(rectOf(lastPointerX, lastPointerY) !== null);
        else setHover(false);
      };
      const onEnter = (e: PointerEvent) => {
        pointerInside = true;
        lastPointerType = e.pointerType || "mouse";
      };
      const onLeave = () => {
        pointerInside = false;
        setHover(false);
      };
      const followLink = (srcIndex: number, e: MouseEvent) => {
        const node = itemRefs.current[srcIndex];
        if (!(node instanceof HTMLAnchorElement) || !node.href) return;
        if (e.metaKey || e.ctrlKey || e.shiftKey || node.target === "_blank") {
          window.open(node.href, node.target || "_blank", "noopener");
          return;
        }
        node.click();
      };
      const onClick = (e: MouseEvent) => {
        if (suppressClick) {
          suppressClick = false;
          return;
        }
        const hit = rectOf(e.clientX, e.clientY);
        if (!hit) return;
        if (centeredPanel && hit.poolIdx === centeredPanel.poolIdx) {
          followLink(hit.srcIndex, e);
          return;
        }
        userInteracted = true;
        velocity = 0;
        target = centerForIndex(nearestIndex(scroll + hit.centerX));
        snapped = true;
        setHover(false);
      };

      goRef.current = (step) => {
        userInteracted = true;
        velocity = 0;
        target = centerForIndex(nearestIndex(target) + step);
        snapped = true;
      };

      el.addEventListener("wheel", onWheel, { passive: false });
      el.addEventListener("pointerdown", onPointerDown);
      el.addEventListener("pointermove", onPointerMove);
      el.addEventListener("pointerup", onPointerUp);
      el.addEventListener("pointercancel", onPointerUp);
      el.addEventListener("pointerenter", onEnter);
      el.addEventListener("pointerleave", onLeave);
      el.addEventListener("click", onClick);

      const tick = () => {
        if (!dragging) {
          target += velocity;
          velocity *= friction;
          if (Math.abs(velocity) < 0.05) velocity = 0;
          if (!snapped && performance.now() - lastInput > snapIdle) {
            target = centerForIndex(nearestIndex(scroll));
            snapped = true;
          }
        }
        const follow = dragging && dragPointerType !== "mouse" ? touchEase : snapped ? snapEase : ease;
        scroll += (target - scroll) * follow;
        const ci = sourceIndex(scroll);
        if (ci !== lastCenter) {
          lastCenter = ci;
          setActive(ci);
        }
        const rawSpeed = scroll - prevScroll;
        prevScroll = scroll;
        const norm = Math.min(1, Math.abs(rawSpeed) / Math.max(1, shrinkMax));
        const k = norm > scrollEnergy ? shrinkAttack : shrinkDecay;
        scrollEnergy += (norm - scrollEnergy) * k;
        layout();
        refreshHover();
        lensUniforms.uTime.value = performance.now() * 0.001;
        renderer.setRenderTarget(rt);
        renderer.render(scene, camera);
        renderer.setRenderTarget(null);
        renderer.render(lensScene, lensCam);
        raf = visible ? requestAnimationFrame(tick) : 0;
      };

      const viewObserver = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !raf) tick();
      });
      viewObserver.observe(mount);

      const onResize = () => {
        const nextW = mount.clientWidth;
        const nextH = mount.clientHeight;
        if (!nextW || !nextH) return;
        W = nextW;
        H = nextH;
        renderer.setSize(W, H, false);
        widenCamera();
        rt.setSize(wideW(), bufferH());
        lensUniforms.uInner.value = bufferW() / wideW();
        narrow = W < narrowBreakpoint;
        applyLook();
      };
      const resizeObserver = new ResizeObserver(onResize);
      resizeObserver.observe(mount);
      setCanvasOn(true);
      tick();

      return () => {
        disposed = true;
        cancelAnimationFrame(raf);
        resizeObserver.disconnect();
        viewObserver.disconnect();
        el.removeEventListener("wheel", onWheel);
        el.removeEventListener("pointerdown", onPointerDown);
        el.removeEventListener("pointermove", onPointerMove);
        el.removeEventListener("pointerup", onPointerUp);
        el.removeEventListener("pointercancel", onPointerUp);
        el.removeEventListener("pointerenter", onEnter);
        el.removeEventListener("pointerleave", onLeave);
        el.removeEventListener("click", onClick);
        el.style.cursor = "";
        releaseRenderer(renderer);
        rt.dispose();
        lensQuad.geometry.dispose();
        lensMat.dispose();
        panelGeometry.dispose();
        pool.forEach((p) => p.mat.dispose());
        sources.forEach((s) => s.tex?.dispose());
        setCanvasOn(false);
      };
    };

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => setup());
    return () => mm.revert();
  }, [items, wheel, lensColor]);

  useEffect(() => {
    const el = captionRef.current;
    if (!el || !canvasOn) return;
    const tween = gsap.fromTo(el, { yPercent: 25, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.45, ease: "power3.out" });
    return () => {
      tween.kill();
    };
  }, [active, canvasOn]);

  useEffect(() => {
    if (canvasOn || items.length <= 1) return;
    const strip = stripRef.current;
    if (!strip) return;

    let raf = 0;
    const syncActive = () => {
      raf = 0;
      if (strip.scrollLeft <= 1) {
        setActive((prev) => (prev === 0 ? prev : 0));
        return;
      }
      if (strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 1) {
        const last = items.length - 1;
        setActive((prev) => (prev === last ? prev : last));
        return;
      }
      const stripRect = strip.getBoundingClientRect();
      const center = stripRect.left + stripRect.width / 2;
      let nearest = 0;
      let bestDist = Infinity;
      for (let i = 0; i < items.length; i++) {
        const node = itemRefs.current[i];
        if (!node) continue;
        const rect = node.getBoundingClientRect();
        const dist = Math.abs(rect.left + rect.width / 2 - center);
        if (dist < bestDist) {
          bestDist = dist;
          nearest = i;
        }
      }
      setActive((prev) => (prev === nearest ? prev : nearest));
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(syncActive);
    };

    strip.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      strip.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [canvasOn, items.length]);

  const current = items[active] ?? items[0];

  const handleFallbackStep = (step: number) => {
    if (!items.length) return;
    const next = (active + step + items.length) % items.length;
    setActive(next);
    const node = itemRefs.current[next];
    node?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  };

  return (
    <div
      ref={wrapperRef}
      className={cn(
        "relative mx-[calc(50%-50vw+var(--sbw,0px)/2)] flex min-h-[clamp(30rem,76svh,50rem)] w-[calc(100vw-var(--sbw,0px))] max-w-none items-center justify-center overflow-clip bg-background text-foreground",
        className,
      )}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-[calc((100%-var(--container))/2)] inset-y-[clamp(0.5rem,1.5svh,1rem)] z-[2]">
        <CornerTicks />
      </div>

      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={cn(
          "absolute inset-0 block size-full select-none [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none]",
          !canvasOn && "invisible",
        )}
      />

      <div
        ref={stripRef}
        className={cn(
          "relative flex w-full snap-x snap-mandatory items-center justify-start gap-[var(--gap)] overflow-x-auto px-[calc((100%-var(--container))/2)] pt-[clamp(2rem,4svh,3rem)] pb-[clamp(5rem,8svh,6rem)]",
          canvasOn && "sr-only",
        )}
      >
        {items.map((item, i) => {
          const body = (
            <div className="flex flex-col gap-3">
              <div className="overflow-hidden rounded-[var(--radius-image)] bg-muted">
                <img
                  src={item.image}
                  alt={item.alt ?? item.title}
                  draggable={false}
                  loading="lazy"
                  decoding="async"
                  className="block h-[clamp(16rem,36svh,24rem)] w-auto object-cover"
                />
              </div>
              <div className="flex flex-col items-start gap-2">
                {item.subtitle && (
                  <p className="whitespace-nowrap rounded-[var(--radius)] bg-accent px-1.5 py-1 font-mono text-[length:var(--text-label)] uppercase leading-none text-accent-foreground">
                    {item.subtitle}
                  </p>
                )}
                <p className="font-[family-name:var(--font-heading)] text-[length:var(--text-body)] font-medium leading-[1.15] tracking-[-0.02em] text-foreground">
                  {item.title}
                </p>
              </div>
            </div>
          );
          return item.href ? (
            <a
              key={`${i}-${item.image}`}
              href={item.href}
              ref={(node) => {
                itemRefs.current[i] = node;
              }}
              className="flex-none snap-center"
            >
              {body}
            </a>
          ) : (
            <div
              key={`${i}-${item.image}`}
              ref={(node) => {
                itemRefs.current[i] = node;
              }}
              className="flex-none snap-center"
            >
              {body}
            </div>
          );
        })}
      </div>

      {canvasOn && current && (
        <>
          <div
            ref={captionRef}
            aria-live="polite"
            className="pointer-events-none absolute left-1/2 top-[clamp(2rem,8%,4.5rem)] z-[3] flex w-full max-w-[var(--container)] -translate-x-1/2 flex-col items-center gap-2.5 px-4 text-center"
          >
            {current.subtitle && (
              <p className="whitespace-nowrap rounded-[var(--radius)] bg-accent px-1.5 py-1 font-mono text-[length:var(--text-label)] uppercase leading-none text-accent-foreground">
                {current.subtitle}
              </p>
            )}
            <p className="text-balance font-[family-name:var(--font-heading)] text-[length:var(--text-body)] font-medium leading-[1.15] tracking-[-0.02em] text-foreground">
              {current.title}
            </p>
          </div>

          <div className="absolute bottom-[clamp(2rem,8%,4.5rem)] left-1/2 z-[3] flex -translate-x-1/2 items-center gap-3">
            <button
              type="button"
              aria-label="Previous slide"
              onClick={() => goRef.current(-1)}
              className="grid size-[2.5rem] cursor-pointer place-items-center rounded-full border border-foreground bg-background/85 text-foreground backdrop-blur-sm transition-[background-color,color] duration-300 hover:bg-foreground hover:text-background"
            >
              <Arrow flip />
            </button>
            <p className="min-w-[4.5em] text-center font-mono text-[length:var(--text-label)] uppercase leading-none tabular-nums text-muted-foreground">
              {`${String(active + 1).padStart(2, "0")} / ${String(items.length).padStart(2, "0")}`}
            </p>
            <button
              type="button"
              aria-label="Next slide"
              onClick={() => goRef.current(1)}
              className="grid size-[2.5rem] cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground transition-colors duration-300 hover:bg-accent hover:text-accent-foreground"
            >
              <Arrow />
            </button>
          </div>
        </>
      )}

      {!canvasOn && items.length > 1 && (
        <div className="absolute bottom-3 left-1/2 z-[3] flex -translate-x-1/2 items-center gap-3">
          <button
            type="button"
            aria-label="Previous slide"
            onClick={() => handleFallbackStep(-1)}
            className="grid size-[2.5rem] cursor-pointer place-items-center rounded-full border border-foreground bg-background/85 text-foreground transition-[background-color,color] duration-300 hover:bg-foreground hover:text-background"
          >
            <Arrow flip />
          </button>
          <p className="min-w-[4.5em] text-center font-mono text-[length:var(--text-label)] uppercase leading-none tabular-nums text-muted-foreground">
            {`${String(active + 1).padStart(2, "0")} / ${String(items.length).padStart(2, "0")}`}
          </p>
          <button
            type="button"
            aria-label="Next slide"
            onClick={() => handleFallbackStep(1)}
            className="grid size-[2.5rem] cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground transition-colors duration-300 hover:bg-accent hover:text-accent-foreground"
          >
            <Arrow />
          </button>
        </div>
      )}
    </div>
  );
};

export default LiquidGlassCarousel;
