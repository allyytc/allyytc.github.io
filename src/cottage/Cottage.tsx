import { guide } from '../rooms/guide'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import { Group, MathUtils, Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, Texture, Vector3 } from 'three'
import type { Material, Object3D } from 'three'
import { mood, painted } from '../world/mood'
import { createBurrow, createDoor, createExterior } from './exterior'
import { createInterior } from './interior'
import { hearth } from './paint'
import { door, indoors, swingDoor } from './plan'
import { arrive, house, onHouse } from '../rooms/place'

const near = new Vector3()
function build() {
  const outside = new Group(), inside = new Group(), { hinge, touch } = createDoor()
  outside.name = 'Cottage'; outside.add(createExterior()); const burrow = createBurrow()
  // A picture of the room, standing in the doorway for the moment before the room itself has arrived.
  // It was taken from exactly where a visitor waits, and is thrown back onto a wall and a floor from there, so it lines up with the real room.
  const ember = new Group(), lens = new PerspectiveCamera(66, .56, .1, 40), picture = new MeshBasicMaterial({ map: painted('doorstep', { color: true }) }), spot = new Vector3(); lens.position.set(.4433, 1.524, 8.9312); lens.lookAt(.3838, 1.4935, 4.6872); lens.updateMatrixWorld()
  const cast = (wide: number, deep: number) => new Mesh(new PlaneGeometry(wide, deep, 12, 30), picture), thrown = (m: Mesh) => { m.updateMatrix(); const { position: p, uv } = m.geometry.attributes; for (let i = 0; i < p.count; i++) { spot.fromBufferAttribute(p, i).applyMatrix4(m.matrix).project(lens); uv.setXY(i, spot.x * .5 + .5, spot.y * .5 + .5) } m.raycast = () => {} }
  const back = cast(8.5, 4.2), boards = cast(7.6, 5.7); back.position.set(.36, 2.1, 1); boards.rotation.x = -Math.PI / 2; boards.position.set(.36, .012, 3.85); thrown(back); thrown(boards); ember.add(back, boards); ember.visible = false
  const dispose = () => [outside, inside, hinge, burrow, ember].forEach(g => g.traverse(o => { if (o instanceof Mesh) { o.geometry.dispose(); (o.material as Material).dispose() } }))
  if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).__cottage = { outside, inside, hinge, door }
  return { outside, inside, hinge, touch, burrow, ember, dispose }
}

/** The cottage around its furniture. Only the side of the walls you are on is drawn; both show while the door is open. */
export default function Cottage({ children, reducedMotion, onEnter, onLabel }: { children: ReactNode; reducedMotion: boolean; onEnter: () => void; onLabel: (at: { x: number; y: number; label: string } | null) => void }) {
  const { outside, inside, hinge, touch, burrow, ember, dispose } = useMemo(build, [])
  const furniture = useRef<Group>(null), { invalidate, scene, gl } = useThree()
  const garden = useRef<Object3D[]>([]), room = useRef<Object3D | undefined>(undefined), warmed = useRef(false), lantern = useRef<Object3D | undefined>(undefined)
  useEffect(() => dispose, [dispose])
  // The first big room is built only when somebody goes there.
  const [opened, setOpened] = useState(() => house.wanted.has('room'))
  useEffect(() => onHouse(() => { if (house.wanted.has('room')) setOpened(true) }), [])
  useEffect(() => { if (opened && !inside.children.length) inside.add(createInterior()) }, [opened, inside])
  useFrame(({ camera, clock }, delta) => {
    if (reducedMotion) { door.open = door.wanted; door.speed = 0 } else if (swingDoor(Math.min(delta, .05))) invalidate()
    hinge.rotation.y = door.open * 1.72
    if (!warmed.current && scene.getObjectByName('Studio furniture')) { // prepare both sides of the door now, so opening it never stutters
      warmed.current = true; const hidden: Object3D[] = []; scene.traverse(o => { if (!o.visible && [outside, inside, furniture.current].includes(o as Group)) { hidden.push(o); o.visible = true } })
      const model = scene.getObjectByName('Studio furniture')!, was = model.visible; model.visible = true
      gl.compile(scene, camera); for (const root of [inside, model]) root.traverse(o => { if (o instanceof Mesh) for (const m of (Array.isArray(o.material) ? o.material : [o.material]) as { map?: Texture | null; uniforms?: Record<string, { value: unknown }> }[]) { if (m.map?.image) gl.initTexture(m.map); for (const u of Object.values(m.uniforms ?? {})) if (u.value instanceof Texture && u.value.image) gl.initTexture(u.value) } })
      model.visible = was; hidden.forEach(o => { o.visible = false })
    }
    // The lantern draws up toward its beam when a close view would look straight through it.
    lantern.current ??= inside.getObjectByName('Room lantern'); if (lantern.current) lantern.current.scale.setScalar(Math.max(.001, MathUtils.smoothstep(camera.position.distanceTo(near.set(-.35, 3.05, 1.35)), 2.3, 3.3)))
    // Stepping over the threshold is what takes you from the garden into the living room and back.
    if (house.now === 'garden' || house.now === 'living') arrive(indoors(camera.position.x, camera.position.z) ? 'living' : 'garden')
    const within = house.now !== 'garden'; hinge.visible = !within; burrow.visible = !within || house.now !== 'room'; ember.visible = !within && door.open > .015 && !house.loaded.has('living')
    outside.visible = touch.visible = !within
    inside.visible = house.now === 'room'; if (furniture.current) furniture.current.visible = inside.visible
    if (!room.current?.parent) room.current = scene.getObjectByName('Studio furniture'); if (room.current) room.current.visible = inside.visible
    // The living room's and the study's windows look out on the real garden; from the old room nothing of it can be seen.
    if (garden.current.length < 5) garden.current = ['Painted grass', 'Painted flowers', 'Painted stream', 'Painted stones', 'Bunny'].map(name => scene.getObjectByName(name)).filter((o): o is Object3D => Boolean(o))
    for (const o of garden.current) o.visible = burrow.visible && (o.name !== 'Bunny' || !within || guide.walk !== null) // the windows do not look toward the burrow
    const t = clock.elapsedTime; hearth.uHearth.value = reducedMotion ? .9 : .9 + Math.sin(t * 3.7) * .07 + Math.sin(t * 7.3) * .04 + mood.uBreeze.value * Math.sin(t * 13.1) * .02
  })
  const pointer = (event: ThreeEvent<PointerEvent>) => {
    if (!touch.visible) return
    event.stopPropagation(); invalidate(); gl.domElement.style.cursor = 'pointer'; const r = gl.domElement.getBoundingClientRect(); onLabel({ x: event.clientX - r.left, y: event.clientY - r.top - 14, label: 'Go inside' })
  }
  return <>
    <primitive object={outside} /><primitive object={burrow} /><primitive object={ember} /><primitive object={inside} /><primitive object={hinge} />
    <primitive object={touch} onClick={(event: ThreeEvent<MouseEvent>) => { if (!touch.visible || event.delta > 6) return; event.stopPropagation(); gl.domElement.style.cursor = 'auto'; onLabel(null); onEnter() }} onPointerMove={pointer} onPointerOut={() => { invalidate(); gl.domElement.style.cursor = 'auto'; onLabel(null) }} />
    <group ref={furniture}>{opened && children}</group>
  </>
}
