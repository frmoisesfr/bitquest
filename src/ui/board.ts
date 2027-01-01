import * as T from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import type { FrameCPU, Unit } from '../core/machine'
export function board(canvas: HTMLCanvasElement, choose: (key: Unit) => void) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!gl) return
  const renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true })
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-7, 7, 5, -5, 0.1, 80)
  camera.position.set(1, 14, 9)
  const controls = new OrbitControls(camera, canvas)
  controls.enablePan = false
  controls.enableZoom = false
  controls.minPolarAngle = 0.1
  controls.maxPolarAngle = 1.05
  controls.maxAzimuthAngle = 0.48
  controls.minAzimuthAngle = -0.48
  const draw = () => renderer.render(scene, camera)
  controls.addEventListener('change', draw)
  const sun = new T.DirectionalLight(0xfffaff, 2.4)
  sun.position.set(-5, 9, 5)
  scene.add(sun, new T.AmbientLight(0xccddff, 1.8))
  const box = new T.BoxGeometry()
  const mats = new Map<number, T.MeshStandardMaterial>()
  function block(x: number, y: number, z: number, w: number, h: number, d: number, col: number) {
    if (!mats.has(col)) mats.set(col, new T.MeshStandardMaterial({ color: col, roughness: 0.5 }))
    const obj = new T.Mesh(box, mats.get(col)!)
    obj.position.set(x, y, z)
    obj.scale.set(w, h, d)
    scene.add(obj)
    return obj
  }
  block(0, -0.3, 0, 12, 0.55, 8, 0x0d3340)
  block(1.58, 0.025, -0.28, 7.35, 0.08, 6.6, 0x142447)
  for (let i = 0; i < 32; i++) block(-5.4 + i * 0.34, -0.03, 3.8, 0.21, 0.08, 0.42, 0xf5bd66)
  const targets: T.Object3D[] = [],
    textures: T.CanvasTexture[] = []
  const units = {} as Record<Unit, T.Vector3>
  function chip(id: Unit, title: string, x: number, z: number, w: number, color: number) {
    units[id] = new T.Vector3(x, 1.36, z)
    for (let j = 0; j < 8; j++)
      for (const s of [-1, 1])
        block(x + ((j - 3.5) * w) / 8, 0.21, z + s * 0.91, 0.15, 0.23, 0.46, 0xe6bd6d)
    block(x, 0.32, z, w + 0.14, 0.45, 1.78, color)
    const top = block(x, 0.61, z, w, 0.36, 1.62, 0x0c1327)
    top.userData.id = id
    targets.push(top)
    const image = document.createElement('canvas')
    image.width = 512
    image.height = 256
    const ctx = image.getContext('2d')!
    ctx.fillStyle = '#111b31'
    ctx.fillRect(0, 0, 512, 256)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#' + color.toString(16).padStart(6, '0')
    ctx.font = 'bold 112px monospace'
    ctx.fillText(title, 256, 140)
    const map = new T.CanvasTexture(image)
    map.colorSpace = T.SRGBColorSpace
    textures.push(map)
    const label = new T.Mesh(new T.PlaneGeometry(w - 0.05, 1.59), new T.MeshBasicMaterial({ map }))
    label.rotation.x = -Math.PI / 2
    label.position.set(x, 0.801, z)
    scene.add(label)
  }
  chip('rom', 'ROM', -4, -2, 2.65, 0xfbb868)
  chip('ram', 'RAM', -4, 2, 2.65, 0x5de9b2)
  chip('control', 'CU', 0.1, -2, 2.6, 0x66ceff)
  chip('acc', 'ACC', 0.1, 2, 2.6, 0xff99cf)
  chip('alu', 'ALU', 3.65, 0, 2.6, 0xbaa1ff)
  const cables: T.Mesh[] = []
  for (const x of [-4, 0.1, 3.65])
    for (let i = -1; i <= 1; i++) block(x + i * 0.17, 0.12, 0, 0.07, 0.07, 4, 0x236182)
  for (let i = -1; i <= 1; i++) block(-0.15, 0.11, i * 0.17, 8, 0.06, 0.07, 0x45a2b3)
  const halo = block(0, 0.15, 0, 3.05, 0.08, 2.45, 0x52e6f4)
  const packet = Array.from({ length: 6 }, () => block(0, 1.5, 0, 0.17, 0.17, 0.17, 0xffdf75))
  const wire = new T.MeshBasicMaterial({ color: 0x50e7ee, transparent: true, opacity: 0.65 })
  const tracer = new T.Raycaster()
  let down = [0, 0],
    raf = 0
  function press(e: PointerEvent) {
    down = [e.clientX, e.clientY]
  }
  function pick(e: PointerEvent) {
    if (Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return
    const r = canvas.getBoundingClientRect()
    tracer.setFromCamera(
      new T.Vector2(((e.clientX - r.left) * 2) / r.width - 1, 1 - ((e.clientY - r.top) * 2) / r.height),
      camera,
    )
    const hit = tracer.intersectObjects(targets)[0]
    if (hit) choose(hit.object.userData.id)
  }
  canvas.addEventListener('pointerdown', press)
  canvas.addEventListener('pointerup', pick)
  const resize = new ResizeObserver(() => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    renderer.setPixelRatio(Math.min(2, devicePixelRatio))
    renderer.setSize(w, h, false)
    const a = w / h,
      range = Math.max(7.7, 5.75 * a)
    camera.left = -range
    camera.right = range
    camera.top = range / a
    camera.bottom = -range / a
    camera.updateProjectionMatrix()
    draw()
  })
  resize.observe(canvas)
  return {
    update(frame: FrameCPU, duration: number) {
      cancelAnimationFrame(raf)
      const a = units[frame.from],
        b = units[frame.to]
      halo.position.set(b.x, 0.15, b.z)
      for (const line of cables) scene.remove(line)
      cables.length = 0
      const points = [a, new T.Vector3(a.x, a.y, 0), new T.Vector3(b.x, b.y, 0), b]
      for (let i = 0; i < 3; i++) {
        const v = points[i],
          w = points[i + 1],
          mesh = new T.Mesh(box, wire)
        mesh.position.lerpVectors(v, w, 0.5)
        mesh.scale.set(Math.abs(w.x - v.x) + 0.05, 0.05, Math.abs(w.z - v.z) + 0.05)
        if (!a.equals(b)) scene.add(mesh)
        cables.push(mesh)
      }
      const start = performance.now()
      function animate(now: number) {
        const u = duration ? Math.min(1, (now - start) / duration) : 1
        packet.forEach((p, i) => {
          const k = Math.min(2.999, Math.max(0, 3.6 * u - i * 0.12)),
            j = Math.floor(k)
          p.position.lerpVectors(points[j], points[j + 1], k - j)
          p.visible = !a.equals(b)
        })
        draw()
        if (u < 1) raf = requestAnimationFrame(animate)
      }
      animate(start)
    },
    reset() {
      controls.reset()
      draw()
    },
    dispose() {
      cancelAnimationFrame(raf)
      controls.dispose()
      resize.disconnect()
      canvas.removeEventListener('pointerdown', press)
      canvas.removeEventListener('pointerup', pick)
      scene.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose()
          o.material.dispose()
        }
      })
      wire.dispose()
      textures.forEach((t) => t.dispose())
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
