import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { Suspense, useLayoutEffect, useMemo, useRef, useState, Component, type ReactNode } from 'react';
import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import type { MemoirChapter, ThemeId } from '../types/memoir';
// Keep long embedded data URIs out of the renderer's cache keys and DOM styles.
const urls = new Map<string, string>();
export function asset(name: string): string {
  const encoded = (window as any).__parkAssets?.[name] as string | undefined;
  if (!encoded) return './' + name;
  if (!urls.has(name)) {
    const raw = atob(encoded.slice(encoded.indexOf(',') + 1));
    const bytes = new Uint8Array(raw.length);
    for (let j = 0; j < bytes.length; j++) bytes[j] = raw.charCodeAt(j);
    urls.set(
      name,
      URL.createObjectURL(
        new Blob([bytes], {
          type: name.endsWith('.webp')
            ? 'image/webp'
            : name.endsWith('.jpg')
              ? 'image/jpeg'
              : 'model/gltf-binary',
        }),
      ),
    );
  }
  return urls.get(name)!;
}
export type View = 'entry' | 'hub' | 'scene';
export type Act = { step: number; index: number; phase: string; turn: number; amount?: number };
export interface PierProps {
  view: View;
  reduced: boolean;
  theme: ThemeId;
  chapter?: MemoirChapter;
  chapters: MemoirChapter[];
  sel: number;
  act: Act;
  onStart: () => void;
  onSelect: (i: number) => void;
  onOpen: (i: number) => void;
  onAct: (hit?: string) => void;
  onEgg: () => void;
  onReady: () => void;
  flying: boolean;
  eggs: boolean;
}
function Studio({ theme }: { theme: ThemeId }) {
  const { gl, scene } = useThree();
  useLayoutEffect(() => {
    const gen = new T.PMREMGenerator(gl),
      room = new RoomEnvironment();
    const map = gen.fromScene(room, 0.028);
    scene.environment = map.texture;
    scene.environmentIntensity = 0.42;
    gl.toneMapping = T.ACESFilmicToneMapping;
    gl.toneMappingExposure = 0.855;
    gl.outputColorSpace = T.SRGBColorSpace;
    room.dispose();
    gen.dispose();
    return () => {
      scene.environment = null;
      map.dispose();
    };
  }, [gl, scene]);
  return (
    <>
      <hemisphereLight args={[0xfff5fe, 0xffcede, 0.73]} />
      <directionalLight
        position={[-5, 9, 6]}
        color="#ffeed9"
        intensity={2.04}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.00032}
        shadow-normalBias={0.018}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-camera-far={34}
      />
      <directionalLight
        position={[6, 4, 2]}
        intensity={0.91}
        color={theme === 'letter' ? '#ffe2bb' : '#b3dbff'}
      />
      <directionalLight
        position={[1, 4, -5]}
        intensity={2.35}
        color={theme === 'machine' ? '#9eefff' : '#ffacca'}
      />
    </>
  );
}
function prep(scene: T.Object3D) {
  const obj = scene.clone(true);
  obj.traverse((o: any) => {
    if (!o.isMesh) return;
    const m = o.material as T.MeshStandardMaterial;
    const translucent = /glass|Soap film/i.test(m.name) && !m.name.includes('Night');
    if (translucent) {
      m.transparent = true;
      m.opacity = 0.22;
      m.depthWrite = false;
      m.side = T.FrontSide;
      m.roughness = 0.15;
    } else if (!m.emissiveIntensity || m.emissive.getHex() < 0.01) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
    if (m.metalness > 0.45) m.envMapIntensity = 1.25;
    if (m.emissive.getHex() > 0.1) {
      m.toneMapped = false;
    }
    if (m.name.includes('Sunset')) m.emissiveIntensity = 2.4;
  });
  return obj;
}
const ease = T.MathUtils.damp;
const get = (root: T.Object3D, n: string) => root.getObjectByName(n)!;
function Gate(p: PierProps) {
  const [src] = useLoader(GLTFLoader, [asset('park_hub.glb'), asset('rides.glb')]);
  const park = useMemo(() => prep(src.scene), [src]);
  const { camera, size, gl } = useThree();
  const group = useRef<T.Group>(null!);
  const timer = useRef(0);
  const click = useRef(0);
  const angle = useRef(0);
  const items = useMemo(
    () => ({
      wheel: get(park, 'Ferris_Wheel'),
      car: get(park, 'Carousel_Rotor'),
      power: get(park, 'CRT_Power'),
      cabs: Array.from({ length: 12 }, (_, i) =>
        get(park, 'Ferris_Cabin_' + String(i).padStart(2, '0')),
      ),
      ponies: Array.from({ length: 7 }, (_, i) => get(park, 'Pony_0' + i)),
      mail: park.children.filter((o) => o.name.startsWith('Floating')),
      jelly: park.children.filter((o) => o.name.startsWith('Jelly')),
    }),
    [park],
  );
  const move = useRef({ fly: 0 });
  useLayoutEffect(() => {
    p.onReady();
    const tween = gsap.to(move.current, {
      fly: p.flying ? 1 : 0,
      duration: p.reduced ? 0 : p.flying ? 1.55 : 0.7,
      ease: 'power2.inOut',
    });
    const press = gsap.fromTo(
      items.power.position,
      { z: 1.241 },
      { z: p.flying ? 1.17 : 1.241, yoyo: true, repeat: 1, duration: p.reduced ? 0 : 0.14 },
    );
    return () => {
      tween.kill();
      press.kill();
      gl.domElement.style.cursor = '';
    };
  }, [p.flying, p.reduced]);
  useFrame(({ pointer }, dt) => {
    const active = p.view === 'entry' || p.flying;
    group.current.visible = active;
    if (!active) return;
    const t = (timer.current += p.reduced ? 0 : Math.min(dt, 0.055));
    const f = move.current.fly;
    const aspect = size.width / size.height;
    const h = Math.max(10.91, Math.min(17.4, 15.22 / aspect));
    const c = camera as T.PerspectiveCamera;
    c.fov = (2 * Math.atan((aspect < 0.8 ? Math.max(12.8, 6.6 / aspect) : h) / 50.74) * 180) / Math.PI;
    c.updateProjectionMatrix();
    const target = p.reduced ? 0 : pointer.x * 0.49;
    angle.current = ease(angle.current, target, 3, dt);
    c.position.set((angle.current + click.current) * (1 - f), 7.86 - 5.22 * f, 24.8 - 26.1 * f);
    c.lookAt(0, 1.91 + 0.56 * f, -0.12 - 3.4 * f);
    items.wheel.rotation.z = t * 0.082;
    items.cabs.forEach((q) => (q.rotation.z = -t * 0.082));
    items.car.rotation.y = t * 0.12;
    items.ponies.forEach((q, i) => (q.position.y = 0.9 + 0.139 * Math.sin(i * 3 + t * 1.7)));
    items.jelly.forEach((q, i) => (q.position.y = [4.695, 3.881][i] + 0.13 * Math.sin(t * 1.23 + i)));
    items.mail.forEach((q, i) => {
      if (i < 2) q.position.y = [3.736, 2.649][i] + 0.088 * Math.sin(t * 1.3 + i);
    });
  });
  const drag = useRef(0);
  return (
    <group ref={group}>
      <pointLight position={[0, 3.5, 0.25]} color="#ffc89b" intensity={3.25} distance={4} />
      <pointLight position={[0, 2.84, -3.5]} color="#ffd6b5" intensity={2.15} distance={5} />
      <pointLight position={[0, 2.2, -6.3]} color="#ffe7a2" intensity={3} distance={4} />
      <primitive
        object={park}
        onPointerDown={(e: any) => {
          drag.current = e.clientX;
        }}
        onPointerMove={(e: any) => {
          if (e.buttons === 1 && !p.reduced) {
            click.current = T.MathUtils.clamp(click.current + (drag.current - e.clientX) * 0.02, -6, 6);
            drag.current = e.clientX;
          }
        }}
        onPointerOver={() => (gl.domElement.style.cursor = 'pointer')}
        onPointerOut={() => (gl.domElement.style.cursor = '')}
        onClick={(e: any) => {
          e.stopPropagation();
          if (e.delta < 6 && !p.flying) p.onStart();
        }}
      />
    </group>
  );
}
class Safety extends Component<{ children: ReactNode; onFail: () => void }, { fail: boolean }> {
  state = { fail: false };
  static getDerivedStateFromError() {
    return { fail: true };
  }
  componentDidCatch(reason: Error) {
    console.error('Park render interrupted', reason.message.slice(0, 120), reason.stack?.slice(0, 220));
    this.props.onFail();
  }
  render() {
    return this.state.fail ? null : this.props.children;
  }
}
// Some browsers expose the interface even when GPU contexts are disabled.
function hasRenderer(){
  try{
    const probe=document.createElement('canvas');
    probe.width=probe.height=2;
    const gl=probe.getContext('webgl2',{powerPreference:'high-performance'});
    if(!gl)return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch { return false }
}
const canStart3D=hasRenderer();
export function Pier(p: PierProps) {
  const [fail, setFail] = useState(false);
  const [generation, reset] = useState(0);
  const [lost, setLost] = useState(false);
  const [lite, setLite] = useState(!canStart3D);
  useLayoutEffect(() => {
    if (lost || lite || fail) p.onReady();
  }, [lost, lite, fail]);
  const backup = fail || lite || lost;
  const fault = () => {
    setFail(true);
    p.onReady();
  };
  return (
    <div className="theatre" style={{ backgroundImage: 'url("' + asset('sky.jpg') + '")' }}>
      {!lite && !fail && (
        <Safety key={generation} onFail={fault}>
          <Canvas
            onCreated={({ gl }) => {
              const view = gl.domElement;
              view.addEventListener('webglcontextlost', (e) => {
                e.preventDefault();
                if (view.isConnected) setLost(true);
              });
              view.addEventListener('webglcontextrestored', () => {
                if (view.isConnected) setLost(false);
              });
            }}
            dpr={generation ? 0.9 : [1, 1.4]}
            shadows={generation ? false : 'percentage'}
            camera={{ near: 0.045, far: 105, position: [0, 7.72, 24.8] }}
            gl={{ antialias: !generation, alpha: true, powerPreference: 'high-performance' }}
            fallback={<span>WebGL 2</span>}
          >
            <Studio theme={p.theme} />
            <Dust still={p.reduced} gate={p.view === 'entry'} />
            {p.view === 'entry' && (
              <Suspense fallback={null}>
                <Gate {...p} />
              </Suspense>
            )}
            {p.view !== 'entry' && (
              <Suspense fallback={null}>
                <Gallery {...p} />
              </Suspense>
            )}
          </Canvas>
        </Safety>
      )}
      {backup && (
        <ArchiveView
          {...p}
          retry={() => {
            setLost(false);
            setFail(false);
            setLite(!hasRenderer());
            reset((g) => g + 1);
          }}
        />
      )}
    </div>
  );
}
function ArchiveView(p: PierProps & { retry: () => void }) {
  const start = useRef(0);
  const num = p.chapters.length;
  const offsets = p.view === 'scene' || num < 2 ? [0] : num === 2 ? [0, 1] : [-1, 0, 1];
  const image = (name: string) => asset('postcards/' + name + '.webp');
  return (
    <div
      className={'archiveView ' + p.view}
      onPointerDown={(e) => (start.current = e.clientX)}
      onPointerUp={(e) => {
        const dx = e.clientX - start.current;
        if (Math.abs(dx) < 35) return;
        if (p.view === 'hub') p.onSelect(p.sel + (dx < 0 ? 1 : -1));
        if (p.view === 'scene') p.onAct(dx < 0 ? 'SWIPE_LEFT' : 'SWIPE_RIGHT');
      }}
    >
      {p.view === 'entry' ? (
        <button
          aria-label="开启电脑"
          className="photoGate"
          onClick={p.onStart}
          style={{ backgroundImage: 'url("' + image('Gate') + '")' }}
        />
      ) : (
        offsets.map((d) => {
          const j = (p.sel + d + num) % num;
          const name = rideName(p, p.chapters[j], j);
          return (
            <button
              key={d}
              aria-label={p.chapters[j].title}
              className={'portrait offset' + d}
              onClick={(e) => {
                if (e.detail && Math.abs(e.clientX - start.current) > 35) return;
                if (p.view === 'scene') p.onAct();
                else if (d) p.onSelect(j);
                else p.onOpen(j);
              }}
            >
              <img
                draggable="false"
                key={name + '-' + p.act.phase + '-' + p.act.index + '-' + p.act.step}
                src={image(name)}
                alt=""
              />
            </button>
          );
        })
      )}
      {p.view === 'hub' && p.eggs && (
        <button className="wishStar" aria-label="触碰星星" onClick={p.onEgg}>
          ✦
        </button>
      )}
      <button className="retryWeb" onClick={p.retry}>
        轻量模式 · 重试 3D
      </button>
    </div>
  );
}
const targets: Record<string, string> = {
  'first-connection': 'Turnstile',
  'our-year': 'Ferris_Base',
  nicknames: 'Carousel_Base',
  moments: 'ClawMachine',
  'co-creations': 'Collection',
  'models-and-time': 'Receiver',
  'in-my-eyes': 'Oracle',
  keyword: 'Capsule_Base',
  letter: 'Post',
  'next-connection': 'Printer',
  custom: 'Turnstile',
};
function rideName(p: PierProps, c: MemoirChapter, i: number) {
  if (p.view === 'scene' && p.sel === i) {
    if (c.type === 'our-year' && p.act.phase === 'gauge') return 'Gauge';
  }
  return targets[c.type] || 'Turnstile';
}
function Attraction({ p, i, src, name }: { p: PierProps; i: number; src: T.Group; name: string }) {
  const { size, gl } = useThree();
  const carrier = useRef<T.Group>(null!),
    motor = useRef(0);
  const N = p.chapters.length;
  let d = i - p.sel;
  if (d > N / 2) d -= N;
  if (d < -N / 2) d += N;
  const active = p.view === 'scene' && i === p.sel;
  const m = useMemo(() => {
    const root = prep(get(src, name));
    root.position.set(0, 0, 0);
    root.rotation.set(0, 0, 0);
    const bounds = new T.Box3().setFromObject(root);
    const height = bounds.max.y - bounds.min.y,
      scale = 3.94 / Math.max(height, bounds.max.x - bounds.min.x);
    const q: Record<string, T.Object3D> = {};
    root.traverse((o) => {
      q[o.name] = o;
    });
    const base = root.position.clone();
    root.position.y = -height * 0.5 * scale;
    root.scale.setScalar(scale);
    return { root, q, base };
  }, [src, name]);
  const { root, q, base } = m;
  const a = p.act;
  useLayoutEffect(() => {
    const o = carrier.current;
    const aspect = size.width / size.height,
      small = aspect <= 1,
      amt = small ? Math.min(0.77, aspect * 1.48) : 1;
    const gap = small ? 3.31 * amt : Math.min(5.45, aspect * 3.57);
    const scale = active
      ? small
        ? Math.min(0.74, aspect * 1.02)
        : Math.min(0.868, aspect * 0.66)
      : (d ? (Math.abs(d) === 1 ? 0.77 : 0.56) : 1.015) * amt;
    const pos = active
      ? [0, small ? 1.015 : 0.968, 0]
      : [
          Math.sign(d) * gap * (Math.abs(d) > 1 ? 1.89 : Math.abs(d)),
          d ? 0.235 : 0.09,
          -Math.abs(d) * 1.82,
        ];
    const t = gsap.timeline({ defaults: { duration: p.reduced ? 0 : 0.68, ease: 'power3.inOut' } });
    if (o.userData.last === undefined || Math.abs(o.userData.last - d) > 1) {
      o.position.set(pos[0], pos[1], pos[2]);
      o.scale.setScalar(scale);
    }
    o.userData.last = d;
    t.to(o.position, { x: pos[0], y: pos[1], z: pos[2] }, 0)
      .to(o.rotation, { y: active ? -0.18 : -Math.sign(d) * 0.42 }, 0)
      .to(o.scale, { x: scale, y: scale, z: scale }, 0);
    return () => {
      t.kill();
      gl.domElement.style.cursor = '';
    };
  }, [active, d, size.width, size.height, p.reduced, name]);
  useLayoutEffect(() => {
    if (!active) {
      if (q.Ticket) q.Ticket.scale.y = 0.18;
      return;
    }
    const t = gsap.timeline({ defaults: { duration: p.reduced ? 0 : 0.46, ease: 'power2.inOut' } });
    if (q.GateArm) {
      t.to(q.GateArm.rotation, { z: a.step ? 1.26 : 0 }, 0).to(
        q.Ignition.position,
        { z: a.step ? 0.39 : 0.457 },
        0,
      );
    }
    if (q.Lever) {
      t.to(q.Needle.rotation, { z: 2 - (a.amount ?? 0) * 0.04 }, 0);
      if (a.step)
        t.fromTo(
          q.Lever.rotation,
          { x: 0 },
          { x: 1.2, repeat: 1, yoyo: true, duration: p.reduced ? 0 : 0.25 },
          0,
        );
    }
    if (q.ClawSlide) {
      t.to(q.ClawSlide.position, { x: a.amount ?? 0, duration: p.reduced ? 0 : 0.18 }, 0);
      if (a.phase === 'drop')
        t.to(
          q.ClawGrip.position,
          { y: -1.106, duration: p.reduced ? 0 : 0.38, yoyo: true, repeat: 1 },
          p.reduced ? 0 : 0.18,
        );
    }
    for (let j = 0; j < 4; j++) {
      const obj = q['Exhibit_' + j];
      if (obj)
        t.to(obj.position, { z: a.step && j === a.index % 4 ? 0.668 : 0 }, 0).to(
          obj.rotation,
          { y: a.step && j === a.index % 4 ? 0.36 : 0 },
          0,
        );
    }
    if (q.Capsule_Knob && a.step) {
      if (a.phase === 'rip' && !p.reduced)
        t.fromTo(
          root.rotation,
          { z: -0.045 },
          { z: 0.045, duration: 0.06, yoyo: true, repeat: 5 },
          0,
        ).to(root.rotation, { z: 0, duration: 0.08 }, 0.36);
      t.to(
        q.Capsule_Knob.rotation,
        { z: -a.turn * Math.PI * 1.5, duration: p.reduced ? 0 : 0.65, ease: 'back.out(1.6)' },
        0,
      );
    }
    if (q.Tuner)
      t.to(q.Tuner.rotation, { z: a.amount !== undefined ? -a.amount * 5 : -a.turn * 1.78 }, 0).to(
        q.Frequency.position,
        { x: 0.38 + (a.amount ?? a.index / Math.max(1, (p.chapter?.timeline?.length || 1) - 1)) * 0.52 },
        0,
      );
    if (q.Tarot)
      t.to(
        q.Tarot.rotation,
        { y: a.phase === 'show' ? Math.PI : 0, z: a.phase === 'shuffle' ? -0.52 : 0 },
        0,
      ).to(q.Tarot.position, { z: a.step ? 1.47 : 0.458 }, 0);
    if (q.BoxLid)
      t.to(q.Seal.scale, { x: +!a.step, y: +!a.step, z: +!a.step }, 0)
        .to(q.BoxLid.rotation, { x: a.step ? -1.86 : 0 }, 0)
        .to(q.Prize.position, { y: a.step ? 2.51 : 1.27 }, p.reduced ? 0 : 0.22);
    if (q.Wax)
      t.to(q.Wax.scale, { x: +!a.step, y: +!a.step, z: +!a.step }, 0).to(
        q.MailPaper.position,
        { y: a.step === 2 ? 2.53 : a.step ? 1.59 : 1.18 },
        0,
      );
    if (q.Ticket) t.fromTo(q.Ticket.scale, { y: 0.025 }, { y: a.step ? 1 : 0.025 }, 0);
    return () => {
      t.kill();
    };
  }, [a, active, name, p.reduced]);
  useFrame(({ clock }, dt) => {
    const t = p.reduced ? 0 : clock.elapsedTime;
    root.rotation.y = Math.sin(0.56 * t + i) * 0.085;
    const turn = active ? a.turn : 0;
    motor.current = p.reduced ? turn : ease(motor.current, turn, 5.8, dt);
    if (q.Ferris_Wheel) {
      const w = t * 0.108 + (motor.current * Math.PI) / 6;
      q.Ferris_Wheel.rotation.z = w;
      for (let k = 0; k < 12; k++) q['Ferris_Cabin_' + String(k).padStart(2, '0')].rotation.z = -w;
    }
    if (q.Carousel_Rotor) {
      q.Carousel_Rotor.rotation.y = t * 0.18 + (motor.current * Math.PI * 2) / 7;
      for (let k = 0; k < 7; k++) q['Pony_0' + k].position.y = 0.9 + 0.148 * Math.sin(k * 3 + t * 1.8);
    }
    if (q.Capsule_Knob && !active) q.Capsule_Knob.rotation.z = Math.sin(t) * 0.41;
  });
  return (
    <group ref={carrier}>
      <primitive
        object={root}
        onPointerOver={(e: any) => {
          e.stopPropagation();
          gl.domElement.style.cursor = 'pointer';
        }}
        onPointerOut={() => (gl.domElement.style.cursor = '')}
        onClick={(e: any) => {
          e.stopPropagation();
          if (e.delta > 7) return;
          if (active) p.onAct(e.object.parent?.name);
          else if (!d) p.onOpen(i);
          else p.onSelect(i);
        }}
      />
    </group>
  );
}
function Gallery(p: PierProps) {
  const models = useLoader(GLTFLoader, [asset('park_hub.glb'), asset('rides.glb')]);
  const { camera, gl, size } = useThree();
  const small = size.width < size.height;
  const sparkle = useRef<T.Group>(null!);
  const all = useRef<T.Group>(null!);
  useLayoutEffect(() => {
    const c = camera as T.PerspectiveCamera;
    c.position.set(0, 2.2, 15);
    c.lookAt(0, 0, 0);
    c.fov = 29;
    c.updateProjectionMatrix();
    const el = gl.domElement;
    let x = -1,
      start = 0;
    const down = (e: PointerEvent) => {
      x = e.clientX;
      start = e.timeStamp;
    };
    const up = (e: PointerEvent) => {
      if (p.view === 'hub' && x >= 0 && Math.abs(e.clientX - x) > 55)
        p.onSelect(p.sel + (e.clientX < x ? 1 : -1));
      if (p.view === 'scene' && x >= 0 && Math.abs(e.clientX - x) > 38)
        p.onAct(
          p.chapter?.type === 'keyword' && e.timeStamp - start < 450
            ? 'SPIN'
            : e.clientX < x
              ? 'SWIPE_LEFT'
              : 'SWIPE_RIGHT',
        );
      x = -1;
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointerup', up);
    return () => {
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointerup', up);
    };
  }, [p.sel, p.view, p.chapter?.type]);
  useFrame(({ clock }) => {
    if (sparkle.current) {
      sparkle.current.position.y = 0.73 + (p.reduced ? 0 : 0.15 * Math.sin(clock.elapsedTime * 1.7));
      sparkle.current.rotation.y = p.reduced ? 0 : Math.sin(clock.elapsedTime) * 0.4;
    }
  });
  const ornaments = useMemo(() => {
    const ref = models[0].scene;
    return ['Jellyfish', 'Jellyfish001', 'Bear'].map((n) => ref.getObjectByName(n)?.clone(true));
  }, [models, p.view]);
  return (
    <group ref={all}>
      {p.chapters.map((c, i) => {
        const dif = Math.abs(p.sel - i);
        if (p.view === 'scene' ? i !== p.sel : Math.min(dif, p.chapters.length - dif) > 2) return null;
        const name = rideName(p, c, i);
        return (
          <Attraction
            key={c.id + '-' + name}
            p={p}
            i={i}
            name={name}
            src={
              models[
                name === 'Ferris_Base' || name === 'Carousel_Base' || name === 'Capsule_Base' ? 0 : 1
              ].scene
            }
          />
        );
      })}
      {p.view === 'scene' &&
        !small &&
        ornaments.slice(0, 2).map((obj, j) =>
          obj ? (
            <group
              key={j}
              position={[
                (j ? 1 : -1) * Math.min(7.4, (size.width / size.height) * 4.12),
                j ? 2.21 : -0.59,
                -3.8,
              ]}
              rotation={[0, 0, j ? -0.32 : 0.34]}
              scale={1.22}
            >
              <primitive object={obj} position={[0, 0, 0]} />
            </group>
          ) : null,
        )}
      {p.view === 'hub' && (
        <>
          {ornaments.slice(0, 2).map((o, i) =>
            o ? (
              <group key={i} position={[(i ? 1 : -1) * (small ? 2.27 : 6.35), 2.54, -6]} scale={1.16}>
                <primitive object={o} position={[0, 0, 0]} />
              </group>
            ) : null,
          )}
          {p.eggs && (
            <group
              ref={sparkle}
              position={[Math.min((size.width / size.height) * 3.31, 2.54), 0.73, 0.51]}
              scale={small ? 0.55 : 0.81}
              onClick={(e) => {
                e.stopPropagation();
                p.onEgg();
              }}
              onPointerOver={() => (gl.domElement.style.cursor = 'pointer')}
              onPointerOut={() => (gl.domElement.style.cursor = '')}
            >
              <mesh>
                <sphereGeometry args={[0.446, 32, 24]} />
                <meshPhysicalMaterial
                  color="#ffb3ce"
                  roughness={0.17}
                  metalness={0.26}
                  clearcoat={1}
                  transparent
                  opacity={0.49}
                  depthWrite={false}
                />
              </mesh>
              {ornaments[2] && (
                <primitive object={ornaments[2]} position={[0, -0.303, 0]} scale={0.445} />
              )}
            </group>
          )}
        </>
      )}
    </group>
  );
}

// Twinkling dust in world space, rendered in one pass.
function Dust({ still, gate }: { still: boolean; gate: boolean }) {
  const points = useMemo(() => {
    const geo = new T.BufferGeometry();
    const xyz = [],
      seeds = [];
    for (let i = 0; i < 82; i++) {
      const n = i * 17.264;
      const x = 7.7 * Math.sin(n * 1.479),
        y = 3.9 * Math.cos(n * 3.578),
        z = 0.6 + 2.55 * Math.sin(n * 0.716);
      if (!gate && Math.abs(x) < 2.26 && Math.abs(y) < 2.6) continue;
      xyz.push(x, gate ? y + 2.58 : y, z);
      seeds.push(n);
    }
    geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
    geo.setAttribute('seed', new T.Float32BufferAttribute(seeds, 1));
    return geo;
  }, [gate]);
  const sh = useRef<T.ShaderMaterial>(null!);
  useFrame(({ clock }) => {
    sh.current.uniforms.time.value = still ? 0 : clock.elapsedTime;
  });
  return (
    <points geometry={points} renderOrder={5}>
      <shaderMaterial
        ref={sh}
        depthWrite={false}
        transparent
        blending={T.AdditiveBlending}
        uniforms={{ time: { value: 0 } }}
        vertexShader={`attribute float seed;uniform float time;varying float v;
   void main(){vec3 p=position;p.y+=.19*sin(time*.71+seed);p.x+=.14*cos(time*.37+seed);
    vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
    v=.18+.72*pow(.5+.5*sin(time*1.75+seed),3.);gl_PointSize=(7.+v*14.)*min(1.5,18./max(1.,-mv.z));}`}
        fragmentShader={`varying float v;
   void main(){vec2 q=abs(gl_PointCoord-.5)*2.;float g=length(q);
   float star=pow(max(0.,1.-sqrt(q.x)-sqrt(q.y)),2.)*2.;
   gl_FragColor=vec4(1.,.86,.64,v*(star+.35*exp(-g*g*6.)));}`}
      />
    </points>
  );
}
