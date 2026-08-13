'use client';

import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useReducedMotion } from 'framer-motion';
import * as THREE from 'three';
import { colors, motion as motionTokens } from '@/lib/tokens';
import { pingCurve } from '@/lib/easing';
import { createHeroArtworkCanvas } from '@/lib/heroArtwork';

/**
 * The signature interaction: the hero is fog-of-war until you explore it.
 *
 * An instanced hex grid starts at `void-900` with no emission. A ping — cursor
 * position on desktop, scroll position on mobile — ramps the nearest hexes to
 * `signal-amber` over 120ms, holds while the ping stays near, then decays back
 * to void over 600ms on cubic-bezier(0.22, 1, 0.36, 1). Lit hexes also reveal
 * the artwork buried underneath (lib/heroArtwork.ts), which fades out with them.
 *
 * Implementation notes:
 * - One InstancedMesh + one ShaderMaterial. Per-hex brightness rides in an
 *   instanced attribute, so lighting 350 hexes costs one buffer upload a frame,
 *   not 350 draw calls.
 * - The pointer is unprojected against the orthographic camera rather than
 *   raycast against the grid. With a camera aligned to the grid plane the two
 *   are mathematically identical, and this skips a 350-triangle raycast per
 *   pointer event.
 * - Reduced motion never mounts a listener or a frame loop at all — it renders
 *   one static, evenly-lit `fog-grey` frame and stops.
 */

const RISE_S = motionTokens.pingRise.duration / 1000;
const DECAY_S = motionTokens.pingDecay.duration / 1000;

/** Hexes across the viewport. Mobile is capped hard to protect mid-range phones. */
const COLS_DESKTOP = 22;
const COLS_MOBILE = 9;

const vertexShader = /* glsl */ `
  attribute float aLight;
  varying float vLight;
  varying vec2 vUv;
  uniform vec2 uGridSize;

  void main() {
    vLight = aLight;
    vec4 world = instanceMatrix * vec4(position, 1.0);
    // Map world position across the grid bounds to sample the buried artwork.
    vUv = world.xy / uGridSize + 0.5;
    gl_Position = projectionMatrix * modelViewMatrix * world;
  }
`;

const fragmentShader = /* glsl */ `
  precision mediump float;

  uniform sampler2D uArt;
  uniform vec3 uVoid;
  uniform vec3 uAmber;
  uniform vec3 uFog;
  uniform float uStatic;

  varying float vLight;
  varying vec2 vUv;

  void main() {
    float light = clamp(vLight, 0.0, 1.0);

    // A fully-lit hex lands exactly on signal-amber, not near it — the ping is
    // the one place that colour is allowed to appear, so it should be the
    // actual token value.
    vec3 col = mix(uVoid, uAmber, light);

    // The buried artwork, revealed only in proportion to the ping. Weighted
    // toward the top of the ramp so it surfaces on the hexes that are actually
    // lit rather than smearing faintly across the whole taper.
    vec3 art = texture2D(uArt, clamp(vUv, 0.0, 1.0)).rgb;
    col += art * light * light * 0.85;

    // prefers-reduced-motion: a static, evenly-lit grid carrying the same
    // information with no movement.
    col = mix(col, mix(uVoid, uFog, 0.26), uStatic);

    gl_FragColor = vec4(col, 1.0);
  }
`;

function HexGrid({ reduced }: { reduced: boolean }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const { viewport, gl } = useThree();

  /** Ping source in world space. Null when there is nothing pinging. */
  const ping = useRef<{ x: number; y: number } | null>(null);
  /** Latest pointer position in world space, written by the move listener. */
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const pointerInside = useRef(false);
  /** Mobile: hero scroll progress, 0 at top of hero, 1 when scrolled past. */
  const scrollProgress = useRef(0);
  /** Countdown to the next ambient pulse, in seconds. */
  const ambientTimer = useRef(0.6);

  const isMobile = viewport.width < 768;
  const cols = isMobile ? COLS_MOBILE : COLS_DESKTOP;

  const grid = useMemo(() => {
    // Flat-top hexes, matching the project tiles, footer mark and cursor
    // reticle. One hex orientation across the whole site — a grid rotated 30°
    // from every other hexagon on the page reads as two different motifs.
    // Flat-top geometry: width 2R, height √3R, columns 1.5R apart, odd columns
    // offset half a row down.
    const radius = viewport.width / (cols * 1.5);
    const stepX = 1.5 * radius;
    const stepY = Math.sqrt(3) * radius;
    const rows = Math.ceil(viewport.height / stepY) + 2;
    const columns = cols + 1;

    const positions: [number, number][] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < columns; c++) {
        positions.push([
          c * stepX - (viewport.width + stepX) / 2,
          (viewport.height + stepY) / 2 - (r * stepY + (c % 2) * (stepY / 2)),
        ]);
      }
    }

    // Centre-to-centre distance to any of the six neighbours.
    const neighbour = Math.sqrt(3) * radius;

    return {
      positions,
      radius,
      // The hex under the cursor lights fully; the taper runs out across the
      // immediate neighbour ring. Without the inner plateau the hex you are
      // actually on never reaches full amber and the ping reads as brown.
      pingInner: neighbour * 0.62,
      pingRadius: neighbour * 2.1,
      width: columns * stepX,
      height: rows * stepY,
    };
  }, [viewport.width, viewport.height, cols]);

  const count = grid.positions.length;

  const geometry = useMemo(() => {
    // 6-segment circle = hexagon, unrotated, which puts vertices left and right
    // and gives the flat top the rest of the site uses. 0.9 leaves the grid
    // seams visible so it reads as tiles, not a sheet.
    return new THREE.CircleGeometry(grid.radius * 0.9, 6);
  }, [grid.radius]);

  const artTexture = useMemo(() => {
    const canvas = createHeroArtworkCanvas();
    if (!canvas) return null;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  }, []);

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uArt: { value: artTexture },
        uVoid: { value: new THREE.Color(colors['void-900']) },
        uAmber: { value: new THREE.Color(colors['signal-amber']) },
        uFog: { value: new THREE.Color(colors['fog-grey']) },
        uStatic: { value: reduced ? 1 : 0 },
        uGridSize: { value: new THREE.Vector2(grid.width, grid.height) },
      },
    });
  }, [artTexture, reduced, grid.width, grid.height]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
      artTexture?.dispose();
    };
  }, [geometry, material, artTexture]);

  /** Per-hex animation state. */
  const state = useMemo(
    () => ({
      light: new Float32Array(count),
      peak: new Float32Array(count),
      decay: new Float32Array(count),
      attribute: new THREE.InstancedBufferAttribute(new Float32Array(count), 1),
    }),
    [count],
  );

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const matrix = new THREE.Matrix4();
    grid.positions.forEach(([x, y], i) => {
      matrix.makeTranslation(x, y, 0);
      mesh.setMatrixAt(i, matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.geometry.setAttribute('aLight', state.attribute);

    if (reduced) {
      // One static frame, then nothing. No listeners, no loop.
      state.attribute.needsUpdate = true;
    }
  }, [grid.positions, state, reduced]);

  // Desktop pointer tracking.
  //
  // Listens on the window and converts against the canvas rect rather than
  // using r3f's own pointer: the headline and scroll cue sit on top of the
  // canvas, and canvas-scoped events would go dead everywhere the copy
  // overlaps. The fog should reveal under the text too.
  useEffect(() => {
    if (reduced || isMobile) return;

    const onMove = (event: PointerEvent) => {
      const rect = gl.domElement.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / rect.width;
      const ny = (event.clientY - rect.top) / rect.height;

      if (nx < 0 || nx > 1 || ny < 0 || ny > 1) {
        pointerInside.current = false;
        ping.current = null;
        return;
      }

      pointerInside.current = true;
      pointer.current = {
        x: (nx - 0.5) * viewport.width,
        y: (0.5 - ny) * viewport.height,
      };
    };

    const onLeave = () => {
      pointerInside.current = false;
      ping.current = null;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [gl, reduced, isMobile, viewport.width, viewport.height]);

  // Mobile: scroll progress drives the ping instead of the pointer. Cheap
  // passive listener writing to a ref — no per-frame pointer math.
  useEffect(() => {
    if (reduced || !isMobile) return;
    const onScroll = () => {
      const heroHeight = window.innerHeight;
      scrollProgress.current = Math.min(window.scrollY / heroHeight, 1);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [reduced, isMobile]);

  useFrame((_, delta) => {
    if (reduced) return;

    const dt = Math.min(delta, 1 / 30);

    if (isMobile) {
      // The ping tracks the centre of the visible slice of the hero, so it
      // holds its place on screen while travelling down the grid — the map
      // moves past a fixed light rather than a light sliding off the map.
      // Hero height ≈ viewport height, so world y = -progress * gridHeight.
      // A slow lateral wander keeps it reading as something walking the map
      // rather than a bar sliding down it.
      // Biased right and below centre so the resting position at the top of
      // the page sits clear of the headline rather than directly behind it.
      const p = scrollProgress.current;
      ping.current =
        p >= 1
          ? null
          : {
              x: (0.2 + Math.sin(p * Math.PI * 1.6) * 0.16) * grid.width,
              y: -p * grid.height - grid.height * 0.14,
            };
    } else if (pointerInside.current) {
      ping.current = pointer.current;
    }

    const source = ping.current;
    const { light, peak, decay, attribute } = state;

    // Ambient pulses: every so often a random unlit hex flickers up and decays
    // on the same curve as a real ping. Without this the map is inert whenever
    // the pointer is still, and an inert map doesn't invite exploring. Kept
    // well below full brightness so it never competes with the actual ping.
    ambientTimer.current -= dt;
    if (ambientTimer.current <= 0) {
      ambientTimer.current = 0.25 + Math.random() * 0.55;
      const i = (Math.random() * count) | 0;
      if (light[i] < 0.2) {
        light[i] = 0.34;
        peak[i] = 0.34;
        decay[i] = 0;
      }
    }

    const values = attribute.array as Float32Array;
    const { pingRadius, pingInner } = grid;
    const taper = pingRadius - pingInner;

    for (let i = 0; i < count; i++) {
      let target = 0;
      if (source) {
        const [hx, hy] = grid.positions[i];
        const dx = hx - source.x;
        const dy = hy - source.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d <= pingInner) {
          target = 1;
        } else if (d < pingRadius) {
          const falloff = 1 - (d - pingInner) / taper;
          target = falloff * falloff; // tapers across the neighbour ring
        }
      }

      if (target >= light[i]) {
        // Rise: linear ramp to full over 120ms.
        light[i] = Math.min(target, light[i] + dt / RISE_S);
        peak[i] = light[i];
        decay[i] = 0;
      } else {
        // Decay: 600ms on the ping curve — fast fall, long settle.
        decay[i] += dt;
        const u = Math.min(decay[i] / DECAY_S, 1);
        light[i] = Math.max(target, peak[i] * (1 - pingCurve(u)));
      }

      values[i] = light[i];
    }

    attribute.needsUpdate = true;
  });

  return (
    <instancedMesh
      key={count}
      ref={meshRef}
      args={[geometry, material, count]}
      frustumCulled={false}
    />
  );
}

export default function HexMapScene() {
  const reduced = useReducedMotion() ?? false;

  return (
    <Canvas
      orthographic
      camera={{ position: [0, 0, 10], zoom: 1 }}
      // Cap DPR: the grid is flat colour, so past ~1.5x there is nothing to gain
      // and plenty of fill rate to lose on a phone.
      dpr={[1, 1.5]}
      gl={{ antialias: false, alpha: false }}
      // Reduced motion renders exactly one frame and then stops the loop.
      frameloop={reduced ? 'demand' : 'always'}
      style={{ position: 'absolute', inset: 0 }}
      aria-hidden="true"
    >
      <color attach="background" args={[colors['void-900']]} />
      <HexGrid reduced={reduced} />
    </Canvas>
  );
}
