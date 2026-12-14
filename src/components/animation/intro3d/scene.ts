import {
  ACESFilmicToneMapping,
  BoxGeometry,
  CanvasTexture,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Fog,
  Group,
  HemisphereLight,
  Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Quaternion,
  RepeatWrapping,
  Scene,
  SkinnedMesh,
  SphereGeometry,
  SpotLight,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector3,
  WebGLRenderer,
  type Bone,
} from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

import { applyGrip, captureRest, type GripAngles } from './handPose'
import { kitabPageCanvas, leatherCanvas, paperCanvas, shelfCanvas, woodCanvas } from './textures'

export type IntroLine = { text: string; big: boolean }

export type WritingScene = {
  /** Gambar satu frame. p = progres 0..1, holding = sedang ditekan, t = detik. */
  render(p: number, holding: boolean, t: number): void
  /** Kemiringan kamera halus mengikuti pointer (-0.5..0.5). */
  setPointer(nx: number, ny: number): void
  /** Animasi akhir: tangan terangkat, kamera menyelam ke motto. */
  dive(): Promise<void>
  resize(): void
  dispose(): void
}

type Options = { lines: IntroLine[]; arabicFont: string; lowPower: boolean }

// Ukuran dunia dalam meter: meja ±1,5 m, kertas tulisan ±34 × 25,5 cm.
const SHEET_W = 0.34
const SHEET_H = 0.255
const HAND_URL = '/models/hand-right.glb'

/** Pose genggaman tripod — dicari numerik agar ujung jempol menjepit ruas distal telunjuk. */
const GRIP: GripAngles = {
  thumb: [1.2, 0.2, 0.5],
  'index-finger': [1.1, 1.2, 0.5],
  'middle-finger': [1.2, 1.3, 0.6],
  'ring-finger': [1.35, 1.45, 0.9],
  'pinky-finger': [1.4, 1.45, 0.9],
}
const FINGER_AXIS = new Vector3(0, 0, 1)
const THUMB_AXIS = new Vector3(-0.33, -0.67, 0.67).normalize()

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const easeIn = (t: number) => t * t * t
const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

function tween(duration: number, onUpdate: (t: number) => void): Promise<void> {
  return new Promise((resolve) => {
    const start = performance.now()
    const step = (now: number) => {
      const t = clamp01((now - start) / (duration * 1000))
      onUpdate(t)
      if (t < 1) requestAnimationFrame(step)
      else resolve()
    }
    requestAnimationFrame(step)
  })
}

function tex(canvas: HTMLCanvasElement, srgb = true): CanvasTexture {
  const t = new CanvasTexture(canvas)
  if (srgb) t.colorSpace = SRGBColorSpace
  t.anisotropy = 4
  return t
}

/** Pena tinta: ujung di titik asal, badan sepanjang +Y. */
function buildPen(): Group {
  const pen = new Group()
  const gold = new MeshStandardMaterial({ color: '#d4ac52', metalness: 1, roughness: 0.25 })
  const lacquer = new MeshPhysicalMaterial({
    color: '#0b2140',
    roughness: 0.28,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
  })
  const grip = new MeshStandardMaterial({ color: '#111418', roughness: 0.4 })
  const add = (geo: CylinderGeometry | ConeGeometry, mat: Material, y: number) => {
    const m = new Mesh(geo, mat)
    m.position.y = y
    m.castShadow = true
    pen.add(m)
  }
  const nib = new ConeGeometry(0.0042, 0.02, 20, 1, true)
  nib.scale(1, 1, 0.45) // mata pena pipih
  add(nib, gold, 0.01)
  add(new CylinderGeometry(0.0045, 0.0042, 0.026, 24), grip, 0.033)
  add(new CylinderGeometry(0.0056, 0.0056, 0.004, 24), gold, 0.048)
  add(new CylinderGeometry(0.0058, 0.0055, 0.12, 24), lacquer, 0.11)
  add(new CylinderGeometry(0.006, 0.006, 0.004, 24), gold, 0.168)
  add(new CylinderGeometry(0.0045, 0.0058, 0.014, 24), lacquer, 0.177)
  return pen
}

export async function createWritingScene(
  canvas: HTMLCanvasElement,
  opts: Options,
): Promise<WritingScene> {
  const { lines, arabicFont, lowPower } = opts
  const renderer = new WebGLRenderer({
    canvas,
    antialias: !lowPower,
    powerPreference: 'high-performance',
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowPower ? 1.25 : 1.75))
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.8
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFSoftShadowMap

  const scene = new Scene()
  scene.background = new Color('#070f1a')
  scene.fog = new Fog('#070f1a', 0.9, 2.4)

  const camera = new PerspectiveCamera(32, 1, 0.005, 6)
  const camBase = new Vector3(-0.05, 0.5, 0.44)
  const lookBase = new Vector3(0.05, 0, -0.06)
  const look = lookBase.clone()
  const pointer = { x: 0, y: 0, cx: 0, cy: 0 }

  // ---- Cahaya: lampu meja hangat + langit malam redup ----
  scene.add(new HemisphereLight('#2c4466', '#080604', 0.4))
  const lamp = new SpotLight('#ffc27a', 9, 3, 0.55, 0.85, 1.8)
  lamp.position.set(0.46, 0.6, -0.3)
  lamp.target.position.set(0.02, 0, 0.0)
  lamp.castShadow = true
  lamp.shadow.mapSize.set(lowPower ? 512 : 1024, lowPower ? 512 : 1024)
  lamp.shadow.bias = -0.0006
  lamp.shadow.radius = 4
  scene.add(lamp, lamp.target)
  const fill = new PointLight('#ffb36b', 0.6, 1.4, 2)
  fill.position.set(-0.3, 0.25, 0.25)
  scene.add(fill)

  const disposables: Array<{ dispose(): void }> = []
  const track = <T extends { dispose(): void }>(x: T) => (disposables.push(x), x)

  // ---- Tekstur foto (Figma AI, public/textures) + model tangan, dimuat paralel ----
  // Bila sebuah tekstur gagal dimuat, dipakai tekstur prosedural sebagai cadangan.
  const loader = new TextureLoader()
  const photo = (name: string) =>
    loader
      .loadAsync(`/textures/${name}.webp`)
      .then((t) => {
        t.colorSpace = SRGBColorSpace
        t.anisotropy = lowPower ? 4 : 8
        return track(t)
      })
      .catch(() => null)
  const [gltf, deskPhoto, paperPhoto, leatherPhoto, shelfPhoto] = await Promise.all([
    new GLTFLoader().loadAsync(HAND_URL),
    photo('desk'),
    photo('paper'),
    photo('leather'),
    photo('shelf'),
  ])
  const paperImage = (paperPhoto?.image as CanvasImageSource | undefined) ?? null

  // ---- Meja kayu tua ----
  const woodSize = lowPower ? 512 : 1024
  const woodTex = deskPhoto ?? track(tex(woodCanvas(woodSize)))
  woodTex.wrapS = woodTex.wrapT = RepeatWrapping
  woodTex.repeat.set(deskPhoto ? 1.25 : 1.6, deskPhoto ? 0.75 : 1)
  const desk = new Mesh(
    track(new BoxGeometry(1.6, 0.05, 0.95)),
    track(new MeshStandardMaterial({ map: woodTex, roughness: 0.62, metalness: 0 })),
  )
  desk.position.set(0, -0.025, -0.08)
  desk.receiveShadow = true
  scene.add(desk)

  // ---- Dinding & rak kitab di belakang meja ----
  {
    const wall = new Mesh(
      track(new PlaneGeometry(2.6, 1.3)),
      // Foto rak sudah membawa cahayanya sendiri → material tanpa pencahayaan.
      shelfPhoto
        ? track(new MeshBasicMaterial({ map: shelfPhoto, color: new Color(0.62, 0.62, 0.62) }))
        : track(
            new MeshStandardMaterial({
              map: track(tex(shelfCanvas(lowPower ? 1024 : 2048, lowPower ? 512 : 1024))),
              roughness: 1,
            }),
          ),
    )
    wall.scale.y = shelfPhoto ? 1.13 : 1 // rasio foto 16:9
    wall.position.set(0.1, 0.55, -0.7)
    scene.add(wall)
  }

  // ---- Kertas tulisan (melengkung halus) ----
  const TW = lowPower ? 1024 : 2048
  const TH = Math.round((TW * SHEET_H) / SHEET_W)
  const paperBase = paperCanvas(TW, TH, { ruled: true, seed: 5, image: paperImage })
  const textCanvas = document.createElement('canvas')
  textCanvas.width = TW
  textCanvas.height = TH
  const tctx = textCanvas.getContext('2d')!
  const textTex = track(tex(textCanvas))
  const sheetGeo = track(new PlaneGeometry(SHEET_W, SHEET_H, 32, 2))
  {
    const pos = sheetGeo.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) / (SHEET_W / 2)
      pos.setZ(i, 0.004 * x * x) // tepi kiri-kanan sedikit terangkat
    }
    sheetGeo.computeVertexNormals()
  }
  const sheet = new Mesh(
    sheetGeo,
    track(new MeshStandardMaterial({ map: textTex, roughness: 0.92 })),
  )
  sheet.rotation.x = -Math.PI / 2
  sheet.position.set(0, 0.0015, 0)
  sheet.receiveShadow = true
  scene.add(sheet)

  // Tata letak baris (kanan → kiri), dihitung sekali.
  const marginR = TW * 0.08
  const baseSize = Math.round(TW * 0.052)
  const layout = lines.map((line, i) => {
    const size = line.big ? Math.round(baseSize * 1.55) : baseSize
    const y = TH * 0.16 + i * baseSize * 1.62 + (line.big ? baseSize * 0.55 : 0)
    tctx.font = `${size}px ${arabicFont}`
    const width = tctx.measureText(line.text).width
    return { ...line, size, y, width, right: TW - marginR }
  })
  let lastDrawn = -1
  const drawText = (p: number) => {
    if (Math.abs(p - lastDrawn) < 0.0015 && p < 1) return
    lastDrawn = p
    tctx.drawImage(paperBase, 0, 0)
    tctx.direction = 'rtl'
    tctx.textAlign = 'right'
    tctx.textBaseline = 'alphabetic'
    layout.forEach((l, i) => {
      const r = clamp01(p * layout.length - i)
      if (r <= 0) return
      tctx.save()
      tctx.beginPath()
      tctx.rect(l.right - l.width * r - 4, l.y - l.size * 1.2, l.width * r + 8, l.size * 1.7)
      tctx.clip()
      tctx.font = `${l.size}px ${arabicFont}`
      tctx.fillStyle = l.big ? '#7a5c18' : '#14233b'
      tctx.fillText(l.text, l.right, l.y)
      tctx.restore()
    })
    textTex.needsUpdate = true
  }
  const canvasToWorld = (cx: number, cy: number, out: Vector3) =>
    out.set((cx / TW - 0.5) * SHEET_W, 0.0016, (cy / TH - 0.5) * SHEET_H)

  // ---- Properti meja: kitab terbuka, tumpukan kitab, botol tinta, lampu ----
  const filler = lines.map((l) => l.text)
  const pageSize = lowPower ? 512 : 768
  const props = new Group()
  scene.add(props)
  {
    const kitab = new Group()
    const leather = leatherPhoto ?? track(tex(leatherCanvas(256, [70, 40, 22], 21)))
    const cover = new Mesh(
      track(new BoxGeometry(0.36, 0.012, 0.25)),
      track(new MeshStandardMaterial({ map: leather, roughness: 0.75 })),
    )
    cover.position.y = 0.006
    cover.castShadow = cover.receiveShadow = true
    kitab.add(cover)
    for (const side of [-1, 1]) {
      const page = new Mesh(
        track(new BoxGeometry(0.17, 0.014, 0.235)),
        track(
          new MeshStandardMaterial({
            map: track(
              tex(
                kitabPageCanvas(
                  pageSize,
                  Math.round(pageSize * 1.38),
                  arabicFont,
                  side > 0 ? 2 : 9,
                  filler,
                  paperImage,
                ),
              ),
            ),
            roughness: 0.95,
          }),
        ),
      )
      page.position.set(side * 0.088, 0.019, 0)
      page.rotation.z = side * -0.06
      page.castShadow = page.receiveShadow = true
      kitab.add(page)
    }
    kitab.position.set(-0.42, 0, -0.2)
    kitab.rotation.y = 0.32
    props.add(kitab)

    const colors: Array<[number, number, number]> = [
      [90, 30, 25],
      [30, 50, 70],
      [60, 45, 25],
    ]
    // Warna pengganti (multiply di atas foto kulit): marun, biru tua, cokelat.
    const tints = ['#d08a7a', '#8fa6c4', '#ffffff']
    let y = 0
    colors.forEach((c, i) => {
      const h = 0.035 + i * 0.006
      const pagesMat = track(new MeshStandardMaterial({ color: '#e3d3ad', roughness: 0.95 }))
      const coverMat = track(
        new MeshStandardMaterial({
          map: leatherPhoto ?? track(tex(leatherCanvas(256, c, 30 + i))),
          color: leatherPhoto ? tints[i] : '#ffffff',
          roughness: 0.7,
        }),
      )
      // Sisi kanan & depan memperlihatkan tepi halaman yang menguning.
      const book = new Mesh(track(new BoxGeometry(0.2 - i * 0.012, h, 0.27 - i * 0.015)), [
        pagesMat,
        coverMat,
        coverMat,
        coverMat,
        pagesMat,
        coverMat,
      ])
      book.position.set(0.44 + i * 0.006, y + h / 2, -0.3 + i * 0.01)
      book.rotation.y = -0.18 + i * 0.12
      book.castShadow = book.receiveShadow = true
      props.add(book)
      y += h
    })

    const glass = new Mesh(
      track(new CylinderGeometry(0.024, 0.028, 0.05, 32)),
      track(
        new MeshPhysicalMaterial({
          color: '#0c1626',
          roughness: 0.08,
          metalness: 0,
          clearcoat: 1,
          transparent: true,
          opacity: 0.88,
        }),
      ),
    )
    glass.position.set(0.26, 0.025, -0.08)
    glass.castShadow = true
    const cap = new Mesh(
      track(new CylinderGeometry(0.014, 0.014, 0.012, 24)),
      track(new MeshStandardMaterial({ color: '#b9913f', metalness: 1, roughness: 0.35 })),
    )
    cap.position.set(0.26, 0.056, -0.08)
    props.add(glass, cap)

    const brass = track(
      new MeshStandardMaterial({ color: '#a88238', metalness: 1, roughness: 0.4 }),
    )
    const lampGroup = new Group()
    const base = new Mesh(track(new CylinderGeometry(0.07, 0.08, 0.018, 32)), brass)
    base.position.y = 0.009
    const stem = new Mesh(track(new CylinderGeometry(0.006, 0.006, 0.5, 12)), brass)
    stem.position.y = 0.26
    const arm = new Mesh(track(new CylinderGeometry(0.005, 0.005, 0.2, 12)), brass)
    arm.position.set(-0.08, 0.5, 0.03)
    arm.rotation.z = Math.PI / 2.6
    const shade = new Mesh(
      track(new ConeGeometry(0.075, 0.09, 32, 1, true)),
      track(
        new MeshStandardMaterial({
          color: '#163b2c',
          metalness: 0.5,
          roughness: 0.45,
          side: DoubleSide,
        }),
      ),
    )
    shade.position.set(-0.16, 0.6, 0.06)
    shade.rotation.z = 0.5
    const bulb = new Mesh(
      track(new SphereGeometry(0.018, 16, 12)),
      track(
        new MeshStandardMaterial({ color: '#ffd9a0', emissive: '#ffbf6b', emissiveIntensity: 4 }),
      ),
    )
    bulb.position.set(-0.155, 0.575, 0.06)
    lampGroup.add(base, stem, arm, shade, bulb)
    lampGroup.position.set(0.62, 0, -0.36)
    lampGroup.traverse((o) => ((o as Mesh).castShadow = true))
    props.add(lampGroup)
  }

  // ---- Tangan (model ter-rig) + pena + lengan baju ----
  const rig = new Group() // titik asal = ujung pena
  scene.add(rig)
  const pen = buildPen()
  rig.add(pen)

  const hand = gltf.scene
  const bones = new Map<string, Bone>()
  hand.traverse((o) => {
    if ((o as Bone).isBone) bones.set(o.name, o as Bone)
    const m = o as SkinnedMesh
    if (m.isSkinnedMesh) {
      m.material = track(
        new MeshPhysicalMaterial({
          color: '#8d6248',
          roughness: 0.62,
          sheen: 0.5,
          sheenColor: new Color('#f2c2a4'),
          sheenRoughness: 0.7,
        }),
      )
      m.castShadow = true
      m.frustumCulled = false
    }
  })
  applyGrip(bones, captureRest(bones), GRIP, FINGER_AXIS, THUMB_AXIS)
  hand.updateMatrixWorld(true)
  const local = (name: string) =>
    hand.worldToLocal(bones.get(name)!.getWorldPosition(new Vector3()))
  const pinch = local('thumb-tip').lerp(local('index-finger-phalanx-distal'), 0.5)
  // Arah badan pena di ruang tangan: dari jepitan keluar lewat sela jempol–telunjuk,
  // sedikit ke arah punggung tangan (telapak menghadap +X pada model ini).
  const web = local('thumb-metacarpal')
    .lerp(local('index-finger-metacarpal'), 0.55)
    .add(new Vector3(-0.022, 0, -0.022))
  const penBack = web.sub(pinch).normalize()
  const align = new Quaternion().setFromUnitVectors(penBack, new Vector3(0, 1, 0))
  const handHolder = new Group()
  handHolder.add(hand)
  hand.quaternion.copy(align)
  hand.position.copy(pinch.clone().applyQuaternion(align).negate()).add(new Vector3(0, 0.038, 0))
  rig.add(handHolder)

  // Lengan baju: dari pergelangan menjauhi jari.
  const forearmLocal = new Vector3()
  {
    hand.updateMatrixWorld(true)
    const wrist = rig.worldToLocal(bones.get('wrist')!.getWorldPosition(new Vector3()))
    const knuckle = rig.worldToLocal(
      bones.get('middle-finger-metacarpal')!.getWorldPosition(new Vector3()),
    )
    const dir = wrist.clone().sub(knuckle).normalize()
    forearmLocal.copy(dir)
    const sleeve = new Mesh(
      track(new CylinderGeometry(0.034, 0.045, 0.3, 28, 1, true)),
      track(new MeshStandardMaterial({ color: '#12284a', roughness: 0.95, side: DoubleSide })),
    )
    sleeve.position.copy(wrist.clone().add(dir.clone().multiplyScalar(0.16)))
    sleeve.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), dir)
    sleeve.castShadow = true
    rig.add(sleeve)
  }

  // Orientasi rig di dunia dari dua arah: pena condong ke kanan-belakang (ke bahu
  // penulis) dan lengan rebah ke kanan-bawah menuju penulis.
  const penDir = new Vector3(0.32, 0.78, 0.54).normalize()
  const basis = (a: Vector3, b: Vector3) => {
    const x = a.clone().normalize()
    const y = b
      .clone()
      .sub(x.clone().multiplyScalar(b.dot(x)))
      .normalize()
    return new Matrix4().makeBasis(x, y, x.clone().cross(y))
  }
  const forearmWorld = new Vector3(0.42, 0.16, 0.9)
  const rot = basis(penDir, forearmWorld).multiply(
    basis(new Vector3(0, 1, 0), forearmLocal).transpose(),
  )
  rig.quaternion.setFromRotationMatrix(rot)
  const rigBaseQuat = rig.quaternion.clone()

  // ---- Ukuran & kamera ----
  const resize = () => {
    const w = canvas.clientWidth || window.innerWidth
    const h = canvas.clientHeight || window.innerHeight
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    // Layar tegak (HP): kamera mundur & sudut pandang lebih lebar agar kertas muat.
    const portrait = w / h < 1
    camera.fov = portrait ? 44 : 33
    camBase.set(-0.05, portrait ? 0.68 : 0.5, portrait ? 0.5 : 0.44)
    camera.updateProjectionMatrix()
  }
  resize()
  camera.position.copy(camBase)
  camera.lookAt(look)

  const tip = new Vector3()
  const jitter = new Quaternion()
  let diving = false

  const render = (p: number, holding: boolean, t: number) => {
    if (!diving) {
      drawText(p)
      // Ujung pena di tepi kiri tulisan yang sedang terisi (RTL).
      let active = 0
      layout.forEach((_, i) => {
        if (clamp01(p * layout.length - i) > 0) active = i
      })
      const l = layout[active]
      const r = clamp01(p * layout.length - active)
      canvasToWorld(l.right - l.width * r, l.y - l.size * 0.25, tip)
      const speed = holding ? 34 : 8
      const amp = holding ? 0.0026 : 0.001
      rig.position.set(
        tip.x + Math.sin(t * speed) * amp,
        tip.y + Math.abs(Math.sin(t * speed * 0.5)) * amp * 0.6,
        tip.z + Math.cos(t * speed * 1.3) * amp * 0.6,
      )
      jitter.setFromAxisAngle(penDir, holding ? Math.sin(t * 29) * 0.05 : Math.sin(t * 2) * 0.015)
      rig.quaternion.copy(jitter).multiply(rigBaseQuat)
      // Kamera bergeser halus mengikuti pointer.
      pointer.cx += (pointer.x - pointer.cx) * 0.06
      pointer.cy += (pointer.y - pointer.cy) * 0.06
      camera.position.set(camBase.x + pointer.cx * 0.08, camBase.y - pointer.cy * 0.05, camBase.z)
      camera.lookAt(look)
    }
    renderer.render(scene, camera)
  }

  const dive = async () => {
    diving = true
    drawText(1)
    const motto = layout[layout.length - 1]
    const target = canvasToWorld(
      motto.right - motto.width / 2,
      motto.y - motto.size * 0.3,
      new Vector3(),
    )
    const startPos = camera.position.clone()
    const startLook = look.clone()
    const rigStart = rig.position.clone()
    const above = new Vector3(target.x, 0.2, target.z + 0.05)
    const loop = () => renderer.render(scene, camera)
    // 1) Tangan terangkat keluar bingkai, kamera naik tegak di atas halaman.
    await tween(0.9, (k) => {
      const e = easeInOut(k)
      rig.position.copy(rigStart).add(new Vector3(0.25 * e, 0.3 * e, 0.25 * e))
      camera.position.lerpVectors(startPos, above, e)
      look.lerpVectors(startLook, target, e)
      camera.lookAt(look)
      loop()
    })
    // 2) Menyelam ke motto.
    await tween(1.0, (k) => {
      const e = easeIn(k)
      camera.position.lerpVectors(above, new Vector3(target.x, 0.012, target.z + 0.004), e)
      camera.lookAt(target)
      loop()
    })
  }

  const dispose = () => {
    disposables.forEach((d) => d.dispose())
    scene.traverse((o: Object3D) => {
      const m = o as Mesh
      if (m.geometry) m.geometry.dispose()
      const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : []
      mats.forEach((mat: Material & { map?: Texture | null }) => {
        mat.map?.dispose()
        mat.dispose()
      })
    })
    renderer.dispose()
  }

  drawText(0)
  return {
    render,
    setPointer: (nx, ny) => {
      pointer.x = nx
      pointer.y = ny
    },
    dive,
    resize,
    dispose,
  }
}
