import {
  AmbientLight,
  BoxGeometry,
  DirectionalLight,
  Group,
  Mesh,
  MeshStandardMaterial,
  OrthographicCamera,
  Scene,
  WebGLRenderer,
} from 'three'

// Orthographic projection keeps each stack centred over its switch on small screens.
export function bitScene(canvas: HTMLCanvasElement, weighted: boolean) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!context) return
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  const scene = new Scene()
  const camera = new OrthographicCamera(-6, 6, 2.4, -2.4, 0.1, 60)
  camera.position.set(0, 6, 18)
  camera.lookAt(0, 0, 0)
  const sun = new DirectionalLight(0xfffaff, 2.5)
  sun.position.set(-5, 9, 6)
  scene.add(sun, new AmbientLight(0xd0e7ff, 1.6))
  const geo = new BoxGeometry(0.68, 0.68, 0.68)
  const base = new BoxGeometry(2.14, 0.12, 1.2)
  const off = new MeshStandardMaterial({ color: 0x44567b })
  const colors = [0x9888ff, 0x55adff, 0x28dcb2, 0xffb443].map(
    (color) => new MeshStandardMaterial({ color }),
  )
  const stacks = colors.map((mat, i) => {
    const group = new Group()
    const count = weighted ? 8 >> i : 1
    const slab = new Mesh(base, off)
    slab.position.set(3 * i - 4.5, -1.7, 0)
    scene.add(slab)
    for (let j = 0; j < count; j++) {
      const cube = new Mesh(geo, mat)
      cube.position.set(count > 1 ? (j % 2) * 0.93 - 0.465 : 0, Math.floor(j / 2) * 0.79 + 0.41, 0)
      cube.rotation.y = -0.34
      group.add(cube)
    }
    group.position.set(slab.position.x, -1.61, 0)
    scene.add(group)
    return { group, slab, mat }
  })
  let raf = 0
  const draw = () => renderer.render(scene, camera)
  const resize = new ResizeObserver(() => {
    const w = Math.min(1200, Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2)))
    if (w) {
      renderer.setSize(w, Math.round(w * 0.4), false)
      draw()
    }
  })
  resize.observe(canvas)
  return {
    update(value: number, motion: boolean) {
      cancelAnimationFrame(raf)
      const start = performance.now(),
        from = stacks.map((s) => s.group.scale.y)
      function animate(now: number) {
        const u = motion ? Math.min(1, (now - start) / 340) : 1
        stacks.forEach(({ group, slab, mat }, i) => {
          const active = !!(value & (8 >> i))
          slab.material = active ? mat : off
          group.scale.y = from[i] + (Number(active) - from[i]) * (1 - (1 - u) ** 3)
          group.visible = group.scale.y > 0.002
        })
        draw()
        if (u < 1) raf = requestAnimationFrame(animate)
      }
      animate(start)
    },
    dispose() {
      cancelAnimationFrame(raf)
      resize.disconnect()
      geo.dispose()
      base.dispose()
      ;[off, ...colors].forEach((m) => m.dispose())
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
