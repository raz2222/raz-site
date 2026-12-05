import { useEffect, useRef } from "react"
import * as THREE from "three"
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js"

type Stage = { mat: THREE.MeshBasicMaterial; renderer: THREE.WebGLRenderer; reset: () => void }

/** A 360° room: the equirectangular render on the inside of a sphere, the
 * camera at its centre. Drag to look around, wheel to lean in. It turns slowly
 * on its own until the visitor touches it. The renderer is built once; a new
 * `src` only swaps the texture, so moving between rooms costs one image. */
export function PanoViewer({ src, onLoad }: { src: string; onLoad?: (src: string) => void }) {
  const host = useRef<HTMLDivElement>(null)
  const stage = useRef<Stage | null>(null)
  const loaded = useRef(onLoad)
  loaded.current = onLoad

  useEffect(() => {
    const el = host.current
    if (!el) return
    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    el.appendChild(renderer.domElement)
    renderer.domElement.style.touchAction = "none"

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1100)
    camera.position.set(0, 0, 0.01)

    const geo = new THREE.SphereGeometry(500, 64, 40)
    geo.scale(-1, 1, 1)
    const mat = new THREE.MeshBasicMaterial({ color: 0x000000 })
    const sphere = new THREE.Mesh(geo, mat)
    // the renders put the window wall at the centre of the image; face it
    sphere.rotation.y = -Math.PI / 2
    scene.add(sphere)

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.set(0, 0, 0)
    controls.enableZoom = false
    controls.enablePan = false
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.rotateSpeed = -0.3
    controls.minPolarAngle = Math.PI * 0.18
    controls.maxPolarAngle = Math.PI * 0.82
    controls.autoRotate = !reduce
    controls.autoRotateSpeed = -0.35
    controls.addEventListener("start", () => (controls.autoRotate = false))

    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      camera.fov = THREE.MathUtils.clamp(camera.fov + e.deltaY * 0.03, 40, 85)
      camera.updateProjectionMatrix()
    }
    renderer.domElement.addEventListener("wheel", onWheel, { passive: false })

    const resize = () => {
      const w = el.clientWidth
      const h = el.clientHeight
      renderer.setSize(w, h)
      camera.aspect = w / h
      // a phone held upright sees too little of the room at 75°
      camera.fov = w < h ? 85 : 75
      camera.updateProjectionMatrix()
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(el)

    const reset = () => {
      camera.position.set(0, 0, 0.01)
      controls.target.set(0, 0, 0)
      controls.autoRotate = !reduce
      controls.update()
    }
    stage.current = { mat, renderer, reset }

    renderer.setAnimationLoop(() => {
      controls.update()
      renderer.render(scene, camera)
    })

    return () => {
      stage.current = null
      renderer.setAnimationLoop(null)
      ro.disconnect()
      controls.dispose()
      renderer.domElement.removeEventListener("wheel", onWheel)
      mat.map?.dispose()
      mat.dispose()
      geo.dispose()
      renderer.dispose()
      el.removeChild(renderer.domElement)
    }
  }, [])

  useEffect(() => {
    let alive = true
    new THREE.TextureLoader().load(src, (tex) => {
      const s = stage.current
      if (!alive || !s) return tex.dispose()
      tex.colorSpace = THREE.SRGBColorSpace
      tex.anisotropy = s.renderer.capabilities.getMaxAnisotropy()
      const old = s.mat.map
      s.mat.map = tex
      s.mat.color.set(0xffffff)
      s.mat.needsUpdate = true
      old?.dispose()
      s.reset()
      loaded.current?.(src)
    })
    return () => {
      alive = false
    }
  }, [src])

  return <div ref={host} className="absolute inset-0 cursor-grab active:cursor-grabbing" />
}
