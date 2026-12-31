import { useEffect, useRef } from "react";
import * as THREE from "three";

interface ParticleNameCanvasProps {
  reducedMotion: boolean;
}

const VERTEX_SHADER = `
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aAlpha;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    vAlpha = aAlpha;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = clamp(aSize * (31.0 / max(1.0, -mvPosition.z)), 1.6, 4.6);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const FRAGMENT_SHADER = `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.08, d);
    gl_FragColor = vec4(vColor, soft * vAlpha);
  }
`;

export function ParticleNameCanvas({ reducedMotion }: ParticleNameCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion) return;
    const container = containerRef.current;
    if (!container) return;

    const isMobile = window.innerWidth < 768;
    const targetCount = isMobile ? 9000 : 24000;

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 200);
    camera.position.z = isMobile ? 16 : 13.5;

    const renderer = new THREE.WebGLRenderer({
      antialias: false,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    // Sample bold sans-serif text offscreen into grain coordinates
    const sampleCanvas = document.createElement("canvas");
    const cw = 1280;
    const ch = 460;
    sampleCanvas.width = cw;
    sampleCanvas.height = ch;
    const ctx = sampleCanvas.getContext("2d");
    if (!ctx) {
      renderer.dispose();
      container.removeChild(renderer.domElement);
      return;
    }

    ctx.clearRect(0, 0, cw, ch);
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "900 132px 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif";
    ctx.fillText("S S MANIKANDA", cw / 2, ch * 0.36);
    ctx.font = "900 154px 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif";
    ctx.fillText("PRABU", cw / 2, ch * 0.69);

    const img = ctx.getImageData(0, 0, cw, ch).data;
    const rawPts: { x: number; y: number; nx: number }[] = [];
    const step = isMobile ? 3 : 2;
    for (let y = 0; y < ch; y += step) {
      for (let x = 0; x < cw; x += step) {
        const a = img[(y * cw + x) * 4 + 3];
        if (a > 128) {
          rawPts.push({ x, y, nx: x / cw });
        }
      }
    }

    // Shuffle and take exact grain count
    for (let i = rawPts.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      const tmp = rawPts[i];
      rawPts[i] = rawPts[j];
      rawPts[j] = tmp;
    }
    const count = Math.min(targetCount, rawPts.length);

    const positions = new Float32Array(count * 3);
    const home = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const alphas = new Float32Array(count);

    // Luminous Gold -> Rose-Pink -> Electric Lavender gradient
    const cGold = new THREE.Color("#FFE08A");
    const cPink = new THREE.Color("#FF70B8");
    const cLavender = new THREE.Color("#CFC0FF");
    const tmpColor = new THREE.Color();

    // Size particle text dynamically to fit cleanly inside the viewport frustum
    const vFovRad = (camera.fov * Math.PI) / 180;
    const visibleH = 2 * Math.tan(vFovRad / 2) * camera.position.z;
    const visibleW = visibleH * camera.aspect;
    const worldW = isMobile ? visibleW * 1.04 : Math.min(14.8, visibleW * 0.76);
    const worldH = worldW * (ch / cw);
    const yOffset = isMobile ? Math.min(3.15, visibleH * 0.25) : Math.min(1.55, visibleH * 0.16);

    for (let i = 0; i < count; i++) {
      const p = rawPts[i];
      const hx = (p.x / cw - 0.5) * worldW + (Math.random() - 0.5) * 0.025;
      const hy = -(p.y / ch - 0.5) * worldH + yOffset + (Math.random() - 0.5) * 0.025;
      const hz = (Math.random() - 0.5) * 0.25;

      home[i * 3] = hx;
      home[i * 3 + 1] = hy;
      home[i * 3 + 2] = hz;

      positions[i * 3] = hx;
      positions[i * 3 + 1] = hy;
      positions[i * 3 + 2] = hz;

      if (p.nx < 0.5) {
        tmpColor.copy(cGold).lerp(cPink, p.nx * 2);
      } else {
        tmpColor.copy(cPink).lerp(cLavender, (p.nx - 0.5) * 2);
      }
      // Subtle grain sparkle variation
      const jitter = 0.92 + Math.random() * 0.16;
      colors[i * 3] = Math.min(1, tmpColor.r * jitter);
      colors[i * 3 + 1] = Math.min(1, tmpColor.g * jitter);
      colors[i * 3 + 2] = Math.min(1, tmpColor.b * jitter);

      sizes[i] = isMobile ? 1.25 + Math.random() * 0.95 : 1.08 + Math.random() * 1.0;
      alphas[i] = 0.80 + Math.random() * 0.20;
    }

    const geometry = new THREE.BufferGeometry();
    const posAttr = new THREE.BufferAttribute(positions, 3);
    geometry.setAttribute("position", posAttr);
    geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute("aAlpha", new THREE.BufferAttribute(alphas, 1));

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    // Subtle floating ambient dust stars for cinematic depth
    const starCount = isMobile ? 60 : 130;
    const starPos = new Float32Array(starCount * 3);
    const starCol = new Float32Array(starCount * 3);
    const starSize = new Float32Array(starCount);
    const starAlpha = new Float32Array(starCount);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 28;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 16;
      starPos[i * 3 + 2] = -2 - Math.random() * 12;
      const pick = Math.random();
      const sc = pick < 0.45 ? cGold : pick < 0.75 ? cPink : cLavender;
      starCol[i * 3] = sc.r;
      starCol[i * 3 + 1] = sc.g;
      starCol[i * 3 + 2] = sc.b;
      starSize[i] = 0.8 + Math.random() * 1.6;
      starAlpha[i] = 0.16 + Math.random() * 0.34;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute("aColor", new THREE.BufferAttribute(starCol, 3));
    starGeo.setAttribute("aSize", new THREE.BufferAttribute(starSize, 1));
    starGeo.setAttribute("aAlpha", new THREE.BufferAttribute(starAlpha, 1));
    const stars = new THREE.Points(starGeo, material);
    scene.add(stars);

    // Cursor / touch tracking in world coordinates
    const pointer = new THREE.Vector2(9999, 9999);
    let pointerActive = false;
    let lastPX = 0;
    let lastPY = 0;
    let vxPointer = 0;
    let vyPointer = 0;

    const toWorld = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect();
      const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ndcY = -((clientY - rect.top) / rect.height) * 2 + 1;
      const vec = new THREE.Vector3(ndcX, ndcY, 0.5).unproject(camera);
      const dir = vec.sub(camera.position).normalize();
      const dist = -camera.position.z / dir.z;
      const pos = camera.position.clone().add(dir.multiplyScalar(dist));
      vxPointer = (pos.x - lastPX) * 0.55;
      vyPointer = (pos.y - lastPY) * 0.55;
      lastPX = pos.x;
      lastPY = pos.y;
      pointer.set(pos.x, pos.y);
      pointerActive = true;
    };

    const onPointerMove = (e: PointerEvent) => toWorld(e.clientX, e.clientY);
    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) toWorld(t.clientX, t.clientY);
    };
    const onPointerLeave = () => {
      pointerActive = false;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave);

    const onResize = () => {
      if (!container) return;
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    window.addEventListener("resize", onResize);

    const radius = isMobile ? 1.35 : 1.55;
    const radiusSq = radius * radius;
    let rafId = 0;
    let inView = true;

    const animate = () => {
      if (!inView) {
        rafId = 0;
        return;
      }
      rafId = window.requestAnimationFrame(animate);
      const px = pointer.x;
      const py = pointer.y;

      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        let x = positions[i3];
        let y = positions[i3 + 1];
        let z = positions[i3 + 2];

        let vx = vel[i3];
        let vy = vel[i3 + 1];
        let vz = vel[i3 + 2];

        // Spring pull gently back toward original letter grain
        vx += (home[i3] - x) * 0.022;
        vy += (home[i3 + 1] - y) * 0.022;
        vz += (home[i3 + 2] - z) * 0.024;

        // Sweep & swirl cloud near cursor / finger
        if (pointerActive) {
          const dx = x - px;
          const dy = y - py;
          const dSq = dx * dx + dy * dy;
          if (dSq < radiusSq && dSq > 0.0001) {
            const d = Math.sqrt(dSq);
            const falloff = 1 - d / radius;
            const force = falloff * falloff * 0.24;
            const nx = dx / d;
            const ny = dy / d;
            // Radial push + tangential swirl + trailing cursor velocity
            vx += nx * force - ny * force * 0.85 + vxPointer * falloff * 0.08;
            vy += ny * force + nx * force * 0.85 + vyPointer * falloff * 0.08;
            vz += (Math.sin(i * 0.37) * 0.14) * falloff;
          }
        }

        // Smooth damping so displaced grains trail and drift back gracefully
        vx *= 0.9;
        vy *= 0.9;
        vz *= 0.9;

        x += vx;
        y += vy;
        z += vz;

        positions[i3] = x;
        positions[i3 + 1] = y;
        positions[i3 + 2] = z;

        vel[i3] = vx;
        vel[i3 + 1] = vy;
        vel[i3 + 2] = vz;
      }

      vxPointer *= 0.85;
      vyPointer *= 0.85;
      posAttr.needsUpdate = true;
      stars.rotation.z += 0.00025;
      stars.position.y = Math.sin(performance.now() * 0.0004) * 0.25;
      renderer.render(scene, camera);
    };

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0].isIntersecting;
        if (inView && !rafId) {
          rafId = window.requestAnimationFrame(animate);
        }
      },
      { threshold: 0 }
    );
    io.observe(container);

    return () => {
      io.disconnect();
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("resize", onResize);
      geometry.dispose();
      starGeo.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion]);

  if (reducedMotion) {
    return (
      <div className="flex w-full items-center justify-center py-6 text-center">
        <span
          className="font-sans text-[clamp(2.4rem,7vw,5.4rem)] font-black uppercase leading-[0.98] tracking-[0.04em]"
          style={{
            background: "linear-gradient(90deg, #F4C46B 0%, #F472B6 50%, #C4B5FD 100%)",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
          }}
        >
          S S MANIKANDA
          <span className="block">PRABU</span>
        </span>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed-none absolute inset-0 z-[5] h-full w-full"
    />
  );
}
