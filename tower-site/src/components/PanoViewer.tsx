import { useEffect, useRef } from "react"
import * as THREE from "three"
import gsap from "gsap"
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js"

export type Spot = { id: string; x: number; y: number; label: string }

type Stage = {
  load: (src: string, intro: boolean) => void
  aim: (x: number, y: number) => void
  settle: () => void
}

/** The direction, in the scene, of a point on the render (fractions of the
 * image). The sphere is mirrored so the image reads the right way round from
 * inside, then turned so the image's centre (the window wall) faces -z. */
function dirFor(x: number, y: number) {
  const phi = 2 * Math.PI * x
  const theta = Math.PI * y
  const v = new THREE.Vector3(Math.cos(phi) * Math.sin(theta), Math.cos(theta), Math.sin(phi) * Math.sin(theta))
  return v.applyAxisAngle(new THREE.Vector3(0, 1, 0), -Math.PI / 2)
}

/** A 360° room: the render on the inside of a sphere, the camera at its
 * centre. Drag to look around, wheel to lean in.
 *
 * There is no cut between rooms. Clicking a doorway turns toward it and leans
 * in; the next room is drawn on a second sphere over the first and fades up
 * while the lens eases back out, so one room dissolves into the next. The
 * field of view is kept narrow (62°, 72° upright), because a wide lens on an
 * equirectangular render is what bends the walls. */
export function PanoViewer({
  src,
  spots,
  intro,
  onSpot,
  onLoad,
}: {
  src: string
  spots: Spot[]
  intro?: boolean
  onSpot: (id: string) => void
  onLoad?: (src: string) => void
}) {
  const host = useRef<HTMLDivElement>(null)
  const layer = useRef<HTMLDivElement>(null)
  const stage = useRef<Stage | null>(null)
  const loaded = useRef(onLoad)
  loaded.current = onLoad
  const spotsRef = useRef(spots)
  spotsRef.current = spots
  const introRef = useRef(intro)
  introRef.current = intro

  useEffect(() => {
    const el = host.current
    if (!el) return
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    el.prepend(renderer.domElement)
    renderer.domElement.style.touchAction = "none"
    renderer.domElement.style.display = "block"

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 1100)
    camera.position.set(0, 0, 0.01)

    const geo = new THREE.SphereGeometry(500, 96, 64)
    geo.scale(-1, 1, 1)
    const make = () => {
      const mat = new THREE.MeshBasicMaterial({
        color: 0x000000,
        transparent: true,
        opacity: 1,
        depthTest: false,
        depthWrite: false,
      })
      const mesh = new THREE.Mesh(geo, mat)
      mesh.rotation.y = -Math.PI / 2
      scene.add(mesh)
      return mesh
    }
    let front = make()
    let back = make()
    back.visible = false

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.set(0, 0, 0)
    controls.enableZoom = false
    controls.enablePan = false
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.rotateSpeed = -0.28
    // the renders are least true near the poles; keep the gaze near the horizon
    controls.minPolarAngle = Math.PI * 0.3
    controls.maxPolarAngle = Math.PI * 0.7
    controls.autoRotate = !reduce
    controls.autoRotateSpeed = -0.3
    controls.addEventListener("start", () => (controls.autoRotate = false))

    let base = 62
    const lens = { fov: 62 }
    const applyFov = () => {
      camera.fov = lens.fov
      camera.updateProjectionMatrix()
    }
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      gsap.killTweensOf(lens)
      lens.fov = THREE.MathUtils.clamp(lens.fov + e.deltaY * 0.03, 35, base)
      applyFov()
    }
    renderer.domElement.addEventListener("wheel", onWheel, { passive: false })

    const resize = () => {
      const w = el.clientWidth
      const h = el.clientHeight
      renderer.setSize(w, h)
      camera.aspect = w / h
      const was = base
      base = w < h ? 72 : 62
      if (lens.fov === was) lens.fov = base
      applyFov()
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(el)

    /* turn the gaze toward a point on the render and lean in; the next room
     * waits for the turn to finish before it starts to dissolve in */
    let aiming: Promise<unknown> = Promise.resolve()
    const aim = (x: number, y: number) => {
      const d = dirFor(x, y)
      const from = new THREE.Spherical().setFromVector3(camera.position.clone().negate())
      const to = new THREE.Spherical().setFromVector3(d)
      // the short way round
      let dt = to.theta - from.theta
      dt = Math.atan2(Math.sin(dt), Math.cos(dt))
      const s = { t: from.theta, p: from.phi }
      controls.autoRotate = false
      controls.enabled = false
      aiming = gsap
        .to(s, {
          t: from.theta + dt,
          p: THREE.MathUtils.clamp(to.phi, controls.minPolarAngle, controls.maxPolarAngle),
          duration: reduce ? 0 : 0.7,
          ease: "power2.inOut",
          onUpdate: () => {
            camera.position.setFromSpherical(new THREE.Spherical(0.01, s.p, s.t)).negate()
            camera.lookAt(0, 0, 0)
          },
        })
        .then()
      gsap.to(lens, {
        fov: base - 22,
        duration: reduce ? 0 : 0.9,
        ease: "power2.in",
        onUpdate: applyFov,
      })
    }

    let token = 0
    const load = (url: string, first: boolean) => {
      const mine = ++token
      new THREE.TextureLoader().load(url, (tex) => {
        if (mine !== token || !stage.current) return tex.dispose()
        void aiming.then(() => mine === token && stage.current && show(tex, first, url))
      })
    }
    const show = (tex: THREE.Texture, first: boolean, url: string) => {
      tex.colorSpace = THREE.SRGBColorSpace
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy()
      tex.generateMipmaps = true
      tex.minFilter = THREE.LinearMipmapLinearFilter
      const m = back.material as THREE.MeshBasicMaterial
      m.map?.dispose()
      m.map = tex
      m.color.set(0xffffff)
      m.opacity = 0
      m.needsUpdate = true
      back.visible = true
      back.renderOrder = 1
      front.renderOrder = 0
      const swap = () => {
        front.visible = false
        ;[front, back] = [back, front]
        controls.enabled = true
      }
      if (first) {
        // the first room: already in place when the tour fades up; the lens
        // settles from a long focal length, the end of the push in
        m.opacity = 1
        swap()
        // held on a long focal length, the end of the push in, until the tour
        // is on screen; then it settles
        lens.fov = introRef.current && !reduce ? base - 26 : base
        applyFov()
      } else {
        gsap.to(m, {
          opacity: 1,
          duration: reduce ? 0.15 : 0.9,
          ease: "power1.inOut",
          onComplete: swap,
        })
        gsap.to(lens, {
          fov: base,
          duration: reduce ? 0 : 1.4,
          ease: "power2.out",
          onUpdate: applyFov,
        })
      }
      loaded.current?.(url)
    }
    const settle = () => gsap.to(lens, { fov: base, duration: reduce ? 0 : 2.4, ease: "power3.out", onUpdate: applyFov })
    stage.current = { load, aim, settle }

    const v = new THREE.Vector3()
    const look = new THREE.Vector3()
    renderer.setAnimationLoop(() => {
      if (controls.enabled) controls.update()
      renderer.render(scene, camera)
      // the doorways, drawn as page elements over the render
      const box = layer.current
      if (!box) return
      camera.getWorldDirection(look)
      const w = el.clientWidth
      const h = el.clientHeight
      const list = spotsRef.current
      for (let i = 0; i < box.children.length; i++) {
        const node = box.children[i] as HTMLElement
        const s = list[i]
        if (!s) continue
        const d = dirFor(s.x, s.y)
        const facing = d.dot(look)
        v.copy(d).multiplyScalar(100).project(camera)
        const on = facing > 0.25 && Math.abs(v.x) < 0.94 && Math.abs(v.y) < 0.8
        node.style.opacity = on ? String(Math.min(1, (facing - 0.25) * 4)) : "0"
        node.style.pointerEvents = on ? "auto" : "none"
        node.style.transform = `translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px) translate(-50%, -50%)`
      }
    })

    return () => {
      stage.current = null
      renderer.setAnimationLoop(null)
      ro.disconnect()
      controls.dispose()
      gsap.killTweensOf(lens)
      renderer.domElement.removeEventListener("wheel", onWheel)
      for (const mesh of [front, back]) {
        const m = mesh.material as THREE.MeshBasicMaterial
        m.map?.dispose()
        m.dispose()
      }
      geo.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  // the parent lets go of the intro once the tour is visible
  useEffect(() => {
    if (!intro) stage.current?.settle()
  }, [intro])

  const first = useRef(true)
  useEffect(() => {
    stage.current?.load(src, first.current)
    first.current = false
  }, [src])

  return (
    <div ref={host} className="absolute inset-0 cursor-grab overflow-hidden active:cursor-grabbing">
      <div ref={layer} className="pointer-events-none absolute inset-0">
        {spots.map((s) => (
          <button
            key={s.id + s.x}
            onClick={() => {
              stage.current?.aim(s.x, s.y)
              onSpot(s.id)
            }}
            className="hotspot absolute top-0 left-0 opacity-0"
            aria-label={`מעבר ל${s.label}`}
          >
            <span className="hotspot-dot" aria-hidden />
            <span className="hotspot-label">{s.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
