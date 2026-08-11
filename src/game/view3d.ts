/**
 * REVOXEL NEON — portrait room-shooter camera
 * Top-down corridor, small voxel hero+enemies, full map readable, no laggy bloom.
 */
import * as THREE from "three";
import type { GameEngine } from "./engine";
import { SKINS } from "./meta";

const SX = 0.028; // world units per engine px — room fills phone screen

type Actor = {
  root: THREE.Group;
  kind: string;
  hpBar?: THREE.Mesh;
  hpBg?: THREE.Mesh;
};

function box(
  w: number,
  h: number,
  d: number,
  color: number,
  opts?: { y?: number; emissive?: number },
) {
  const mat = new THREE.MeshLambertMaterial({
    color,
    emissive: new THREE.Color(opts?.emissive ?? 0x000000),
    emissiveIntensity: opts?.emissive ? 0.45 : 0,
  });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.y = (opts?.y ?? 0) + h / 2;
  return m;
}

function makeHeroVoxel(): Actor {
  const root = new THREE.Group();
  const s = 1.35; // readable size like original

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.32 * s, 0.42 * s, 28),
    new THREE.MeshBasicMaterial({
      color: 0x5cf2ff,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.03;
  root.add(ring);

  root.add(box(0.2 * s, 0.3 * s, 0.2 * s, 0x1e2a4a, { y: 0 }));
  const leg2 = box(0.2 * s, 0.3 * s, 0.2 * s, 0x1e2a4a, { y: 0 });
  leg2.position.x = 0.18 * s;
  root.add(leg2);
  root.add(box(0.48 * s, 0.42 * s, 0.3 * s, 0x2b4cff, { y: 0.3 * s }));
  const pack = box(0.3 * s, 0.3 * s, 0.16 * s, 0x1a1a3a, { y: 0.38 * s });
  pack.position.z = 0.2 * s;
  root.add(pack);
  root.add(box(0.32 * s, 0.28 * s, 0.28 * s, 0xf0b090, { y: 0.72 * s }));
  root.add(box(0.36 * s, 0.18 * s, 0.36 * s, 0xff2d6a, { y: 0.96 * s })); // hat index-ish

  const gun = new THREE.Group();
  const barrel = box(0.12 * s, 0.12 * s, 0.62 * s, 0x222233, { y: 0.58 * s });
  barrel.position.z = -0.4 * s;
  gun.add(barrel);
  gun.position.set(0.36 * s, 0, 0);
  root.add(gun);

  const hpBg = new THREE.Mesh(
    new THREE.PlaneGeometry(0.85, 0.1),
    new THREE.MeshBasicMaterial({ color: 0x111111, transparent: true, opacity: 0.8 }),
  );
  hpBg.position.y = 1.55 * s;
  const hpBar = new THREE.Mesh(
    new THREE.PlaneGeometry(0.8, 0.07),
    new THREE.MeshBasicMaterial({ color: 0x3dff7a }),
  );
  hpBar.position.y = 1.55 * s;
  hpBar.position.z = 0.02;
  root.add(hpBg, hpBar);

  return { root, kind: "hero", hpBar, hpBg };
}

function makeEnemyVoxel(kind: string): Actor {
  const root = new THREE.Group();
  const isBoss = kind === "boss";
  const isElite = kind === "elite" || kind === "tank";
  const isTurret = kind === "turret" || kind === "shooter";
  const isDrone = kind === "drone";
  const s = isBoss ? 1.8 : 1.25;

  const ringCol = isBoss ? 0xffd166 : isElite ? 0xff6b2d : 0xff2d6a;
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.28 * s, 0.38 * s, 22),
    new THREE.MeshBasicMaterial({
      color: ringCol,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.03;
  root.add(ring);

  if (isBoss) {
    root.add(box(1.0, 0.55, 0.85, 0x5a2a8a, { y: 0, emissive: 0x3a1060 }));
    root.add(box(0.85, 0.9, 0.7, 0x7b3fb0, { y: 0.55, emissive: 0x401060 }));
    root.add(box(0.65, 0.5, 0.55, 0xff2d95, { y: 1.35, emissive: 0x801040 }));
  } else if (isTurret) {
    root.add(box(0.55 * s, 0.28 * s, 0.55 * s, 0x6a4a9a, { y: 0 }));
    root.add(box(0.38 * s, 0.5 * s, 0.38 * s, 0x9b6ad4, { y: 0.28 * s }));
    const gun = box(0.2 * s, 0.2 * s, 0.6 * s, 0xff6b9d, { y: 0.6 * s, emissive: 0x802040 });
    gun.position.z = -0.28 * s;
    root.add(gun);
  } else if (isDrone) {
    root.add(box(0.5 * s, 0.22 * s, 0.5 * s, 0xff4d6d, { y: 0.5 * s, emissive: 0x601020 }));
  } else if (isElite) {
    root.add(box(0.5 * s, 0.38 * s, 0.4 * s, 0x4a2a8a, { y: 0 }));
    root.add(box(0.6 * s, 0.75 * s, 0.42 * s, 0x6b3fbf, { y: 0.38 * s }));
    root.add(box(0.42 * s, 0.38 * s, 0.38 * s, 0x2a1a4a, { y: 1.1 * s }));
    const armL = box(0.22 * s, 0.75 * s, 0.16 * s, 0x5cf2ff, { y: 0.4 * s });
    armL.position.x = -0.45 * s;
    root.add(armL);
    const armR = box(0.22 * s, 0.75 * s, 0.16 * s, 0x5cf2ff, { y: 0.4 * s });
    armR.position.x = 0.45 * s;
    root.add(armR);
  } else {
    // red cube runner — like original stage 2
    root.add(box(0.42 * s, 0.42 * s, 0.42 * s, 0xff3b5c, { y: 0, emissive: 0x701020 }));
    root.add(box(0.22 * s, 0.14 * s, 0.22 * s, 0xffcccc, { y: 0.42 * s }));
  }

  const h = isBoss ? 2.4 : isElite ? 1.7 : 1.1;
  const hpBg = new THREE.Mesh(
    new THREE.PlaneGeometry(isBoss ? 1.3 : 0.75, 0.09),
    new THREE.MeshBasicMaterial({ color: 0x111111, transparent: true, opacity: 0.8 }),
  );
  hpBg.position.y = h;
  const hpBar = new THREE.Mesh(
    new THREE.PlaneGeometry(isBoss ? 1.25 : 0.7, 0.07),
    new THREE.MeshBasicMaterial({ color: isBoss ? 0xffd166 : 0xff4d6d }),
  );
  hpBar.position.y = h;
  hpBar.position.z = 0.02;
  root.add(hpBg, hpBar);

  return { root, kind, hpBar, hpBg };
}

export class View3D {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  hero: Actor;
  enemies = new Map<number, Actor>();
  bullets = new Map<number, THREE.Mesh>();
  pickups = new Map<number, THREE.Object3D>();
  coverGroup = new THREE.Group();
  floor: THREE.Mesh;
  grid: THREE.GridHelper;
  private disposed = false;
  private lastStage = -1;
  private sideProps: THREE.Object3D[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    this.renderer.setClearColor(0xa878f0, 1);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(0xa878f0, 22, 48);

    // Close portrait combat cam
    this.camera = new THREE.PerspectiveCamera(48, 1, 0.1, 80);
    this.camera.position.set(0, 11, 9);

    this.scene.add(new THREE.HemisphereLight(0xfff0ff, 0x7050c0, 1.15));
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    const key = new THREE.DirectionalLight(0xffffff, 0.95);
    key.position.set(3, 12, 5);
    this.scene.add(key);

    // Big bright floor
    this.floor = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 36),
      new THREE.MeshLambertMaterial({ color: 0xd0a8ff }),
    );
    this.floor.rotation.x = -Math.PI / 2;
    this.scene.add(this.floor);

    this.grid = new THREE.GridHelper(28, 28, 0x9a70e0, 0xb898f0);
    const gm = this.grid.material as THREE.Material | THREE.Material[];
    if (Array.isArray(gm)) gm.forEach((m) => { m.transparent = true; m.opacity = 0.55; });
    else {
      gm.transparent = true;
      gm.opacity = 0.55;
    }
    this.grid.position.y = 0.02;
    this.scene.add(this.grid);

    // Side buildings + sakura
    for (const side of [-1, 1]) {
      for (let i = -4; i <= 5; i++) {
        const z = i * 3.2;
        const h = 2.4 + ((i + 9) % 3) * 0.5;
        const b = box(1.8, h, 2.6, side < 0 ? 0xe85a6a : 0xd44a7a, { y: 0 });
        b.position.set(side * 7.4, 0, z);
        this.scene.add(b);
        this.sideProps.push(b);

        const trunk = box(0.22, 1.1, 0.22, 0x5a3a2a, { y: 0 });
        trunk.position.set(side * 5.6, 0, z + 1.2);
        this.scene.add(trunk);
        this.sideProps.push(trunk);
        const crown = new THREE.Mesh(
          new THREE.SphereGeometry(0.9, 8, 8),
          new THREE.MeshLambertMaterial({ color: 0xff8ec8 }),
        );
        crown.position.set(side * 5.6, 1.55, z + 1.2);
        this.scene.add(crown);
        this.sideProps.push(crown);
      }
    }

    // far gate / torii feel
    const gateL = box(0.35, 2.2, 0.35, 0xc0392b, { y: 0 });
    gateL.position.set(-2.2, 0, -11);
    const gateR = box(0.35, 2.2, 0.35, 0xc0392b, { y: 0 });
    gateR.position.set(2.2, 0, -11);
    const gateTop = box(5.2, 0.35, 0.45, 0xe74c3c, { y: 2.1 });
    gateTop.position.set(0, 0, -11);
    this.scene.add(gateL, gateR, gateTop);

    this.scene.add(this.coverGroup);
    this.hero = makeHeroVoxel();
    this.scene.add(this.hero.root);

    canvas.setAttribute("data-engine", "three.js-room-shooter");
  }

  resize(cssW: number, cssH: number) {
    this.renderer.setSize(cssW, cssH, false);
    this.camera.aspect = cssW / Math.max(1, cssH);
    this.camera.updateProjectionMatrix();
  }

  private world(x: number, y: number, roomW: number, roomH: number) {
    return {
      x: (x - roomW / 2) * SX,
      z: (y - roomH / 2) * SX,
    };
  }

  private rebuildCover(engine: GameEngine) {
    while (this.coverGroup.children.length) {
      const c = this.coverGroup.children.pop()!;
      this.coverGroup.remove(c);
      if (c instanceof THREE.Mesh) {
        c.geometry.dispose();
        (c.material as THREE.Material).dispose();
      }
    }
    const room = engine.room;
    for (const w of room.walls) {
      const ww = Math.max(0.4, w.w * SX);
      const wd = Math.max(0.4, w.h * SX);
      const m = box(ww, 0.65, wd, 0x8b8ba3, { y: 0 });
      const p = this.world(w.x + w.w / 2, w.y + w.h / 2, room.w, room.h);
      m.position.set(p.x, 0, p.z);
      this.coverGroup.add(m);
    }
    if (room.portal) {
      const portal = this.world(room.portal.x, room.portal.y, room.w, room.h);
      const arch = box(2.4, 0.18, 0.4, 0x3dff7a, { y: 0.02, emissive: 0x1a8030 });
      arch.position.set(portal.x, 0, portal.z);
      this.coverGroup.add(arch);
    }
  }

  private faceCam(obj: THREE.Object3D) {
    obj.quaternion.copy(this.camera.quaternion);
  }

  render(engine: GameEngine, cssW: number, cssH: number) {
    if (this.disposed) return;
    const s = engine;
    const room = s.room;

    if (s.stage !== this.lastStage) {
      this.lastStage = s.stage;
      const theme = room.theme;
      const floorCol =
        theme === "japan"
          ? 0xd0a8ff
          : theme === "factory"
            ? 0x7a8090
            : theme === "void"
              ? 0x3a2060
              : 0x9a78d8;
      (this.floor.material as THREE.MeshLambertMaterial).color.setHex(floorCol);
      this.renderer.setClearColor(theme === "void" ? 0x1a0a30 : 0xa878f0, 1);
      if (this.scene.fog instanceof THREE.Fog) {
        this.scene.fog.color.setHex(theme === "void" ? 0x1a0a30 : 0xa878f0);
      }
      this.rebuildCover(engine);
    }

    const hp = this.world(s.px, s.py, room.w, room.h);
    this.hero.root.position.set(hp.x, 0, hp.z);
    this.hero.root.rotation.y = Math.atan2(s.facing.x, s.facing.y);
    this.hero.root.visible = !(s.player.invuln > 0 && Math.floor(s.time * 16) % 2 === 0);
    if (this.hero.hpBar && this.hero.hpBg) {
      const r = Math.max(0.05, s.player.hp / s.player.maxHp);
      this.hero.hpBar.scale.x = r;
      this.hero.hpBar.position.x = -0.4 * (1 - r);
      this.faceCam(this.hero.hpBar);
      this.faceCam(this.hero.hpBg);
    }
    const skin = SKINS[s.meta.skin as keyof typeof SKINS];
    if (skin) {
      // hat is roughly child index 6
      const hat = this.hero.root.children.find(
        (c) => c instanceof THREE.Mesh && c.position.y > 1.0,
      ) as THREE.Mesh | undefined;
      if (hat && hat.material && "color" in hat.material) {
        (hat.material as THREE.MeshLambertMaterial).color.set(skin.color);
      }
    }

    const alive = new Set<number>();
    for (const e of s.enemies) {
      if (!e.alive) continue;
      alive.add(e.id);
      let a = this.enemies.get(e.id);
      if (!a) {
        a = makeEnemyVoxel(e.kind);
        this.enemies.set(e.id, a);
        this.scene.add(a.root);
      }
      const p = this.world(e.x, e.y, room.w, room.h);
      a.root.position.set(p.x, e.kind === "drone" ? 0.4 : 0, p.z);
      a.root.rotation.y = Math.atan2(s.px - e.x, s.py - e.y);
      if (a.hpBar && a.hpBg) {
        const r = Math.max(0.05, e.hp / e.maxHp);
        a.hpBar.scale.x = r;
        a.hpBar.position.x = -(a.kind === "boss" ? 0.6 : 0.35) * (1 - r);
        this.faceCam(a.hpBar);
        this.faceCam(a.hpBg);
      }
    }
    for (const [id, a] of this.enemies) {
      if (!alive.has(id)) {
        this.scene.remove(a.root);
        this.enemies.delete(id);
      }
    }

    const balive = new Set<number>();
    for (const b of s.bullets) {
      if (!b.alive) continue;
      balive.add(b.id);
      let m = this.bullets.get(b.id);
      if (!m) {
        m = new THREE.Mesh(
          b.laser
            ? new THREE.CapsuleGeometry(0.1, 0.6, 3, 6)
            : new THREE.SphereGeometry(b.fromPlayer ? 0.14 : 0.12, 8, 8),
          new THREE.MeshBasicMaterial({
            color: b.fromPlayer ? (b.laser ? 0xff2d95 : 0x7df9ff) : 0xff6b4d,
          }),
        );
        this.bullets.set(b.id, m);
        this.scene.add(m);
      }
      const p = this.world(b.x, b.y, room.w, room.h);
      m.position.set(p.x, 0.5, p.z);
    }
    for (const [id, m] of this.bullets) {
      if (!balive.has(id)) {
        this.scene.remove(m);
        m.geometry.dispose();
        (m.material as THREE.Material).dispose();
        this.bullets.delete(id);
      }
    }

    const palive = new Set<number>();
    for (const p of s.pickups) {
      if (!p.alive) continue;
      palive.add(p.id);
      let o = this.pickups.get(p.id);
      if (!o) {
        const col =
          p.kind === "coin" ? 0xffd166 : p.kind === "xp" ? 0x5cf2ff : p.kind === "heart" ? 0xff4d6d : 0xffd166;
        o = new THREE.Mesh(
          new THREE.BoxGeometry(0.28, 0.32, 0.1),
          new THREE.MeshBasicMaterial({ color: col }),
        );
        this.pickups.set(p.id, o);
        this.scene.add(o);
      }
      const w = this.world(p.x, p.y, room.w, room.h);
      o.position.set(w.x, 0.28 + Math.sin(s.time * 5 + p.id) * 0.08, w.z);
      o.rotation.y = s.time * 2.5;
    }
    for (const [id, o] of this.pickups) {
      if (!palive.has(id)) {
        this.scene.remove(o);
        this.pickups.delete(id);
      }
    }

    // Original-like: high behind player, street runs up the screen
    const camGoalX = hp.x;
    const camGoalY = 10.2;
    const camGoalZ = hp.z + 8.2;
    this.camera.position.x += (camGoalX - this.camera.position.x) * 0.16;
    this.camera.position.y += (camGoalY - this.camera.position.y) * 0.16;
    this.camera.position.z += (camGoalZ - this.camera.position.z) * 0.16;
    this.camera.lookAt(hp.x, 0.5, hp.z - 2.5);
    if (s.shake > 0.01) {
      this.camera.position.x += (Math.random() - 0.5) * s.shake * 0.3;
    }

    this.renderer.setSize(cssW, cssH, false);
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    this.renderer.dispose();
  }
}

export function createView3D(canvas: HTMLCanvasElement): View3D | null {
  try {
    return new View3D(canvas);
  } catch {
    return null;
  }
}
