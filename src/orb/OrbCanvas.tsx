"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { reportContextLost } from "./mode";
import { orbFragment, orbVertex } from "./shaders/orb.frag";
import { orb } from "./store";
import { currentTarget } from "./target";
import type { RGB } from "./types";

export const BASE_COLOR: RGB = [0x8f / 255, 0xb8 / 255, 1];

/** Exponential easing toward a target, independent of frame rate. */
const damp = (from: number, to: number, rate: number, dt: number) =>
  to + (from - to) * Math.exp(-rate * dt);

const RATE = 6;
/** How far the orb leans toward the pointer, as a fraction of the viewport. */
const LEAN = 0.03;

function makeUniforms() {
  return {
    uRes: { value: new THREE.Vector2(1, 1) },
    uTime: { value: 0 },
    uCenter: { value: new THREE.Vector2() },
    uRadius: { value: 1 },
    uBase: { value: new THREE.Vector3(...BASE_COLOR) },
    uAccents: {
      value: [0, 1, 2, 3].map(() => new THREE.Vector3(...BASE_COLOR)),
    },
    uWeights: { value: [0, 0, 0, 0] },
    uSatellites: { value: 0 },
    uHighlight: { value: -1 },
    uPointer: { value: new THREE.Vector2(-1e5, -1e5) },
    uOpacity: { value: 0 },
  };
}

function OrbQuad() {
  const material = useRef<THREE.ShaderMaterial>(null);
  const size = useThree((three) => three.size);
  const gl = useThree((three) => three.gl);
  // eased copy of the target; null until the first frame so the orb fades in where it belongs
  const drawn = useRef<{
    x: number;
    y: number;
    scale: number;
    opacity: number;
    satellites: number;
  } | null>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      pointer.current = { x: event.clientX, y: event.clientY };
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((_, delta) => {
    const uniforms = material.current?.uniforms;
    if (!uniforms) return;
    const dt = Math.min(delta, 0.1);
    const target = currentTarget(size.width);
    const { state } = target;

    const d = (drawn.current ??= {
      x: state.x,
      y: state.y,
      scale: state.scale,
      opacity: 0,
      satellites: state.satellites,
    });
    d.x = damp(d.x, state.x, RATE, dt);
    d.y = damp(d.y, state.y, RATE, dt);
    d.scale = damp(d.scale, state.scale, RATE, dt);
    d.opacity = damp(d.opacity, target.opacity, RATE, dt);
    d.satellites = damp(d.satellites, state.satellites, RATE, dt);

    const ratio = gl.getPixelRatio();
    const w = size.width * ratio;
    const h = size.height * ratio;
    let cx = d.x;
    let cy = d.y;
    if (pointer.current) {
      // lean gently toward the cursor
      cx +=
        Math.max(-1, Math.min(1, pointer.current.x / size.width - d.x)) * LEAN;
      cy +=
        Math.max(-1, Math.min(1, pointer.current.y / size.height - d.y)) * LEAN;
      uniforms.uPointer.value.set(
        pointer.current.x * ratio,
        h - pointer.current.y * ratio,
      );
    }

    uniforms.uTime.value += dt;
    uniforms.uRes.value.set(w, h);
    uniforms.uCenter.value.set(cx * w, h - cy * h);
    uniforms.uRadius.value = d.scale * Math.min(w, h);
    uniforms.uOpacity.value = d.opacity;
    uniforms.uSatellites.value = d.satellites;
    uniforms.uHighlight.value = orb.highlightGroup ?? -1;

    const accents = uniforms.uAccents.value as THREE.Vector3[];
    const weights = uniforms.uWeights.value as number[];
    for (let i = 0; i < 4; i++) {
      const accent = target.accents[i];
      const goal = accent ? state.weights[i] : 0;
      weights[i] = damp(weights[i], goal, RATE, dt);
      if (accent) {
        accents[i].set(
          damp(accents[i].x, accent[0], RATE, dt),
          damp(accents[i].y, accent[1], RATE, dt),
          damp(accents[i].z, accent[2], RATE, dt),
        );
      }
    }
  });

  const [uniforms] = useState(makeUniforms);

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={material}
        vertexShader={orbVertex}
        fragmentShader={orbFragment}
        uniforms={uniforms}
        transparent
        depthTest={false}
        depthWrite={false}
        blending={THREE.CustomBlending}
        blendSrc={THREE.OneFactor}
        blendDst={THREE.OneMinusSrcAlphaFactor}
      />
    </mesh>
  );
}

export default function OrbCanvas() {
  const [visible, setVisible] = useState(true);
  const wrapper = useRef<HTMLDivElement>(null);

  // Listen on the canvas element from the first paint, before the renderer
  // exists, so a context lost during start-up is not missed.
  useEffect(() => {
    const canvas = wrapper.current?.querySelector("canvas");
    if (!canvas) return;
    const onLost = (event: Event) => {
      event.preventDefault();
      reportContextLost();
    };
    canvas.addEventListener("webglcontextlost", onLost);
    return () => canvas.removeEventListener("webglcontextlost", onLost);
  }, []);

  useEffect(() => {
    const onVisibility = () =>
      setVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  return (
    <div ref={wrapper} className="absolute inset-0">
      <Canvas
        orthographic
        dpr={[1, 1.5]}
        frameloop={visible ? "always" : "never"}
        gl={{
          alpha: true,
          antialias: false,
          premultipliedAlpha: true,
          powerPreference: "high-performance",
        }}
        onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
      >
        <OrbQuad />
      </Canvas>
    </div>
  );
}
