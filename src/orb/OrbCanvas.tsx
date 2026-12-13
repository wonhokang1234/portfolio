"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { BASE_COLOR } from "./color";
import { reportContextLost } from "./mode";
import { orbFragment, orbVertex } from "./shaders/orb.frag";
import { wakeFragment, wakeVertex } from "./shaders/wake.frag";
import { orb } from "./store";
import { currentTarget } from "./target";
import type { RGB } from "./types";
import { decayFactor, stampStrength } from "./wake";


/** Exponential easing toward a target, independent of frame rate. */
const damp = (from: number, to: number, rate: number, dt: number) =>
  to + (from - to) * Math.exp(-rate * dt);

const RATE = 6;
/** Speed, in orb radii per second, at which the body is fully stretched. */
const STRETCH_AT = 9;
/** How far the orb leans toward the pointer, as a fraction of the viewport. */
const LEAN = 0.03;

/** The second light on the glass: the site's warm accent (--warm). */
const WARM: RGB = [1, 0xb8 / 255, 0x6b / 255];

function makeUniforms() {
  return {
    uRes: { value: new THREE.Vector2(1, 1) },
    uTime: { value: 0 },
    uCenter: { value: new THREE.Vector2() },
    uRadius: { value: 1 },
    uTint: { value: new THREE.Vector3(...BASE_COLOR) },
    uStrength: { value: 0 },
    uWarm: { value: new THREE.Vector3(...WARM) },
    uPointer: { value: new THREE.Vector2(-1e5, -1e5) },
    uVelocity: { value: new THREE.Vector2() },
    uOpacity: { value: 0 },
    uWake: { value: null as THREE.Texture | null },
    uWakeOpacity: { value: 1 },
  };
}

/** Stamp radius as a fraction of the shorter viewport side. */
const WAKE_RADIUS = 0.06;
/** The wake buffer is this fraction of the canvas resolution. It is blurry by nature. */
const WAKE_SCALE = 0.25;

/** Everything needed to draw the wake into its own low-resolution buffer. */
function makeWake(gl: THREE.WebGLRenderer) {
  const floatOk = gl.extensions.has("EXT_color_buffer_float") || gl.extensions.has("EXT_color_buffer_half_float");
  const options = {
    type: floatOk ? THREE.HalfFloatType : THREE.UnsignedByteType,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    depthBuffer: false,
  };
  const material = new THREE.ShaderMaterial({
    vertexShader: wakeVertex,
    fragmentShader: wakeFragment,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uPrev: { value: null },
      uDecay: { value: 1 },
      uFrom: { value: new THREE.Vector2() },
      uTo: { value: new THREE.Vector2() },
      uStrength: { value: 0 },
      uColor: { value: new THREE.Vector3() },
      uAspect: { value: 1 },
      uRadius: { value: WAKE_RADIUS },
      uTime: { value: 0 },
    },
  });
  const scene = new THREE.Scene();
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  quad.frustumCulled = false;
  scene.add(quad);
  return {
    read: new THREE.WebGLRenderTarget(2, 2, options),
    write: new THREE.WebGLRenderTarget(2, 2, options),
    material,
    scene,
    camera: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
    dispose() {
      this.read.dispose();
      this.write.dispose();
      material.dispose();
      quad.geometry.dispose();
    },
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
  } | null>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  // where the pointer was when the wake was last stamped
  const stamped = useRef<{ x: number; y: number } | null>(null);
  const wake = useRef<ReturnType<typeof makeWake> | null>(null);

  useEffect(() => {
    const created = makeWake(gl);
    wake.current = created;
    return () => {
      wake.current = null;
      created.dispose();
    };
  }, [gl]);

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      // touch has no hovering pointer, so it neither leans the orb nor leaves a wake
      if (event.pointerType === "touch") return;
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
    });
    const beforeX = d.x;
    const beforeY = d.y;
    d.x = damp(d.x, state.x, RATE, dt);
    d.y = damp(d.y, state.y, RATE, dt);
    d.scale = damp(d.scale, state.scale, RATE, dt);
    d.opacity = damp(d.opacity, target.opacity, RATE, dt);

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

    // The body stretches along its path while it travels, like a drop on
    // the move. Velocity is eased so a stop relaxes instead of snapping.
    const radiusPx = Math.max(1, d.scale * Math.min(size.width, size.height));
    const velocity = uniforms.uVelocity.value as THREE.Vector2;
    const scaleV = dt > 0 ? 1 / (dt * radiusPx * STRETCH_AT) : 0;
    velocity.set(
      damp(velocity.x, Math.max(-1, Math.min(1, (d.x - beforeX) * size.width * scaleV)), 10, dt),
      damp(velocity.y, Math.max(-1, Math.min(1, -(d.y - beforeY) * size.height * scaleV)), 10, dt),
    );

    uniforms.uTime.value += dt;
    uniforms.uRes.value.set(w, h);
    uniforms.uCenter.value.set(cx * w, h - cy * h);
    uniforms.uRadius.value = d.scale * Math.min(w, h);
    uniforms.uOpacity.value = d.opacity;
    // the colour inside the glass eases from one project's to the next
    const tint = uniforms.uTint.value as THREE.Vector3;
    tint.set(
      damp(tint.x, target.tint[0], RATE, dt),
      damp(tint.y, target.tint[1], RATE, dt),
      damp(tint.z, target.tint[2], RATE, dt),
    );
    uniforms.uStrength.value = damp(uniforms.uStrength.value, target.strength, RATE, dt);

    const w4 = wake.current;
    if (w4) {
      const ww = Math.max(2, Math.round(w * WAKE_SCALE));
      const wh = Math.max(2, Math.round(h * WAKE_SCALE));
      if (w4.read.width !== ww || w4.read.height !== wh) {
        w4.read.setSize(ww, wh);
        w4.write.setSize(ww, wh);
        stamped.current = null;
      }
      const now = pointer.current;
      const before = stamped.current ?? now;
      const u = w4.material.uniforms;
      let strength = 0;
      if (now && before) {
        const speed = dt > 0 ? Math.hypot(now.x - before.x, now.y - before.y) / (dt * 1000) : 0;
        strength = stampStrength(speed);
        u.uFrom.value.set(before.x / size.width, 1 - before.y / size.height);
        u.uTo.value.set(now.x / size.width, 1 - now.y / size.height);
        stamped.current = { ...now };
      }
      // the trail is the colour the glass holds right now
      u.uColor.value.copy(tint);
      u.uStrength.value = strength;
      u.uDecay.value = decayFactor(dt);
      u.uAspect.value = size.width / size.height;
      u.uTime.value = uniforms.uTime.value;
      u.uPrev.value = w4.read.texture;
      gl.setRenderTarget(w4.write);
      gl.render(w4.scene, w4.camera);
      gl.setRenderTarget(null);
      [w4.read, w4.write] = [w4.write, w4.read];
      uniforms.uWake.value = w4.read.texture;
      uniforms.uWakeOpacity.value = orb.view === "hidden" ? 0 : 1;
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
