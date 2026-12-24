import { Bone, Color, Group, Quaternion, ShaderMaterial, SkinnedMesh, Vector3 } from 'three'
import type { Object3D, Texture } from 'three'
import { mood, paintGLSL } from '../world/mood'
import { meadowGLSL } from '../world/terrain'

/** Poses the bunny's skeleton. Angles are pitch in the bunny's own frame: positive tips a forward-pointing bone down. */
type Keys = readonly (readonly [number, number])[]
const curve = (keys: Keys, t: number) => { // smooth through the keys, flat at the ends
  let i = 1; while (i < keys.length - 1 && keys[i][0] < t) i++
  const [ta, a] = keys[i - 1], [tb, b] = keys[i], before = keys[Math.max(0, i - 2)], after = keys[Math.min(keys.length - 1, i + 1)], span = tb - ta
  const u = Math.min(1, Math.max(0, (t - ta) / span)), m0 = i === 1 ? 0 : (b - before[1]) / (tb - before[0]) * span, m1 = i === keys.length - 1 ? 0 : (after[1] - a) / (after[0] - ta) * span
  const u2 = u * u, u3 = u2 * u
  return (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * b + (u3 - u2) * m1
}
// One hop, phase 0 to 1: gather, push off (.33), stretch, reach, front paws land (.66), hind feet swing under (.8), settle.
const hop = {
  hips: [[0, 0], [.16, .1], [.33, -.46], [.48, -.1], [.66, .34], [.8, .1], [.9, -.05], [1, 0]],
  back: [[0, 0], [.16, .16], [.33, -.14], [.46, -.2], [.62, .22], [.76, .34], [.9, .08], [1, 0]],
  thigh: [[0, 0], [.16, -.16], [.33, 1.2], [.44, 1.55], [.58, .4], [.7, -.5], [.8, -.3], [.9, -.04], [1, 0]],
  shin: [[0, 0], [.16, .12], [.33, -.42], [.44, -.02], [.58, .3], [.7, -.42], [.8, .02], [1, 0]],
  foot: [[0, 0], [.2, .02], [.33, 1.3], [.44, 2.5], [.58, 1.5], [.7, .1], [.78, 0], [1, 0]],
  toe: [[0, 0], [.2, -.05], [.31, .25], [.37, 1.7], [.46, 2.5], [.58, 1.5], [.7, .1], [.78, 0], [1, 0]],
  arm: [[0, 0], [.16, .12], [.3, -.3], [.48, -1.0], [.66, -.62], [.78, .5], [.9, .08], [1, 0]],
  forearm: [[0, 0], [.16, .06], [.3, .75], [.48, -.35], [.66, -.42], [.78, .42], [.9, .02], [1, 0]],
  paw: [[0, 0], [.2, .1], [.32, 1.25], [.5, .5], [.66, .02], [.76, 0], [.84, .5], [.93, 0], [1, 0]],
  head: [[0, 0], [.16, .1], [.33, -.26], [.5, -.06], [.68, .16], [.82, .04], [1, 0]],
  // How far along the hop the body has travelled. Feet stay planted before .33 and after .8.
  travel: [[0, 0], [.18, .02], [.33, .2], [.66, .84], [.8, .985], [1, 1]],
  squash: [[0, 0], [.17, -.07], [.33, .07], [.5, .02], [.68, -.02], [.78, -.075], [.9, .015], [1, 0]],
} satisfies Record<string, Keys>
export const hopTravel = (phase: number) => curve(hop.travel, phase)
const LIFT = .33, LAND = .67

export interface Pose { /** How hard the front paws are digging, 0 to 1. */ dig?: number; /** Ears laid flat along the back, 0 to 1. */ flat?: number; phase: number; strength: number; lookYaw: number; lookPitch: number; tall: number; time: number; blink: number; sniff: number; earTwitch: [number, number]; breathe: number }

export function createBunny(source: Object3D, plan: Texture) {
  const root = new Group(); root.name = 'Bunny'
  const skin: SkinnedMesh[] = []; source.traverse(o => { if (o instanceof SkinnedMesh) skin.push(o) })
  const body = skin.find(m => m.name.includes('Body'))!, face = skin.find(m => m !== body)!, skeleton = body.skeleton
  source.traverse(o => { o.raycast = () => {}; o.frustumCulled = false }); root.add(source); root.updateMatrixWorld(true)
  const materials: ShaderMaterial[] = [], shells = 6
  const fur = (layer: number, isFace = false) => { const m = furMaterial(plan, layer / shells, isFace); materials.push(m); return m }
  body.material = fur(0); face.material = fur(0, true)
  for (let i = 1; i <= shells; i++) { const shell = new SkinnedMesh(body.geometry, fur(i)); shell.bind(skeleton, body.bindMatrix); shell.frustumCulled = false; shell.raycast = () => {}; shell.renderOrder = 1; body.parent!.add(shell) }

  const bones = new Map<string, { bone: Bone; local: Quaternion; world: Quaternion; inverse: Quaternion; at: Vector3 }>()
  source.traverse(o => { if (o instanceof Bone) { const world = o.getWorldQuaternion(new Quaternion()); bones.set(o.name.replace('.', ''), { bone: o, local: o.quaternion.clone(), world, inverse: world.clone().invert(), at: o.position.clone() }) } })
  const get = (name: string) => bones.get(name) ?? (() => { throw new Error(`Bunny bone missing: ${name}`) })()
  const X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1), q = new Quaternion(), part = new Quaternion()
  const turn = (name: string, pitch: number, yaw = 0, roll = 0) => {
    const b = get(name); q.setFromAxisAngle(Y, yaw); q.multiply(part.setFromAxisAngle(X, pitch)); q.multiply(part.setFromAxisAngle(Z, roll))
    b.bone.quaternion.copy(b.local).multiply(part.copy(b.inverse).multiply(q).multiply(b.world))
  }
  const tips = ['toeL', 'pawL'].map(n => get(n).bone), probe = new Vector3()
  const lowest = () => { root.updateMatrixWorld(true); return Math.min(...tips.map((b, i) => { probe.set(0, i ? .055 : .08, 0); const a = root.worldToLocal(b.localToWorld(probe)).y; const h = root.worldToLocal(b.getWorldPosition(probe)).y; return Math.min(a, h) - (i ? .024 : .026) })) }

  const swing = [0, 1, 2].map(() => ({ angle: 0, speed: 0 })), tail = { angle: 0, speed: 0 }, last = new Vector3(), velocity = new Vector3(), before = new Vector3(), headAt = new Vector3()
  const skeletonPose = (p: Pose) => {
    source.position.y = 0; source.scale.set(1, 1, 1) // feet are measured against an unmoved body
    const k = p.strength, at = (name: keyof typeof hop) => curve(hop[name], p.phase) * k, sit = p.tall * (1 - Math.min(1, k * (p.phase > 0 && p.phase < 1 ? 1 : 0)))
    const digs = p.dig ?? 0, hips = at('hips') - sit * .82 + digs * .2, back = at('back') + sit * .1 + digs * .1
    turn('hips', hips); turn('spine', back * .5); turn('chest', back * .5 + p.breathe * .012)
    const trunk = hips + back, head = at('head') + sit * -.04
    const tuck = .42 * (1 - sit * .5) // at rest the head sits low between the shoulders
    turn('neck', tuck + (head - trunk) * .45 + p.lookPitch * .4, p.lookYaw * .42); turn('head', -tuck + (head - trunk) * .55 + p.lookPitch * .6, p.lookYaw * .58, -p.lookYaw * .16)
    for (const s of ['L', 'R']) {
      const thigh = at('thigh'), shin = at('shin'), foot = at('foot'), toe = at('toe')
      turn(`thigh${s}`, thigh - hips + sit * -.12); turn(`shin${s}`, shin - thigh + sit * .06); turn(`foot${s}`, foot - shin + sit * .06); turn(`toe${s}`, toe - foot)
      const stroke = Math.sin(p.time * 24 + (s === 'L' ? 0 : Math.PI)), arm = at('arm') + sit * -.62 + digs * (-.42 + stroke * .62), fore = at('forearm') + sit * .35 + digs * (.1 + stroke * .5), paw = at('paw') + sit * 1.25 + digs * (.35 - stroke * .5)
      turn(`arm${s}`, arm - trunk); turn(`forearm${s}`, fore - arm); turn(`paw${s}`, paw - fore)
      const eye = get(`eye${s}`).bone; eye.scale.y = 1 - p.blink * .9
    }
    const nose = get('nose'); nose.bone.position.copy(nose.at); nose.bone.position.y += p.sniff * .0045
  }
  // Take-off and landing heights are measured from the real feet, so the flight arc always meets the ground.
  const rest: Pose = { phase: 0, strength: 1, lookYaw: 0, lookPitch: 0, tall: 0, time: 0, blink: 0, sniff: 0, earTwitch: [0, 0], breathe: 0 }
  skeletonPose({ ...rest, phase: LIFT }); const liftY = -lowest(); skeletonPose({ ...rest, phase: LAND }); const landY = -lowest()
  const pose = (p: Pose, height: number, delta: number) => {
    skeletonPose(p)
    const flying = p.phase > LIFT && p.phase < LAND, t = (p.phase - LIFT) / (LAND - LIFT)
    const y = flying ? (liftY + (landY - liftY) * t) * p.strength + 4 * height * t * (1 - t) : -lowest()
    source.position.y = y
    const s = curve(hop.squash, p.phase) * p.strength + p.breathe * .006; source.scale.set(1 - s * .45, 1 + s, 1 - s * .3)
    // Ears and tail hang on springs driven by the head's real motion, so they lag, overshoot and settle.
    root.updateMatrixWorld(true); get('head').bone.getWorldPosition(headAt)
    const dt = Math.min(.033, Math.max(.001, delta)); velocity.copy(headAt).sub(last).divideScalar(dt); last.copy(headAt)
    if (velocity.lengthSq() > 900) velocity.set(0, 0, 0)
    const push = velocity.clone().sub(before).divideScalar(dt).clampLength(0, 60); before.copy(velocity)
    const heading = root.rotation.y, forward = velocity.x * Math.sin(heading) + velocity.z * Math.cos(heading), shove = push.x * Math.sin(heading) + push.z * Math.cos(heading)
    swing.forEach((e, i) => { const goal = -forward * (.13 + i * .05) - shove * .006 - velocity.y * (.1 + i * .035); e.speed += ((goal - e.angle) * (150 - i * 38) - e.speed * (11 - i * 2)) * dt; e.angle = Math.max(-1.15, Math.min(.62, e.angle + e.speed * dt)) })
    tail.speed += ((-velocity.y * .16 - tail.angle) * 190 - tail.speed * 10) * dt; tail.angle += tail.speed * dt
    const drift = Math.sin(p.time * .8) * .03
    ;(['L', 'R'] as const).forEach((s, i) => { const side = i ? -1 : 1, flick = p.earTwitch[i]
      turn(`ear1${s}`, swing[0].angle * .8 + drift - .04 - (p.flat ?? 0) * 1.55, side * p.lookYaw * .1 + flick * .5 * side, side * (-.02 + flick * .1)); turn(`ear2${s}`, (swing[1].angle - swing[0].angle * .4) * .5 + flick * -.12); turn(`ear3${s}`, (swing[2].angle - swing[1].angle * .4) * .55 + flick * -.16) })
    turn('tail', tail.angle)
  }
  const dispose = () => materials.forEach(m => m.dispose())
  return { root, pose, dispose, materials }
}

const furMaterial = (plan: Texture, layer: number, face: boolean) => new ShaderMaterial({
  vertexColors: true, transparent: false,
  uniforms: { ...mood, uPlan: { value: plan }, uGreens: { value: Array.from({ length: 5 }, () => new Color('#7f9f43')) }, uLayer: { value: layer }, uShelter: { value: 0 } },
  defines: face ? { FACE: 1 } : {},
  vertexShader: /* glsl */`
    #include <common>
    #include <skinning_pars_vertex>
    uniform float uLayer; varying vec3 vRest, vWorld, vN, vTint;
    void main() {
      #include <beginnormal_vertex>
      #include <skinbase_vertex>
      #include <skinnormal_vertex>
      #include <begin_vertex>
      float ear = smoothstep(.5, .6, position.y), feet = smoothstep(.09, .03, position.y), muzzle = smoothstep(.35, .43, position.z);
      float nap = mix(.021, .008, max(ear, max(feet, muzzle)));
      // Fur is combed back along the body and droops a little.
      transformed += normalize(objectNormal + vec3(0., -.35, -.75) * uLayer) * nap * uLayer;
      vRest = position;
      #include <skinning_vertex>
      vec4 w = modelMatrix * vec4(transformed, 1.); vWorld = w.xyz; vN = normalize(mat3(modelMatrix) * objectNormal); vTint = color.rgb;
      gl_Position = projectionMatrix * viewMatrix * w;
    }`,
  fragmentShader: /* glsl */`
    ${paintGLSL}${meadowGLSL}
    uniform float uLayer, uShelter; varying vec3 vRest, vWorld, vN, vTint;
    float hairs(vec3 p) { vec3 q = p * vec3(5.2, 5.2, 1.5); return texture2D(uNoise, q.xz + q.y * .37).a * .5 + texture2D(uNoise, q.yz * 1.1 + q.x * .41 + .3).g * .5; }
    void main() {
      vec3 n = normalize(vN), view = normalize(cameraPosition - vWorld); float h = hairs(vRest);
      #ifndef FACE
        if (uLayer > 0. && h < .4 + uLayer * .3) discard;
      #endif
      float lit = max(sunAt(vWorld.xz, planAt(vWorld.xz).b), .34 * (1. - uShelter)) * (1. - uShelter), side = dot(n, uSun);
      float broad = texture2D(uNoise, vRest.xz * .9 + vRest.y * .7).r;
      float tone = smoothstep(-.28, .5, side + (broad - .5) * .5 + (h - .5) * .35); // one soft-edged painted terminator
      vec3 cool = vTint * mix(vec3(.5, .55, .68), vec3(.58, .56, .66), uDay), warm = vTint * vec3(1.12, 1.05, .93);
      vec3 c = mix(cool, warm, tone * mix(.45, 1., lit)); c *= .86 + uLayer * .14 + (h - .5) * .22;
      c *= .78 + .22 * smoothstep(-.7, .3, n.y); // grounded underside
      float rim = pow(1. - max(0., dot(n, view)), 2.6); c += mix(vec3(.2, .3, .33), vec3(.5, .42, .24), max(lit, uDay)) * rim * (.35 + .65 * max(0., n.y)) * (1. - uShelter);
      float ear = smoothstep(.5, .6, vRest.y); c += vTint * vec3(1.1, .42, .3) * ear * pow(max(dot(-view, normalize(uSun * vec3(1., .4, 1.))), 0.), 2.) * max(lit, .25 * uDay) * .9 * (1. - uShelter); // light coming through the ears
      #ifdef FACE
        c = vTint * (.8 + tone * .5); vec3 r = reflect(-view, n);
        if (vTint.r < .1) { c = mix(c, vec3(.36, .24, .17), smoothstep(.2, -.75, n.y) * .7); c = mix(c, vec3(1.), smoothstep(.86, .9, dot(r, normalize(vec3(.35, .8, .45))))); c += vec3(.2, .3, .34) * rim; }
      #endif
      gl_FragColor = vec4(haze(mix(dusk(c, max(lit, .3)), c, .55), distance(cameraPosition, vWorld), vWorld.y) * (1. - uShelter * .25), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
})
