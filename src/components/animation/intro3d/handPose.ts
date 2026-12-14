import { Bone, Quaternion, Vector3 } from 'three'

/**
 * Pose genggaman pena untuk model tangan WebXR (kerangka "datar": setiap ruas
 * adalah transform terpisah di bawah Armature, bukan rantai induk-anak).
 * Tiap jari ditekuk ruas demi ruas mengelilingi sumbu lebar telapak; posisi ruas
 * berikutnya dihitung ulang dari panjang ruas asli agar mesh tidak robek.
 */
export type FingerName = 'thumb' | 'index-finger' | 'middle-finger' | 'ring-finger' | 'pinky-finger'

/** Sudut tekuk (radian) per ruas: [proksimal, tengah, distal]. Jempol: [metakarpal, proksimal, distal]. */
export type GripAngles = Record<FingerName, [number, number, number]>

const CHAINS: Record<FingerName, string[]> = {
  thumb: ['thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal', 'thumb-tip'],
  'index-finger': [
    'index-finger-phalanx-proximal',
    'index-finger-phalanx-intermediate',
    'index-finger-phalanx-distal',
    'index-finger-tip',
  ],
  'middle-finger': [
    'middle-finger-phalanx-proximal',
    'middle-finger-phalanx-intermediate',
    'middle-finger-phalanx-distal',
    'middle-finger-tip',
  ],
  'ring-finger': [
    'ring-finger-phalanx-proximal',
    'ring-finger-phalanx-intermediate',
    'ring-finger-phalanx-distal',
    'ring-finger-tip',
  ],
  'pinky-finger': [
    'pinky-finger-phalanx-proximal',
    'pinky-finger-phalanx-intermediate',
    'pinky-finger-phalanx-distal',
    'pinky-finger-tip',
  ],
}

type Rest = { position: Vector3; quaternion: Quaternion }

export function captureRest(bones: Map<string, Bone>): Map<string, Rest> {
  const rest = new Map<string, Rest>()
  for (const [name, bone] of bones)
    rest.set(name, { position: bone.position.clone(), quaternion: bone.quaternion.clone() })
  return rest
}

/**
 * Terapkan sudut tekuk. `axis` = sumbu tekuk jari (lebar telapak, ruang Armature),
 * `thumbAxis` = sumbu tekuk jempol.
 */
export function applyGrip(
  bones: Map<string, Bone>,
  rest: Map<string, Rest>,
  angles: GripAngles,
  axis: Vector3,
  thumbAxis: Vector3,
) {
  const step = new Quaternion()
  const cumulative = new Quaternion()
  const offset = new Vector3()
  for (const finger of Object.keys(CHAINS) as FingerName[]) {
    const chain = CHAINS[finger]
    const a = angles[finger]
    const ax = finger === 'thumb' ? thumbAxis : axis
    cumulative.identity()
    let prevNew: Vector3 | null = null
    chain.forEach((name, k) => {
      const bone = bones.get(name)
      const r = rest.get(name)
      if (!bone || !r) return
      if (k === 0) {
        bone.position.copy(r.position)
      } else {
        const prevRest = rest.get(chain[k - 1])!
        offset.copy(r.position).sub(prevRest.position).applyQuaternion(cumulative)
        bone.position.copy(prevNew!).add(offset)
      }
      if (k < 3) cumulative.premultiply(step.setFromAxisAngle(ax, a[k]))
      bone.quaternion.copy(r.quaternion).premultiply(cumulative)
      prevNew = bone.position.clone()
    })
  }
}
