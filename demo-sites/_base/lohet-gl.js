/* לוהט · התצוגה התלת־ממדית של "מה יש בפנים". זה קובץ המקור: הוא נארז עם three.js
   לקובץ אחד, demo-sites/lohet/gl.js, ונטען רק כשפותחים בורגר שיש לכל רכיביו מודל.
   אריזה מחדש (three ו-esbuild לא תלויות של הריפו, מתקינים אותן בתיקייה זמנית):
     npm i three esbuild && NODE_PATH=$PWD/node_modules npx esbuild <repo>/demo-sites/_base/lohet-gl.js \
       --bundle --format=esm --minify --outfile=<repo>/demo-sites/lohet/gl.js
   המודלים ב-lohet/models נדחסו כך (בלי meshopt, כדי שלא יידרש WebAssembly תחת ה-CSP):
     npx @gltf-transform/cli optimize in.glb out.glb --texture-size 1024 --texture-compress webp --compress quantize --simplify-ratio 0.5
   builder.js מחזיק את מצב המנה ומזיז "פרוקסי" לכל שכבה עם GSAP; כאן רק מציירים אותו. */
import {
  Box3, BufferGeometry, Color, Float32BufferAttribute, Mesh, DirectionalLight, Group, PerspectiveCamera, PMREMGenerator,
  NeutralToneMapping, Scene, SRGBColorSpace, Vector3, WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/* קוטר כל רכיב ביחידות הבמה (הלחמנייה היא 230), והגובה המרבי שלו: מודל שיצא עבה מדי נמעך.
   over: פרוסה שנמסה (גבינה). המודל מיושר לעובי thick, וכל מה שיוצא מעבר לרדיוס over (שפת הקציצה)
   מתקפל למטה. המצב השטוח והמצב המקופל הם שני קצוות של morph, ו-melt של השכבה נע ביניהם */
const SPEC = {
  top: { file: 'top', d: 230, max: 96, env: 0.85 },
  bottom: { file: 'bottom', d: 230, max: 48 },
  patty: { file: 'patty', d: 236, max: 30 },
  cheddar: { file: 'cheddar', d: 222, thick: 6, over: 119, bend: 11, env: 0.95 },
  pickles: { file: 'pickle', d: 70, max: 9, ring: 4, r: 64, env: 0.9 },
  onion: { file: 'onion', d: 176, max: 15 },
  sauce: { file: 'sauce', d: 196, max: 9 },
};
export const KINDS = Object.keys(SPEC);

const loader = new GLTFLoader();
const cache = {}, ready = {};
/* פרוסה שטוחה, ומטרת morph שבה הפינות יורדות סביב עיגול ברדיוס over */
function drape(scene, s) {
  scene.updateMatrixWorld(true);
  const parts = [], box = new Box3(), v = new Vector3();
  scene.traverse((o) => {
    if (!o.isMesh) return;
    const src = o.geometry.attributes.position, pos = new Float32Array(src.count * 3);
    for (let i = 0; i < src.count; i++) { v.fromBufferAttribute(src, i).applyMatrix4(o.matrixWorld); v.toArray(pos, i * 3); box.expandByPoint(v); }
    parts.push({ o, pos });
  });
  const size = box.getSize(new Vector3()), mid = box.getCenter(new Vector3());
  const k = s.d / Math.max(size.x, size.z), ky = s.thick / size.y, top = 1.25, arc = s.bend * top;
  const holder = new Group();
  for (const { o, pos } of parts) {
    const bent = new Float32Array(pos.length);
    for (let i = 0; i < pos.length; i += 3) {
      const x = (pos[i] - mid.x) * k, y = (pos[i + 1] - box.min.y) * ky, z = (pos[i + 2] - mid.z) * k;
      pos[i] = x; pos[i + 1] = y; pos[i + 2] = z;
      const r = Math.hypot(x, z), d = r - s.over;
      let r2 = r, drop = 0;
      if (d > 0) {
        if (d <= arc) { const a = d / s.bend; r2 = s.over + s.bend * Math.sin(a); drop = s.bend * (1 - Math.cos(a)); }
        else { const e = d - arc; r2 = s.over + s.bend * Math.sin(top) + e * Math.cos(top); drop = s.bend * (1 - Math.cos(top)) + e * Math.sin(top); }
      }
      const f = r ? r2 / r : 1;
      bent[i] = x * f; bent[i + 1] = y - drop; bent[i + 2] = z * f;
    }
    const geo = new BufferGeometry(), to = new BufferGeometry();
    geo.setIndex(o.geometry.index); to.setIndex(o.geometry.index);
    geo.setAttribute('position', new Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', o.geometry.attributes.uv);
    to.setAttribute('position', new Float32BufferAttribute(bent, 3));
    geo.computeVertexNormals(); to.computeVertexNormals();
    geo.morphAttributes.position = [to.attributes.position];
    geo.morphAttributes.normal = [to.attributes.normal];
    holder.add(new Mesh(geo, o.material));
  }
  return { holder, h: s.thick };
}

function model(kind) {
  const s = SPEC[kind];
  return cache[kind] || (cache[kind] = loader.loadAsync('models/' + s.file + '.glb').then((g) => {
    const obj = g.scene;
    /* אוכל הוא לא מתכת: בלי מפת המתכתיות הסביבה הלבנה לא משתקפת בו והצבע המקורי נשמר */
    obj.traverse((o) => {
      const m = o.material; if (!m) return;
      m.metalness = 0; m.metalnessMap = null; m.envMapIntensity = s.env == null ? 0.55 : s.env;
      if (s.tint) m.color = new Color(s.tint);
      m.needsUpdate = true;
    });
    if (s.over) return (ready[kind] = drape(obj, s));
    const box = new Box3().setFromObject(obj), size = box.getSize(new Vector3()), mid = box.getCenter(new Vector3());
    const k = s.d / Math.max(size.x, size.z), ky = Math.min(k, s.max / size.y);
    obj.scale.set(k, ky, k);
    obj.position.set(-mid.x * k, -box.min.y * ky, -mid.z * k);
    const holder = new Group(); holder.add(obj);
    return (ready[kind] = { holder, h: size.y * ky });
  }));
}

export async function createView(stage, kinds) {
  await Promise.all(kinds.map(model));
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  const canvas = renderer.domElement; canvas.className = 'bx-gl';
  stage.insertBefore(canvas, stage.firstChild);

  const scene = new Scene();
  const pm = new PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const key = new DirectionalLight(0xfff0dc, 2.1); key.position.set(-260, 520, 380); scene.add(key);
  const camera = new PerspectiveCamera(26, 1, 10, 6000);
  const root = new Group(); scene.add(root);

  const items = [];
  const state = { s: 1, rx: 62, rz: -28 };
  let dist = 1500, want = 1500, raf = 0, w = 0, h = 0;

  function size() {
    const r = stage.getBoundingClientRect(); if (!r.width || !r.height) return;
    w = r.width; h = r.height; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(size); ro.observe(stage); size();

  function frame() {
    raf = requestAnimationFrame(frame);
    dist += (want - dist) * 0.08;
    const e = (90 - state.rx) * Math.PI / 180;
    camera.position.set(0, Math.sin(e) * dist, Math.cos(e) * dist); camera.lookAt(0, 0, 0);
    root.rotation.y = state.rz * Math.PI / 180; root.scale.setScalar(state.s);
    for (const it of items) {
      const p = it.p, o = Math.max(0, Math.min(1, p.opacity));
      it.obj.visible = p.visible && o > 0.02;
      it.obj.position.set(p.x, p.z, -p.y);
      it.obj.rotation.y = (it.yaw + p.rotationZ) * Math.PI / 180;
      it.obj.scale.setScalar(p.scale * (0.35 + 0.65 * o));
      for (const m of it.soft) m.morphTargetInfluences[0] = p.melt;
    }
    renderer.render(scene, camera);
  }

  return {
    canvas, state,
    /* מוסיף שכבה ומחזיר את הפרוקסי ש-GSAP מזיז, ואת גובה השכבה */
    add(kind, yaw) {
      const s = SPEC[kind], m = ready[kind], obj = new Group();
      if (s.ring) for (let i = 0; i < s.ring; i++) {
        const c = m.holder.clone(), a = i / s.ring * Math.PI * 2 + 0.5;
        c.position.set(Math.cos(a) * s.r, 0, Math.sin(a) * s.r); c.rotation.y = a * 1.7; obj.add(c);
      } else obj.add(m.holder.clone());
      root.add(obj);
      const soft = []; obj.traverse((o) => { if (o.morphTargetInfluences) soft.push(o); });
      const it = { obj, soft, yaw: yaw || 0, p: { x: 0, y: 0, z: 0, rotationZ: 0, opacity: 1, scale: 1, melt: 1, visible: true } };
      items.push(it);
      return { p: it.p, h: m.h };
    },
    /* טוען מראש רכיבים שעוד לא נטענו, לפני שמוסיפים אותם */
    ensure(list) { return Promise.all(list.map(model)); },
    clear() { for (const it of items) root.remove(it.obj); items.length = 0; },
    /* מרחק המצלמה לפי גובה הערימה, כדי שהבורגר הפתוח ייכנס כולו לבמה */
    fit(total, now) {
      const tall = total * 0.9 + 190, wide = 400 / Math.max(0.4, camera.aspect);
      want = Math.max(tall, wide) / (2 * Math.tan(13 * Math.PI / 180)) * 1.12;
      if (now) dist = want;
    },
    start() { size(); if (!raf) raf = requestAnimationFrame(frame); },
    stop() { cancelAnimationFrame(raf); raf = 0; },
  };
}
