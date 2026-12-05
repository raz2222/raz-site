import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react"
import * as THREE from "three"
import gsap from "gsap"
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js"
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js"
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js"
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js"
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js"
import { FLOOR_H, TOWER_D, TOWER_H, TOWER_W, floorAtV, floorCentreY } from "@/lib/tower"

export type TowerHandle = {
  focus: (floor: number) => void
  /** Flies to the floor and ends on black, ready for the tour to fade in. */
  enter: (floor: number) => Promise<void>
  /** From black, back out to the tower. */
  exit: () => Promise<void>
}

type Props = {
  availability: number[]
  selected: number
  onHover: (floor: number | null, x: number, y: number) => void
  onPick: (floor: number, viaTouch: boolean) => void
}

const FREE = new THREE.Color("#7fd49a")
const NONE = new THREE.Color("#e0a84a")

/** Lit windows for the neighbouring blocks, drawn once on a canvas. */
function windowsTexture() {
  const c = document.createElement("canvas")
  c.width = 64
  c.height = 128
  const g = c.getContext("2d")!
  g.fillStyle = "#14161c"
  g.fillRect(0, 0, 64, 128)
  for (let y = 4; y < 128; y += 10)
    for (let x = 4; x < 64; x += 10) {
      const on = Math.random()
      g.fillStyle = on > 0.62 ? `rgba(255,${190 + Math.random() * 40},120,${0.55 + on * 0.4})` : "#1d2029"
      g.fillRect(x, y, 6, 6)
    }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
}

/** Where the camera sits for a viewport: the tower fills most of the height
 * on a wide screen and about half of it on a phone, seen a little from below. */
function framing(w: number, h: number, fov: number) {
  const phone = w < 768
  const frac = phone ? 0.5 : 0.8
  const dist = TOWER_H / frac / (2 * Math.tan(THREE.MathUtils.degToRad(fov / 2)))
  return { dist: phone ? Math.max(dist, (TOWER_W * 1.7) / (w / h) / Math.tan(THREE.MathUtils.degToRad(fov / 2))) : dist, phone }
}

/** The tower in three.js, wrapped in its own render: the facade cut out of the
 * dusk photograph is the texture on every face, so it turns and still looks
 * like the picture. Hover finds the floor from the texture's v, the same
 * measurement the photo version used. */
export const TowerScene3D = forwardRef<TowerHandle, Props>(function TowerScene3D({ availability, selected, onHover, onPick }, ref) {
  const host = useRef<HTMLDivElement>(null)
  const veil = useRef<HTMLDivElement>(null)
  const barTop = useRef<HTMLDivElement>(null)
  const barBot = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [label, setLabel] = useState<{ f: number; x: number; y: number } | null>(null)

  const api = useRef<{
    setBand: (f: number, tone: THREE.Color) => void
    fly: (f: number) => Promise<void>
    back: () => Promise<void>
    busy: boolean
    paused: boolean
    pulse: () => void
    project: (f: number) => { x: number; y: number } | null
  } | null>(null)
  const state = useRef({ hover: null as number | null, selected, availability })
  state.current.selected = selected
  state.current.availability = availability
  const cb = useRef({ onHover, onPick })
  cb.current = { onHover, onPick }

  useEffect(() => {
    const el = host.current
    if (!el) return
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" })
    } catch {
      setFailed(true)
      return
    }
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.05
    el.appendChild(renderer.domElement)
    renderer.domElement.className = "absolute inset-0 h-full w-full"

    const scene = new THREE.Scene()
    scene.fog = new THREE.Fog(0x1a2448, 60, 220)
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 900)

    /* sky: the render's dusk, deep blue overhead to a warm band at the horizon */
    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(400, 48, 24),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: { sun: { value: new THREE.Vector3(1, 0.04, -0.35).normalize() } },
        vertexShader: "varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader: `varying vec3 vDir; uniform vec3 sun;
          void main(){
            float h = clamp(vDir.y, -0.2, 1.0);
            vec3 top = vec3(0.055,0.11,0.30);
            vec3 mid = vec3(0.26,0.22,0.42);
            vec3 low = vec3(0.98,0.56,0.34);
            vec3 c = mix(low, mid, smoothstep(0.0, 0.14, h));
            c = mix(c, top, smoothstep(0.12, 0.6, h));
            float s = max(dot(normalize(vDir), sun), 0.0);
            c += vec3(1.0,0.6,0.32) * pow(s, 18.0) * 0.55 + vec3(1.0,0.75,0.5) * pow(s, 400.0) * 1.6;
            if (h < 0.0) c = mix(c, vec3(0.06,0.08,0.14), smoothstep(0.0, -0.08, h));
            gl_FragColor = vec4(c, 1.0);
          }`,
      })
    )
    scene.add(sky)

    /* ground: a promenade strip, sand, and the sea toward the sunset */
    const sea = new THREE.Mesh(
      new THREE.PlaneGeometry(800, 800),
      new THREE.MeshStandardMaterial({ color: 0x1b2a4d, roughness: 0.18, metalness: 0.85 })
    )
    sea.rotation.x = -Math.PI / 2
    sea.position.set(400 + 14, -0.05, 0)
    scene.add(sea)
    const land = new THREE.Mesh(new THREE.PlaneGeometry(800, 800), new THREE.MeshStandardMaterial({ color: 0x24211f, roughness: 1 }))
    land.rotation.x = -Math.PI / 2
    land.position.set(-400 + 14, -0.04, 0)
    scene.add(land)
    const sand = new THREE.Mesh(new THREE.PlaneGeometry(6, 800), new THREE.MeshStandardMaterial({ color: 0x8a6f55, roughness: 1 }))
    sand.rotation.x = -Math.PI / 2
    sand.position.set(11, -0.03, 0)
    scene.add(sand)
    const walk = new THREE.Mesh(new THREE.PlaneGeometry(4, 800), new THREE.MeshStandardMaterial({ color: 0x5a4c40, roughness: 0.9 }))
    walk.rotation.x = -Math.PI / 2
    walk.position.set(6, -0.02, 0)
    scene.add(walk)
    // the promenade's lamps
    const lamp = new THREE.MeshBasicMaterial({ color: 0xffc98a })
    const lampGeo = new THREE.SphereGeometry(0.09, 8, 8)
    for (let z = -60; z <= 60; z += 4) {
      const m = new THREE.Mesh(lampGeo, lamp)
      m.position.set(7.6, 0.9, z)
      scene.add(m)
    }

    scene.add(new THREE.HemisphereLight(0x8a9cd8, 0x2a1d18, 0.9))
    const sunLight = new THREE.DirectionalLight(0xffb27a, 1.4)
    sunLight.position.set(60, 12, -20)
    scene.add(sunLight)

    /* the neighbourhood: low blocks inland, so the tower has a city around it */
    const winTex = windowsTexture()
    const rnd = (a: number, b: number) => a + Math.random() * (b - a)
    for (let i = 0; i < 46; i++) {
      const w = rnd(3, 6)
      const h = rnd(2.5, 7.5)
      const d = rnd(3, 6)
      const x = rnd(-70, -4)
      const z = rnd(-70, 70)
      if (Math.abs(z) < 8 && x > -12) continue
      const t = winTex.clone()
      t.repeat.set(w / 3, h / 3)
      t.needsUpdate = true
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.9, roughness: 0.9 })
      )
      m.position.set(x, h / 2, z)
      scene.add(m)
    }

    /* the tower: one box, the photographed facade on every face */
    const towerGroup = new THREE.Group()
    scene.add(towerGroup)
    const loader = new THREE.TextureLoader()
    const sideMat = (tint: number, repeatX: number) => new THREE.MeshBasicMaterial({ color: tint, toneMapped: false, userData: { repeatX } })
    const mats = [
      sideMat(0xb9b2ad, TOWER_D / TOWER_W), // +x, the sea side, catches the sunset
      sideMat(0x8a8a96, TOWER_D / TOWER_W), // -x
      new THREE.MeshStandardMaterial({ color: 0x2a2724 }), // roof
      new THREE.MeshStandardMaterial({ color: 0x1a1816 }), // underside
      sideMat(0xffffff, 1), // +z, the front: the photograph as taken
      sideMat(0x9b97a0, 1), // -z
    ]
    const tower = new THREE.Mesh(new THREE.BoxGeometry(TOWER_W, TOWER_H, TOWER_D), mats)
    tower.position.y = TOWER_H / 2
    towerGroup.add(tower)
    let alive = true
    loader.load("/tower-facade.webp", (tex) => {
      if (!alive) return tex.dispose()
      tex.colorSpace = THREE.SRGBColorSpace
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy()
      for (const m of mats) {
        if (!(m instanceof THREE.MeshBasicMaterial)) continue
        const r = m.userData.repeatX as number
        const t = r === 1 ? tex : tex.clone()
        if (r !== 1) {
          // the narrow sides show the middle of the facade, not a squashed whole
          t.repeat.set(r, 1)
          t.offset.set((1 - r) / 2, 0)
          t.needsUpdate = true
        }
        m.map = t
        m.needsUpdate = true
      }
      setReady(true)
    })

    /* the floor band: a lit shell one floor tall, and its edges for the bloom */
    const bandGeo = new THREE.BoxGeometry(TOWER_W + 0.16, FLOOR_H * 0.96, TOWER_D + 0.16)
    const bandMat = new THREE.MeshBasicMaterial({ color: FREE, transparent: true, opacity: 0.28, depthWrite: false, blending: THREE.AdditiveBlending })
    const band = new THREE.Mesh(bandGeo, bandMat)
    const edgeMat = new THREE.LineBasicMaterial({ color: FREE, transparent: true, opacity: 1 })
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(bandGeo), edgeMat)
    band.add(edges)
    band.raycast = () => {}
    edges.raycast = () => {}
    towerGroup.add(band)

    const composer = new EffectComposer(renderer)
    composer.addPass(new RenderPass(scene, camera))
    const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.55, 0.5, 0.78)
    composer.addPass(bloom)
    composer.addPass(new OutputPass())

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.06
    controls.enableZoom = false
    controls.enablePan = false
    controls.rotateSpeed = 0.45
    controls.minPolarAngle = Math.PI * 0.36
    controls.maxPolarAngle = Math.PI * 0.53
    controls.autoRotate = !reduce
    controls.autoRotateSpeed = 0.35
    controls.addEventListener("start", () => (controls.autoRotate = false))
    // vertical swipes keep scrolling the page; sideways ones turn the tower
    renderer.domElement.style.touchAction = "pan-y"

    let home = { pos: new THREE.Vector3(), target: new THREE.Vector3() }
    let flying = false
    const resize = () => {
      const w = el.clientWidth
      const h = el.clientHeight
      renderer.setSize(w, h)
      composer.setSize(w, h)
      bloom.resolution.set(w, h)
      camera.aspect = w / h
      const { dist, phone } = framing(w, h, camera.fov)
      // slide the picture so the tower clears the copy and the card
      camera.setViewOffset(w, h, phone ? 0 : w * 0.1, 0, w, h)
      camera.updateProjectionMatrix()
      const target = new THREE.Vector3(0, TOWER_H * 0.5, 0)
      const dir = flying ? null : camera.position.clone().sub(controls.target)
      const pos =
        dir && dir.lengthSq() > 0.01
          ? target.clone().add(dir.normalize().multiplyScalar(dist))
          : target.clone().add(new THREE.Vector3(0.38, -0.12, 1).normalize().multiplyScalar(dist))
      home = { pos: target.clone().add(new THREE.Vector3(0.38, -0.12, 1).normalize().multiplyScalar(dist)), target }
      if (!flying) {
        camera.position.copy(pos)
        controls.target.copy(target)
        controls.minDistance = controls.maxDistance = dist
      }
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(el)

    const setBand = (f: number, tone: THREE.Color) => {
      band.visible = true
      band.position.y = floorCentreY(f)
      bandMat.color.copy(tone)
      edgeMat.color.copy(tone)
    }

    const ray = new THREE.Raycaster()
    const ndc = new THREE.Vector2()
    const pick = (cx: number, cy: number) => {
      const r = renderer.domElement.getBoundingClientRect()
      ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1)
      ray.setFromCamera(ndc, camera)
      const hit = ray.intersectObject(tower, false)[0]
      if (!hit?.uv || hit.face?.normal.y) return null
      return floorAtV(hit.uv.y)
    }

    let down: { x: number; y: number } | null = null
    const onMove = (e: PointerEvent) => {
      if (flying || e.pointerType === "touch" || down) return
      const f = pick(e.clientX, e.clientY)
      if (f !== state.current.hover) {
        state.current.hover = f
        renderer.domElement.style.cursor = f ? "pointer" : "grab"
      }
      cb.current.onHover(f, e.clientX, e.clientY)
    }
    const onDown = (e: PointerEvent) => (down = { x: e.clientX, y: e.clientY })
    const onUp = (e: PointerEvent) => {
      const d = down
      down = null
      if (!d || flying || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) return
      const f = pick(e.clientX, e.clientY)
      if (f) cb.current.onPick(f, e.pointerType === "touch")
    }
    const onLeave = () => {
      state.current.hover = null
      cb.current.onHover(null, 0, 0)
    }
    const cvs = renderer.domElement
    cvs.addEventListener("pointermove", onMove)
    cvs.addEventListener("pointerdown", onDown)
    cvs.addEventListener("pointerup", onUp)
    cvs.addEventListener("pointerleave", onLeave)

    /* the fly-in: round to the front, rise to the floor, push in to the glass */
    const fly = (f: number) =>
      new Promise<void>((done) => {
        flying = true
        controls.enabled = false
        controls.autoRotate = false
        const y = floorCentreY(f)
        const tl = gsap.timeline({ onComplete: done })
        if (reduce) {
          tl.to({}, { duration: 0.01 })
          return
        }
        const p = camera.position
        const t = controls.target
        const proxy = { a: Math.atan2(p.x - t.x, p.z - t.z), r: Math.hypot(p.x - t.x, p.z - t.z), y: p.y, ty: t.y }
        const endA = 0.18
        tl.to(proxy, {
          a: endA,
          y: y + 0.4,
          ty: y,
          r: TOWER_D / 2 + 9,
          duration: 1.6,
          ease: "power2.inOut",
          onUpdate: () => {
            p.set(Math.sin(proxy.a) * proxy.r, proxy.y, Math.cos(proxy.a) * proxy.r)
            t.set(0, proxy.ty, 0)
            camera.lookAt(t)
          },
        })
        tl.to(proxy, {
          r: TOWER_D / 2 + 0.6,
          a: 0.02,
          duration: 1.1,
          ease: "power3.in",
          onUpdate: () => {
            p.set(Math.sin(proxy.a) * proxy.r, proxy.y, Math.cos(proxy.a) * proxy.r)
            camera.lookAt(t)
          },
        })
      })

    const back = () =>
      new Promise<void>((done) => {
        const p = camera.position
        const t = controls.target
        const finish = () => {
          controls.minDistance = controls.maxDistance = home.pos.distanceTo(home.target)
          controls.enabled = true
          flying = false
          done()
        }
        if (reduce) {
          p.copy(home.pos)
          t.copy(home.target)
          return finish()
        }
        const from = { x: p.x, y: p.y, z: p.z, ty: t.y }
        gsap.to(from, {
          x: home.pos.x,
          y: home.pos.y,
          z: home.pos.z,
          ty: home.target.y,
          duration: 1.6,
          ease: "power3.out",
          onUpdate: () => {
            p.set(from.x, from.y, from.z)
            t.set(0, from.ty, 0)
            camera.lookAt(t)
          },
          onComplete: finish,
        })
      })

    const v = new THREE.Vector3()
    const hw = TOWER_W / 2 + 0.08
    const hd = TOWER_D / 2 + 0.08
    /** The band's right edge on screen, so the label sits beside the tower at any angle. */
    const project = (f: number) => {
      const y = floorCentreY(f)
      let best: { x: number; y: number } | null = null
      for (const [x, z] of [[hw, hd], [hw, -hd], [-hw, hd], [-hw, -hd]]) {
        v.set(x, y, z).project(camera)
        if (v.z > 1) continue
        const sx = ((v.x + 1) / 2) * el.clientWidth
        if (!best || sx > best.x) best = { x: sx + 14, y: ((1 - v.y) / 2) * el.clientHeight }
      }
      return best
    }

    let pulseAt = -1e9
    api.current = { setBand, fly, back, busy: false, paused: false, pulse: () => (pulseAt = performance.now()), project }

    let frame = 0
    renderer.setAnimationLoop(() => {
      // nothing to draw under the black veil while the tour has the screen
      if (api.current?.paused) return
      if (!flying) controls.update()
      const f = state.current.hover ?? state.current.selected
      const free = (state.current.availability[f - 1] ?? 0) > 0
      setBand(f, free ? FREE : NONE)
      const now = performance.now()
      const flare = Math.max(0, 1 - (now - pulseAt) / 700)
      bandMat.opacity = 0.22 + Math.sin(now / 420) * 0.06 + flare * 0.45
      band.scale.setScalar(1 + flare * 0.06)
      composer.render()
      if (++frame % 3 === 0) {
        const pt = flying ? null : project(f)
        setLabel((old) => (pt ? (old && old.f === f && Math.abs(old.x - pt.x) < 0.5 && Math.abs(old.y - pt.y) < 0.5 ? old : { f, ...pt }) : null))
      }
    })

    return () => {
      alive = false
      api.current = null
      renderer.setAnimationLoop(null)
      ro.disconnect()
      controls.dispose()
      cvs.removeEventListener("pointermove", onMove)
      cvs.removeEventListener("pointerdown", onDown)
      cvs.removeEventListener("pointerup", onUp)
      cvs.removeEventListener("pointerleave", onLeave)
      scene.traverse((o) => {
        const m = o as THREE.Mesh
        m.geometry?.dispose()
        const mm = m.material as THREE.Material | THREE.Material[] | undefined
        for (const x of Array.isArray(mm) ? mm : mm ? [mm] : []) {
          ;(x as THREE.MeshBasicMaterial).map?.dispose()
          x.dispose()
        }
      })
      composer.dispose()
      renderer.dispose()
      el.removeChild(cvs)
    }
  }, [])

  useImperativeHandle(
    ref,
    () => ({
      focus() {
        api.current?.pulse()
      },
      async enter(f) {
        const a = api.current
        if (!a || a.busy) return
        a.busy = true
        const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
        gsap.to([barTop.current, barBot.current], { scaleY: 1, duration: reduce ? 0 : 0.8, ease: "power2.out" })
        await Promise.all([
          a.fly(f),
          gsap.to(veil.current, { opacity: 1, duration: reduce ? 0.25 : 0.7, delay: reduce ? 0 : 2.05, ease: "power1.in" }).then(),
        ])
        a.paused = true
        a.busy = false
      },
      async exit() {
        const a = api.current
        if (!a || a.busy) return
        a.busy = true
        a.paused = false
        const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
        gsap.to(veil.current, { opacity: 0, duration: reduce ? 0.25 : 0.9, ease: "power1.out" })
        gsap.to([barTop.current, barBot.current], { scaleY: 0, duration: reduce ? 0 : 1, delay: reduce ? 0 : 0.6, ease: "power2.inOut" })
        await a.back()
        a.busy = false
      },
    }),
    []
  )

  const shownFree = label ? (availability[label.f - 1] ?? 0) > 0 : true

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#0b1020]">
      {/* the photograph is the poster while three.js loads, and the fallback without WebGL */}
      <img
        src="/tower-dusk.webp"
        srcSet="/tower-dusk-sm.webp 1344w, /tower-dusk.webp 2688w"
        sizes="100vw"
        alt="הדמיית מגדל נוף בשעת דמדומים, מול הים"
        fetchPriority="high"
        draggable={false}
        className={`absolute inset-0 h-full w-full object-cover object-[12%_40%] transition-opacity duration-[1400ms] ${ready && !failed ? "opacity-0" : "opacity-100"}`}
      />
      <div ref={host} className={`absolute inset-0 transition-opacity duration-[1400ms] ${ready ? "opacity-100" : "opacity-0"}`} />

      {/* the copy side darkens so ivory type stays readable */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_left,rgba(8,7,6,.62),rgba(8,7,6,0)_52%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(to_top,rgba(8,7,6,.75),transparent)]" />

      {label && ready && (
        <div
          aria-hidden
          className="pointer-events-none absolute flex items-center gap-2"
          style={{ left: label.x, top: label.y, transform: "translateY(-50%)" }}
        >
          <span className={`block h-px w-7 ${shownFree ? "bg-free" : "bg-gold"}`} />
          <span className="num glass-dark rounded-sm px-2 py-0.5 font-display text-[15px] text-ink">{label.f}</span>
        </div>
      )}

      <div ref={barTop} className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[11vh] origin-top scale-y-0 bg-black" />
      <div ref={barBot} className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[11vh] origin-bottom scale-y-0 bg-black" />
      <div ref={veil} className="pointer-events-none absolute inset-0 z-10 bg-black opacity-0" />
    </div>
  )
})
