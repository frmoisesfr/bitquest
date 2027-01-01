import * as T from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import {
  BatchedRenderer,
  ParticleSystem,
  ConstantValue,
  SphereEmitter,
  Vector4,
  ConstantColor,
} from 'three.quarks'
import type { Island, Pose } from '../core/isle'
export type { Island, Pose } from '../core/isle'
export async function island(
  canvas: HTMLCanvasElement,
  map: Island | undefined,
  motion: boolean,
  gear: number[],
  stage: number,
  top = false,
) {
  const small = matchMedia('(max-width:680px)').matches || navigator.hardwareConcurrency <= 4
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: !small })
  if (!gl) throw Error('WebGL')
  const model = (await new GLTFLoader().loadAsync('./bitbot.glb')).scene
  const renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: !small })
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.35 : 2))
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-2, 2, 2, -2, 0.05, 80)
  const sun = new T.DirectionalLight(0xfffaff, 2.4),
    rim = new T.DirectionalLight(0x54fdee, 3.2)
  sun.position.set(-5, 9, 6)
  rim.position.set(6, 2, -5)
  scene.add(sun, rim, new T.HemisphereLight(0xdaecff, 0xa9a0ff, 1.9), model)
  const suit = gear.find((id) => [0, 1, 2, 8, 9, 11].includes(id)) ?? -1
  const palette: Record<number, number> = {
    0: 0x1ac4a9,
    1: 0xdd4aa7,
    2: 0xff9f28,
    8: 0xe32d51,
    9: 0x233359,
    11: 0x50fad4,
  }
  model.traverse((o) => {
    if (o instanceof T.Mesh && o.material.name === 'Suit' && suit >= 0)
      o.material.color.setHex(palette[suit])
  })
  const head = model.getObjectByName('Look')!,
    left = model.getObjectByName('ArmL')!,
    right = model.getObjectByName('ArmR')!,
    bootL = model.getObjectByName('FootL')!,
    bootR = model.getObjectByName('FootR')!
  const mats = new Map<number, T.MeshStandardMaterial>()
  function mesh(
    parent: T.Object3D,
    geom: T.BufferGeometry,
    x: number,
    y: number,
    z: number,
    color: number,
    lit = false,
  ) {
    if (!mats.has(color))
      mats.set(
        color,
        new T.MeshStandardMaterial({
          color,
          roughness: 0.48,
          metalness: 0.18,
          emissive: lit ? color : 0,
          emissiveIntensity: 0.42,
        }),
      )
    const obj = new T.Mesh(geom, mats.get(color))
    obj.position.set(x, y, z)
    parent.add(obj)
    return obj
  }
  const torus = new T.TorusGeometry(0.89, 0.026, 6, 40)
  if (stage >= 1 || gear.includes(6))
    mesh(model, torus, 0, 0.28, 0, 0x55ffef, true).rotation.x = Math.PI / 2
  if (stage >= 2)
    for (const d of [-1, 1])
      mesh(model, new T.ConeGeometry(0.19, 0.77, 5), d * 0.69, 1, -0.38, 0x7183fa).rotation.z =
        -d * 0.68
  if (stage >= 3 || gear.includes(4)) {
    const halo = mesh(head, torus, 0, 0.84, 0, 0xffc345, true)
    halo.scale.setScalar(0.52)
    halo.rotation.x = Math.PI / 2
  }
  if (stage >= 4)
    for (const d of [-1, 1])
      mesh(model, new T.OctahedronGeometry(0.15), d * 0.99, 1.3, 0, 0x24f7ff, true)
  if (stage >= 5)
    for (const d of [-1, 1]) mesh(model, torus, 0, 1.12, -0.45, 0xa783ff, true).rotation.y = d * 0.45
  if (gear.includes(3))
    mesh(head, new RoundedBoxGeometry(1.38, 0.13, 0.48, 2, 0.06), 0, 0.41, 0.53, 0x1a5dbe)
  if (gear.includes(5)) mesh(head, new T.ConeGeometry(0.73, 0.7, 9), 0, 0.76, 0, 0x742dc9)
  if (stage >= 6)
    mesh(model, new T.TorusGeometry(1.13, 0.038, 8, 50), 0, 0.76, 0, 0xffcb49, true).rotation.x = 1.65
  if (stage >= 7)
    for (const d of [-1, 1])
      mesh(model, new T.TorusGeometry(0.36, 0.055, 8, 40), d * 0.36, 2.95, 0, 0x71ffd9, true)
  if (gear.includes(12))
    for (const d of [-1, 1]) mesh(head, new T.SphereGeometry(0.12), d * 0.6, 0.71, 0, 0x65ffcb, true)
  if (gear.includes(10))
    for (const d of [-1, 1])
      mesh(head, new T.ConeGeometry(0.16, 0.42, 5), d * 0.52, 0.66, 0, 0xff906e).rotation.z = -d * 0.28
  const n = map?.size ?? 1,
    offset = (n - 1) / 2
  let gate: T.Mesh | undefined, lift: T.Mesh | undefined, helper: T.Group | undefined
  const portals: T.Mesh[] = []
  const gems = new Map<number, T.Mesh>()
  let controls: OrbitControls | undefined
  if (map) {
    camera.position.set(top ? 0 : 3.2, top ? 11 : 8.5, top ? 0.01 : 8)
    if (map.helper !== undefined) {
      helper = new T.Group()
      scene.add(helper)
      mesh(helper, new RoundedBoxGeometry(0.61, 0.53, 0.52, 3, 0.12), 0, 0.41, 0, 0xff983a)
      mesh(helper, new RoundedBoxGeometry(0.43, 0.2, 0.08, 2, 0.04), 0, 0.44, 0.27, 0x243264)
      mesh(helper, new T.CylinderGeometry(0.28, 0.2, 0.1), 0, 0.14, 0, 0x69fcfd, true)
    }
    const colors = [
      [0x33417e, 0x283569],
      [0x9c3c45, 0x642737],
      [0x128299, 0x165773],
      [0x572caa, 0x362077],
    ][map.theme ?? 0]
    controls = new OrbitControls(camera, canvas)
    controls.enablePan = false
    controls.enableDamping = false
    controls.enableZoom = false
    controls.enabled = !top
    controls.minPolarAngle = top ? 0 : 0.12
    controls.maxPolarAngle = 1.04
    controls.minAzimuthAngle = -0.63
    controls.maxAzimuthAngle = 0.63
    model.scale.setScalar(0.47)
    const tile = new RoundedBoxGeometry(0.963, 0.34, 0.963, 2, 0.088),
      wall = new RoundedBoxGeometry(0.81, 0.39, 0.81, 2, 0.12),
      diamond = new T.OctahedronGeometry(0.224)
    mesh(scene, new RoundedBoxGeometry(n + 0.09, 0.45, n + 0.09, 2, 0.2), 0, -0.43, 0, 0x142350)
    mesh(scene, new RoundedBoxGeometry(n + 0.13, 0.088, n + 0.13, 2, 0.04), 0, -0.36, 0, 0x3877f9, true)
    for (let i = 0; i < n * n; i++) {
      const x = (i % n) - offset,
        z = Math.floor(i / n) - offset
      mesh(scene, tile, x, -0.18, z, i === map.target ? 0x0fb69d : i === 0 ? 0x484ed9 : colors[i % 2])
      if (map.door === i)
        gate = mesh(scene, new RoundedBoxGeometry(0.94, 1, 0.25, 3, 0.06), x, 0.45, z, 0xff5038)
      if (map.plate === i)
        mesh(scene, new T.CylinderGeometry(0.34, 0.34, 0.16), x, 0.055, z, 0xffd441, true)
      if (map.platform === i)
        lift = mesh(
          scene,
          new RoundedBoxGeometry(0.87, 0.41, 0.87, 2, 0.09),
          x,
          -0.21,
          z,
          0x2ae7ee,
          true,
        )
      if (map.portal?.includes(i)) {
        const ring = mesh(scene, torus, x, 0.2, z, 0xd78aff, true)
        ring.scale.setScalar(0.43)
        portals.push(ring)
      }
      if (map.walls.includes(i)) {
        mesh(scene, wall, x, 0.18, z, 0x773562)
        for (const dir of [-1, 1])
          mesh(scene, new T.BoxGeometry(0.61, 0.034, 0.105), x, 0.39, z, 0xffad83, true).rotation.y =
            dir * 0.785
      }
      if (map.chips.includes(i)) gems.set(i, mesh(scene, diamond, x, 0.4, z, 0xffc343, true))
      if (i === map.target) {
        const end = mesh(scene, torus, x, 0.05, z, 0x78ffbf, true)
        end.rotation.x = Math.PI / 2
        end.scale.setScalar(0.43)
      }
    }
  } else {
    camera.position.set(0, 1.85, 8)
    camera.lookAt(0, 1.24, 0)
  }
  const batch = new BatchedRenderer()
  const material = new T.MeshBasicMaterial({
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
  })
  const particles = new ParticleSystem({
    duration: 2,
    looping: true,
    worldSpace: true,
    shape: new SphereEmitter({ radius: 0.05 }),
    startLife: new ConstantValue(0.6),
    startSpeed: new ConstantValue(map ? 0.95 : 1.75),
    startSize: new ConstantValue(map ? 0.065 : 0.075),
    startColor: new ConstantColor(
      gear.includes(13)
        ? new Vector4(0.96, 0.25, 1, 1)
        : gear.includes(7)
          ? new Vector4(1, 0.82, 0.16, 1)
          : new Vector4(0.24, 0.91, 1, 1),
    ),
    emissionOverTime: new ConstantValue(small ? 14 : 35),
    material,
  })
  if (motion) {
    scene.add(batch, particles.emitter)
    batch.addSystem(particles)
  }
  let pose: Pose = { x: 0, y: 0, dir: 0, taken: [] },
    from = new T.Vector3(-offset, 0, -offset),
    turn = 0,
    at = 0,
    duration = 0,
    raf = 0,
    visible = false,
    previous = 0
  const draw = () => renderer.render(scene, camera)
  function tick(now: number) {
    if (!visible) return
    const dt = Math.max(0, Math.min(0.055, (now - previous) / 1000))
    if (dt < 1 / (small ? 31 : 50) && motion) {
      raf = requestAnimationFrame(tick)
      return
    }
    previous = now
    const t = motion ? now / 1000 : 0,
      u = duration ? Math.min(1, Math.max(0, (now - at) / duration)) : 1,
      k = u * u * (3 - 2 * u)
    const bounce = Math.sin(u * Math.PI)
    model.position.set(
      T.MathUtils.lerp(from.x, pose.x - offset, k),
      map ? bounce * (pose.jump ? 0.89 : 0.12) : 0.065 * Math.sin(t * 2.7),
      T.MathUtils.lerp(from.z, pose.y - offset, k),
    )
    const target = map ? Math.PI / 2 - (pose.dir * Math.PI) / 2 : -0.31 + 0.14 * Math.sin(t * 1.6)
    model.rotation.y = turn + Math.atan2(Math.sin(target - turn), Math.cos(target - turn)) * k
    head.rotation.z = 0.074 * Math.sin(t * 2.1)
    left.rotation.z = pose.win ? -1.98 + 0.24 * Math.sin(t * 8) : -0.15
    right.rotation.z = pose.win || !map ? 1.55 + 0.37 * Math.sin(t * 6) : 0.15
    left.rotation.x = bootR.rotation.x = 0.58 * Math.sin(u * 2 * Math.PI)
    right.rotation.x = bootL.rotation.x = -left.rotation.x
    if (gate) gate.position.y = pose.open ? -0.5 : 0.45
    if (lift) lift.position.y = pose.raised ? 0.12 : -0.17
    portals.forEach((o) => {
      o.rotation.y = t * 1.6
      o.position.y = 0.35 + 0.05 * Math.sin(t * 5)
    })
    if (helper && map?.helper !== undefined) {
      const n2 = pose.buddy ?? map.helper
      helper.position.set(
        (n2 % n) - offset,
        0.06 + 0.045 * Math.sin(t * 5),
        Math.floor(n2 / n) - offset,
      )
      helper.rotation.y = Math.PI / 2 - ((pose.buddyDir ?? 0) * Math.PI) / 2
    }
    if (map && motion && !top) {
      camera.zoom = pose.win ? 1 + 0.075 * Math.sin(Math.min(1, (now - at) / 1600) * Math.PI) : 1
      camera.updateProjectionMatrix()
    }
    gems.forEach((g, i) => {
      g.visible = !pose.taken.includes(i)
      g.rotation.y = t * 1.9
      g.position.y = 0.4 + 0.06 * Math.sin(t * 3 + i)
    })
    if (motion) {
      particles.emitter.position.copy(model.position)
      particles.emitter.position.y += pose.win ? 0.83 : 0.09
      batch.update(dt)
    }
    draw()
    if (motion) raf = requestAnimationFrame(tick)
  }
  function update(next: Pose, ms = 0) {
    from.copy(model.position)
    turn = model.rotation.y
    at = performance.now()
    duration = motion ? ms : 0
    pose = next
    if (!motion) tick(at)
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    cancelAnimationFrame(raf)
    if (visible) tick(performance.now())
  })
  const resize = new ResizeObserver(() => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    const a = w / h,
      r = map ? Math.max(n * 0.65 + 0.43, (n * 0.61 + 0.49) * a) : Math.max(1.48 * a, 1.58)
    camera.left = -r
    camera.right = r
    camera.top = r / a
    camera.bottom = -r / a
    camera.updateProjectionMatrix()
    draw()
  })
  controls?.addEventListener('change', draw)
  resize.observe(canvas)
  observer.observe(canvas)
  return {
    update,
    dispose() {
      visible = false
      cancelAnimationFrame(raf)
      resize.disconnect()
      observer.disconnect()
      controls?.dispose()
      scene.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose()
          o.material.dispose()
        }
      })
      if (motion) particles.dispose()
      material.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
