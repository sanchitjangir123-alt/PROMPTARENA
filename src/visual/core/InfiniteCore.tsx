import { useEffect, useMemo, useRef, useState } from 'react'
import type { MutableRefObject } from 'react'
import { Link } from 'react-router-dom'
import { Swords, Compass, WandSparkles, UserRound } from 'lucide-react'
import { Canvas, useFrame } from '@react-three/fiber'
import { BufferAttribute, BufferGeometry, Color, Group, IcosahedronGeometry, MathUtils, Mesh, MeshPhysicalMaterial, PointLight, ShaderMaterial, Vector3 } from 'three'
import type { ThreeEvent } from '@react-three/fiber'
import './InfiniteCore.css'

function createParticlePositions(count: number) {
  const positions = new Float32Array(count * 3)

  const random = (seed: number) => {
    const value = Math.sin(seed * 127.1) * 43758.5453
    return value - Math.floor(value)
  }

  for (let i = 0; i < count; i++) {
    const u = random(i + 1) * 2 - 1
    const theta = random(i + 1001) * Math.PI * 2
    const radius = 3.2 + random(i + 2001) * 3.8
    const spread = Math.sqrt(1 - u * u)

    positions[i * 3] = radius * spread * Math.cos(theta)
    positions[i * 3 + 1] = radius * u
    positions[i * 3 + 2] = radius * spread * Math.sin(theta)
  }

  return positions
}

type CoreInteraction = {
  hovered: boolean
  dragging: boolean
  visualEnergy: number
  anchor: Vector3
  dragDirection: Vector3
  dragDistance: number
  pointerOrigin: Vector3
  pointerCurrent: Vector3
}

function ParticleField({
  interaction,
}: {
  interaction: MutableRefObject<CoreInteraction>
}) {
  const basePositions = useMemo(() => createParticlePositions(1100), [])
  const positions = useMemo(
    () => Float32Array.from(basePositions),
    [basePositions],
  )

  const particleColors = useMemo(() => {
    const colors = new Float32Array(basePositions.length)
    const farColor = new Color("#69B7FF")
    const nearColor = new Color("#F1F5FC")

    for (let i = 0; i < basePositions.length; i += 3) {
      const radius = Math.hypot(
        basePositions[i],
        basePositions[i + 1],
        basePositions[i + 2],
      )

      const depth = MathUtils.clamp(
        (basePositions[i + 2] / radius + 1) * 0.5,
        0,
        1,
      )

      const color = farColor.clone().lerp(
        nearColor,
        Math.pow(depth, 0.85),
      )

      colors[i] = color.r
      colors[i + 1] = color.g
      colors[i + 2] = color.b
    }

    return colors
  }, [basePositions])
  const velocities = useMemo(
    () => new Float32Array(positions.length),
    [positions],
  )

  const tempDirection = useMemo(() => new Vector3(), [])
  const tempTangent = useMemo(() => new Vector3(), [])
  const geometry = useMemo(() => {
    const result = new BufferGeometry()
    result.setAttribute(
      'position',
      new BufferAttribute(positions, 3),
    )
    result.setAttribute(
      'color',
      new BufferAttribute(particleColors, 3),
    )
    return result
  }, [positions, particleColors])

  useFrame((_, delta) => {
    const step = Math.min(delta, 0.033)
    const state = interaction.current
    const time = performance.now() * 0.001

    const velocityDamping = Math.exp(
      -(state.dragging ? 2.8 : 6.5) * step,
    )
    const returnToBase = 1 - Math.exp(
      -(state.dragging ? 0.025 : 5.5) * step,
    )

    for (let i = 0; i < positions.length; i += 3) {
      const x = basePositions[i]
      const y = basePositions[i + 1]
      const z = basePositions[i + 2]

      tempDirection.set(x, y, z).normalize()
      const alignment = MathUtils.clamp(
        tempDirection.dot(state.anchor),
        -1,
        1,
      )
      const angularDistance = Math.acos(alignment)
      const influence = Math.exp(
        -(angularDistance * angularDistance) / 0.55,
      )

      const hoverForce = state.hovered ? influence * 0.24 : 0
      const dragForce = state.dragging
        ? 1.4 + influence * 2.4
        : 0

      tempTangent
        .copy(state.anchor)
        .addScaledVector(tempDirection, -alignment)

      const drift = Math.sin(time * 0.45 + i * 0.013) * 0.012

      for (let axis = 0; axis < 3; axis++) {
        const tangentForce =
          axis === 0 ? tempTangent.x : axis === 1 ? tempTangent.y : tempTangent.z

        const radialDirection =
          axis === 0 ? tempDirection.x : axis === 1 ? tempDirection.y : tempDirection.z

        const force =
          tangentForce * hoverForce +
          radialDirection * dragForce +
          radialDirection * drift

        const index = i + axis
        velocities[index] += force * step
        velocities[index] *= velocityDamping

        positions[index] += velocities[index] * step
        positions[index] +=
          (basePositions[index] - positions[index]) *
          returnToBase
      }
    }

    const attribute = geometry.attributes.position as BufferAttribute
    attribute.needsUpdate = true
  })

  return (
    <points geometry={geometry}>
      <pointsMaterial
        color="#F1F5FC"
        vertexColors
        size={0.018}
        transparent
        opacity={0.72}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  )
}

function ElasticCore({
  interaction,
}: {
  interaction: MutableRefObject<CoreInteraction>
}) {
  const geometry = useMemo(
    () => new IcosahedronGeometry(1.28, 4),
    [],
  )

  const basePositions = useMemo(
    () => Float32Array.from(geometry.attributes.position.array),
    [geometry],
  )

  const displacement = useMemo(
    () => new Float32Array(basePositions.length / 3),
    [basePositions],
  )

  const velocity = useMemo(
    () => new Float32Array(basePositions.length / 3),
    [basePositions],
  )

  const core = useRef<Group>(null!)
  const surface = useRef<Mesh>(null!)
  const inner = useRef<Mesh>(null!)
  const innerMaterial = useRef<MeshPhysicalMaterial>(null!)
  const orbitA = useRef<Group>(null!)
  const orbitB = useRef<Group>(null!)
  const crystalC = useRef<Group>(null!)
  const waveField = useRef<Group>(null!)
  const latticeMaterial = useRef<ShaderMaterial>(null!)
  const latticeEnergy = useRef(0.15)
  const releaseEnergy = useRef(0)
  const ringEnergyA = useRef(0.15)
  const ringEnergyB = useRef(0.15)
  const ringEnergyC = useRef(0.15)
  const waveMaterialA = useRef<ShaderMaterial>(null!)
  const waveMaterialB = useRef<ShaderMaterial>(null!)
  const waveMaterialC = useRef<ShaderMaterial>(null!)
  const pulseOrbitA = useRef<Group>(null!)
  const pulseOrbitB = useRef<Group>(null!)
  const pulseOrbitC = useRef<Group>(null!)
const tempVertex = useMemo(() => new Vector3(), [])
  const tempAnchor = useMemo(() => new Vector3(), [])

  const updatePointer = (event: ThreeEvent<PointerEvent>) => {
    const localPoint = surface.current.worldToLocal(
      event.point.clone(),
    )

    if (localPoint.lengthSq() < 0.0001) return

    localPoint.normalize()

    const state = interaction.current
    state.anchor.copy(localPoint)

    if (state.dragging) {
      state.pointerCurrent.copy(localPoint)

      const movement = state.pointerCurrent
        .clone()
        .sub(state.pointerOrigin)

      state.dragDistance = Math.min(movement.length(), 1.35)

      if (movement.lengthSq() > 0.0001) {
        state.dragDirection.copy(movement.normalize())
      }
    }
  }

  const onPointerDown = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation()
    updatePointer(event)

    const state = interaction.current
    state.dragging = true
    state.pointerOrigin.copy(state.anchor)
    state.pointerCurrent.copy(state.anchor)
    state.dragDistance = 0

    const canvas = event.nativeEvent.currentTarget as HTMLCanvasElement | null
    canvas?.setPointerCapture(event.pointerId)
    document.body.style.cursor = 'grabbing'
  }

  const onPointerMove = (event: ThreeEvent<PointerEvent>) => {
    updatePointer(event)
  }

  const onPointerUp = (event: ThreeEvent<PointerEvent>) => {
    const state = interaction.current

    if (!state.dragging) return

    releaseEnergy.current = MathUtils.clamp(
      0.35 + state.dragDistance * 0.45,
      0.35,
      0.95,
    )
    state.dragging = false
    state.dragDistance = 0

    const canvas = event.nativeEvent.currentTarget as HTMLCanvasElement | null
    if (canvas?.hasPointerCapture(event.pointerId)) {
      canvas.releasePointerCapture(event.pointerId)
    }

    document.body.style.cursor = state.hovered ? 'grab' : 'default'
  }

  const onPointerOver = () => {
    interaction.current.hovered = true
    document.body.style.cursor = 'grab'
  }

  const onPointerOut = () => {
    const state = interaction.current
    state.hovered = false

    if (!state.dragging) {
      document.body.style.cursor = 'default'
    }
  }

  useFrame((_, delta) => {
    const step = Math.min(delta, 0.033)
    const frameTime = performance.now() * 0.001
    const state = interaction.current
    const energyTarget = state.dragging ? 1 : state.hovered ? 0.65 : 0
    state.visualEnergy = MathUtils.lerp(
      state.visualEnergy,
      energyTarget,
      1 - Math.exp(-5 * step),
    )
    const hoverBlend = MathUtils.clamp(state.visualEnergy / 0.65, 0, 1)
    const dragBlend = MathUtils.clamp(
      (state.visualEnergy - 0.65) / 0.35,
      0,
      1,
    )
    releaseEnergy.current *= Math.exp(-2.4 * step)
    const positions = geometry.attributes.position as BufferAttribute

    tempAnchor.copy(state.anchor).normalize()

    const dragStrength = state.dragging
      ? state.dragDistance
      : 0
    const velocityDamping = Math.exp(-8.5 * step)

    for (let i = 0; i < displacement.length; i++) {
      const offset = i * 3

      tempVertex.set(
        basePositions[offset],
        basePositions[offset + 1],
        basePositions[offset + 2],
      )

      tempVertex.normalize()
      const dot = MathUtils.clamp(
        tempVertex.dot(tempAnchor),
        -1,
        1,
      )

      const angularDistance = Math.acos(dot)
      const influence = Math.exp(
        -(angularDistance * angularDistance) / 0.28,
      )

      let target = 0

      if (state.dragging) {
        const radialAlignment = Math.max(
          0.15,
          tempVertex.dot(state.dragDirection),
        )

        target = influence * dragStrength * 1.2 * radialAlignment
      } else if (state.hovered) {
        target = influence * 0.30
      }

      // Spring force and velocity damping create the elastic rebound.
      const force = (target - displacement[i]) * 58
      velocity[i] += force * step
      velocity[i] *= velocityDamping
      displacement[i] += velocity[i] * step

      const finalScale = 1 + displacement[i]

      positions.setXYZ(
        i,
        basePositions[offset] * finalScale,
        basePositions[offset + 1] * finalScale,
        basePositions[offset + 2] * finalScale,
      )
    }

    positions.needsUpdate = true

    if (core.current) {
      core.current.rotation.y += step * 0.13
      core.current.rotation.x += step * 0.045
    }

    const pulseTime = frameTime
    const pulseEnergy =
      (Math.sin(pulseTime * 0.72) +
        Math.sin(pulseTime * 0.54 + 1.4) +
        Math.sin(pulseTime * 0.88 + 2.7) + 3) / 6

    if (inner.current) {
      inner.current.rotation.y -= step * 0.24
      inner.current.rotation.x += step * 0.12

      const energyScale =
        1 + hoverBlend * 0.12 + pulseEnergy * 0.035
      const scale = inner.current.scale
      const scaleAlpha = 1 - Math.exp(-5 * step)
      scale.x = MathUtils.lerp(scale.x, energyScale, scaleAlpha)
      scale.y = MathUtils.lerp(scale.y, energyScale, scaleAlpha)
      scale.z = MathUtils.lerp(scale.z, energyScale, scaleAlpha)
    }

    if (innerMaterial.current) {
      const targetGlow =
        1.1 + hoverBlend * 1.4 + pulseEnergy * 0.9 + releaseEnergy.current * 0.6
      innerMaterial.current.emissiveIntensity = MathUtils.lerp(
        innerMaterial.current.emissiveIntensity,
        targetGlow,
        1 - Math.exp(-5 * step),
      )
    }

    if (orbitA.current) {
      orbitA.current.rotation.z += step * 0.09
      orbitA.current.rotation.x = MathUtils.lerp(
        orbitA.current.rotation.x,
        state.anchor.y * 0.18 * hoverBlend,
        1 - Math.exp(-3.5 * step),
      )
      orbitA.current.rotation.y = MathUtils.lerp(
        orbitA.current.rotation.y,
        -state.anchor.x * 0.18 * hoverBlend,
        1 - Math.exp(-3.5 * step),
      )
    }
    if (orbitB.current) {
      orbitB.current.rotation.x -= step * 0.065
      orbitB.current.rotation.y = MathUtils.lerp(
        orbitB.current.rotation.y,
        -state.anchor.x * 0.12 * hoverBlend,
        1 - Math.exp(-3.5 * step),
      )
    }

    if (crystalC.current) {
      crystalC.current.rotation.y -= step * 0.038
      crystalC.current.rotation.z += step * 0.052
    }

    if (waveField.current) {
      const waveTime = frameTime

      waveField.current.rotation.y +=
        step * (0.035 + Math.sin(waveTime) * 0.008)

      waveField.current.rotation.z -= step * 0.018

      waveField.current.rotation.x = MathUtils.lerp(
        waveField.current.rotation.x,
        state.anchor.y * 0.10 * hoverBlend,
        1 - Math.exp(-2.8 * step),
      )

      const baseScale = 1 + hoverBlend * 0.045 + dragBlend * 0.025
      const breathing = Math.sin(waveTime * 1.4) * 0.006
      const targetScale = baseScale + breathing
      const currentScale = waveField.current.scale.x

      waveField.current.scale.setScalar(
        MathUtils.lerp(
          currentScale,
          targetScale,
          1 - Math.exp(-3.5 * step),
        ),
      )
    }

    const orbitBoost = MathUtils.lerp(
      1,
      2.1,
      hoverBlend * 0.35 + dragBlend * 0.65,
    )

    if (pulseOrbitA.current) {
      pulseOrbitA.current.rotation.z += step * 0.72 * orbitBoost
    }
    if (pulseOrbitB.current) {
      pulseOrbitB.current.rotation.z -= step * 0.54 * orbitBoost
    }
    if (pulseOrbitC.current) {
      pulseOrbitC.current.rotation.z += step * 0.88 * orbitBoost
    }

    const interactionEnergy = 0.15 + hoverBlend * 0.5 + dragBlend * 0.35
    const waveEnergy = Math.min(
      1,
      interactionEnergy + pulseEnergy * 0.18 + releaseEnergy.current * 0.35,
    )
    const shaderTime = frameTime

    ringEnergyA.current = MathUtils.lerp(
      ringEnergyA.current,
      waveEnergy,
      1 - Math.exp(-5.5 * step),
    )
    ringEnergyB.current = MathUtils.lerp(
      ringEnergyB.current,
      waveEnergy,
      1 - Math.exp(-3.5 * step),
    )
    ringEnergyC.current = MathUtils.lerp(
      ringEnergyC.current,
      waveEnergy,
      1 - Math.exp(-2.2 * step),
    )
    const targetLatticeEnergy = waveEnergy

    latticeEnergy.current = MathUtils.lerp(
      latticeEnergy.current,
      targetLatticeEnergy,
      1 - Math.exp(-3.5 * step),
    )

    if (latticeMaterial.current) {
      latticeMaterial.current.uniforms.uTime.value = shaderTime
      latticeMaterial.current.uniforms.uIntensity.value = latticeEnergy.current
    }

    if (waveMaterialA.current) {
      const material = waveMaterialA.current
      const energy = ringEnergyA.current
      material.uniforms.uTime.value = shaderTime
      material.uniforms.uEnergy.value = energy
      material.uniforms.uOpacity.value = MathUtils.lerp(
        0.40,
        0.82,
        MathUtils.clamp((energy - 0.15) / 0.85, 0, 1),
      )
    }

    if (waveMaterialB.current) {
      const material = waveMaterialB.current
      const energy = ringEnergyB.current
      material.uniforms.uTime.value = shaderTime * 1.22
      material.uniforms.uEnergy.value = energy
      material.uniforms.uOpacity.value = MathUtils.lerp(
        0.40,
        0.82,
        MathUtils.clamp((energy - 0.15) / 0.85, 0, 1),
      )
    }

    if (waveMaterialC.current) {
      const material = waveMaterialC.current
      const energy = ringEnergyC.current
      material.uniforms.uTime.value = shaderTime * 0.84
      material.uniforms.uEnergy.value = energy
      material.uniforms.uOpacity.value = MathUtils.lerp(
        0.40,
        0.82,
        MathUtils.clamp((energy - 0.15) / 0.85, 0, 1),
      )
    }
  })

  return (
    <group>
      <group ref={core}>
        <mesh
          ref={surface}
          geometry={geometry}
          frustumCulled={false}
          onPointerOver={onPointerOver}
          onPointerOut={onPointerOut}
          onPointerMove={onPointerMove}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <meshPhysicalMaterial
            color="#69B7FF"
            emissive="#55E0D0"
            emissiveIntensity={0.65}
            metalness={0.58}
            roughness={0.14}
            clearcoat={1}
            clearcoatRoughness={0.06}
            iridescence={0.28}
            iridescenceIOR={1.3}
            iridescenceThicknessRange={[100, 450]}
            flatShading
          />
        </mesh>

        <mesh geometry={geometry} scale={1.012} frustumCulled={false}>
          <meshBasicMaterial
            color="#F1F5FC"
            wireframe
            transparent
            opacity={0.32}
          />
        </mesh>



        <group ref={crystalC} rotation={[0.25, 0.45, 0.2]}>
          <mesh raycast={() => {}}>
            <octahedronGeometry args={[2.02, 0]} />
            <meshBasicMaterial
              color="#55E0D0"
              wireframe
              transparent
              opacity={0.30}
              depthWrite={false}
            />
          </mesh>

          <mesh raycast={() => {}} scale={1.006}>
            <octahedronGeometry args={[2.02, 0]} />
            <shaderMaterial
              ref={latticeMaterial}
              wireframe
              transparent
              depthWrite={false}
              uniforms={{
                uTime: { value: 0 },
                uIntensity: { value: 0.15 },
              }}
              vertexShader={`
                varying vec3 vPosition;

                void main() {
                  vPosition = position;
                  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
              `}
              fragmentShader={`
                uniform float uTime;
                uniform float uIntensity;
                varying vec3 vPosition;

                void main() {
                  float phase = dot(
                    vPosition,
                    normalize(vec3(0.8, 0.45, 0.65))
                  ) * 2.4 - uTime * (1.4 + uIntensity * 1.2);

                  float pulse = pow(
                    max(0.0, sin(phase) * 0.5 + 0.5),
                    18.0
                  );

                  float blend = 0.5 + 0.5 * sin(phase * 0.45 - uTime * 0.35);

                  vec3 orangeTone = vec3(0.412, 0.718, 1.000);
                  vec3 blueTone = vec3(0.333, 0.878, 0.816);

                  float reflection = pow(
                    max(0.0, sin(phase * 0.7 - uTime * 1.1) * 0.5 + 0.5),
                    10.0
                  );

                  vec3 baseColor = mix(orangeTone, blueTone, blend);
                  vec3 color = mix(
                    baseColor,
                    vec3(0.945, 0.961, 0.988),
                    reflection * (0.25 + uIntensity * 0.55)
                  );

                  float alpha =
                    (0.08 + pulse * 0.72) * (0.65 + uIntensity * 0.65);

                  gl_FragColor = vec4(
                    color * (0.35 + pulse * (1.1 + uIntensity)),
                    alpha
                  );
                }
              `}
            />
          </mesh>

          <mesh raycast={() => {}} rotation={[Math.PI / 4, Math.PI / 4, 0]}>
            <octahedronGeometry args={[1.94, 0]} />
            <meshBasicMaterial
              color="#F1F5FC"
              wireframe
              transparent
              opacity={0.24}
              depthWrite={false}
            />
          </mesh>
        </group>

        <mesh ref={inner}>
          <octahedronGeometry args={[0.72, 1]} />
          <meshPhysicalMaterial
            ref={innerMaterial}
            color="#F1F5FC"
            emissive="#55E0D0"
            emissiveIntensity={1.1}
            metalness={0.35}
            roughness={0.12}
            wireframe
            transparent
            opacity={0.82}
          />
        </mesh>

        <mesh>
          <sphereGeometry args={[0.12, 24, 24]} />
          <meshBasicMaterial color="#F1F5FC" />
        </mesh>
      </group>

      <group ref={orbitA}>
        <mesh rotation={[Math.PI / 2.7, 0.25, 0]}>
          <torusGeometry args={[2.05, 0.012, 8, 180]} />
          <meshBasicMaterial
            color="#F1F5FC"
            transparent
            opacity={0.78}
          />
        </mesh>

        <mesh rotation={[Math.PI / 2.7, 0.25, 0]}>
          <torusGeometry args={[2.18, 0.004, 6, 180]} />
          <meshBasicMaterial
            color="#55E0D0"
            transparent
            opacity={0.48}
          />
        </mesh>
      </group>

      <group ref={orbitB}>
        <mesh rotation={[0.8, 0.5, 0.9]}>
          <torusGeometry args={[2.55, 0.009, 8, 180]} />
          <meshBasicMaterial
            color="#55E0D0"
            transparent
            opacity={0.55}
          />
        </mesh>
      </group>

      <group ref={waveField}>
        <mesh raycast={() => {}} rotation={[Math.PI / 2.2, 0.2, 0]}>
          <torusGeometry args={[2.62, 0.009, 6, 220]} />
          <shaderMaterial
            ref={waveMaterialA}
            transparent
            depthWrite={false}
            uniforms={{
              uTime: { value: 0 },
              uEnergy: { value: 0.15 },
              uOpacity: { value: 0.40 },
              uColor: { value: new Color("#55E0D0") },
            }}
            vertexShader={`
              uniform float uTime;
              uniform float uEnergy;
              varying float vInterference;
              varying vec3 vLocalPosition;

              void main() {
                vec3 displaced = position;
                vLocalPosition = position;
                float angle = atan(position.y, position.x);

                float frequencyA = sin(angle * 9.0 - uTime * 1.8);
                float frequencyB = sin(angle * 14.0 + uTime * 1.25);
                float interference = frequencyA * frequencyB;

                float amplitude = 0.008 + uEnergy * 0.018;
                displaced.xy += normalize(position.xy) * interference * amplitude;

                vInterference = interference * 0.5 + 0.5;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
              }
            `}
            fragmentShader={`
              uniform vec3 uColor;
              uniform float uOpacity;
              uniform float uTime;
              uniform float uEnergy;
              varying float vInterference;
              varying vec3 vLocalPosition;

              void main() {
                float angle = atan(vLocalPosition.y, vLocalPosition.x);

                float pulseA = pow(
                  max(0.0, cos(angle * 0.5 - uTime * 1.15) * 0.5 + 0.5),
                  24.0
                );

                float pulseB = pow(
                  max(0.0, cos(angle * 0.5 - uTime * 1.15 - 2.1) * 0.5 + 0.5),
                  30.0
                );

                float pulse = max(pulseA, pulseB);
                float shimmer = 0.82 + vInterference * 0.28;
                float energyGlow = pulse * (0.35 + uEnergy * 1.4);
                float alpha = uOpacity * (0.82 + vInterference * 0.18 + energyGlow);

                gl_FragColor = vec4(
                  uColor * (shimmer + energyGlow * 1.8),
                  alpha
                );
              }
            `}
          />
        </mesh>
        <mesh raycast={() => {}} rotation={[0.65, 0.9, 0.3]}>
          <torusGeometry args={[2.82, 0.007, 6, 220]} />
          <shaderMaterial
            ref={waveMaterialB}
            transparent
            depthWrite={false}
            uniforms={{
              uTime: { value: 0 },
              uEnergy: { value: 0.15 },
              uOpacity: { value: 0.40 },
              uColor: { value: new Color("#F1F5FC") },
            }}
            vertexShader={`
              uniform float uTime;
              uniform float uEnergy;
              varying float vInterference;
              varying vec3 vLocalPosition;

              void main() {
                vec3 displaced = position;
                vLocalPosition = position;
                float angle = atan(position.y, position.x);

                float frequencyA = sin(angle * 9.0 - uTime * 1.8);
                float frequencyB = sin(angle * 14.0 + uTime * 1.25);
                float interference = frequencyA * frequencyB;

                float amplitude = 0.008 + uEnergy * 0.018;
                displaced.xy += normalize(position.xy) * interference * amplitude;

                vInterference = interference * 0.5 + 0.5;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
              }
            `}
            fragmentShader={`
              uniform vec3 uColor;
              uniform float uOpacity;
              uniform float uTime;
              uniform float uEnergy;
              varying float vInterference;
              varying vec3 vLocalPosition;

              void main() {
                float angle = atan(vLocalPosition.y, vLocalPosition.x);

                float pulseA = pow(
                  max(0.0, cos(angle * 0.5 - uTime * 1.15) * 0.5 + 0.5),
                  24.0
                );

                float pulseB = pow(
                  max(0.0, cos(angle * 0.5 - uTime * 1.15 - 2.1) * 0.5 + 0.5),
                  30.0
                );

                float pulse = max(pulseA, pulseB);
                float shimmer = 0.82 + vInterference * 0.28;
                float energyGlow = pulse * (0.35 + uEnergy * 1.4);
                float alpha = uOpacity * (0.82 + vInterference * 0.18 + energyGlow);

                gl_FragColor = vec4(
                  uColor * (shimmer + energyGlow * 1.8),
                  alpha
                );
              }
            `}
          />
        </mesh>
        <mesh raycast={() => {}} rotation={[1.1, 0.3, 0.8]}>
          <torusGeometry args={[3.02, 0.006, 6, 220]} />
          <shaderMaterial
            ref={waveMaterialC}
            transparent
            depthWrite={false}
            uniforms={{
              uTime: { value: 0 },
              uEnergy: { value: 0.15 },
              uOpacity: { value: 0.40 },
              uColor: { value: new Color("#55E0D0") },
            }}
            vertexShader={`
              uniform float uTime;
              uniform float uEnergy;
              varying float vInterference;
              varying vec3 vLocalPosition;

              void main() {
                vec3 displaced = position;
                vLocalPosition = position;
                float angle = atan(position.y, position.x);

                float frequencyA = sin(angle * 9.0 - uTime * 1.8);
                float frequencyB = sin(angle * 14.0 + uTime * 1.25);
                float interference = frequencyA * frequencyB;

                float amplitude = 0.008 + uEnergy * 0.018;
                displaced.xy += normalize(position.xy) * interference * amplitude;

                vInterference = interference * 0.5 + 0.5;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
              }
            `}
            fragmentShader={`
              uniform vec3 uColor;
              uniform float uOpacity;
              uniform float uTime;
              uniform float uEnergy;
              varying float vInterference;
              varying vec3 vLocalPosition;

              void main() {
                float angle = atan(vLocalPosition.y, vLocalPosition.x);

                float pulseA = pow(
                  max(0.0, cos(angle * 0.5 - uTime * 1.15) * 0.5 + 0.5),
                  24.0
                );

                float pulseB = pow(
                  max(0.0, cos(angle * 0.5 - uTime * 1.15 - 2.1) * 0.5 + 0.5),
                  30.0
                );

                float pulse = max(pulseA, pulseB);
                float shimmer = 0.82 + vInterference * 0.28;
                float energyGlow = pulse * (0.35 + uEnergy * 1.4);
                float alpha = uOpacity * (0.82 + vInterference * 0.18 + energyGlow);

                gl_FragColor = vec4(
                  uColor * (shimmer + energyGlow * 1.8),
                  alpha
                );
              }
            `}
          />
        </mesh>
      </group>

      <group rotation={[Math.PI / 2.2, 0.2, 0]}>
        <group ref={pulseOrbitA}>
        <mesh raycast={() => {}} rotation={[0, 0, -0.34]}>
          <torusGeometry args={[2.62, 0.008, 6, 48, 0.34]} />
          <meshBasicMaterial color="#55E0D0" transparent opacity={0.42} depthWrite={false} />
        </mesh>
          <mesh raycast={() => {}} position={[2.62, 0, 0]}>
            <sphereGeometry args={[0.035, 12, 12]} />
            <meshBasicMaterial color="#F1F5FC" />
          </mesh>
          <mesh raycast={() => {}} position={[2.62, 0, 0]}>
            <sphereGeometry args={[0.085, 12, 12]} />
            <meshBasicMaterial color="#55E0D0" transparent opacity={0.18} depthWrite={false} />
          </mesh>
        </group>
      </group>

      <group rotation={[0.65, 0.9, 0.3]}>
        <group ref={pulseOrbitB}>
        <mesh raycast={() => {}}>
          <torusGeometry args={[2.82, 0.007, 6, 48, 0.14]} />
          <meshBasicMaterial color="#F1F5FC" transparent opacity={0.38} depthWrite={false} />
        </mesh>
          <mesh raycast={() => {}} position={[2.82, 0, 0]}>
            <sphereGeometry args={[0.032, 12, 12]} />
            <meshBasicMaterial color="#F1F5FC" />
          </mesh>
          <mesh raycast={() => {}} position={[2.82, 0, 0]}>
            <sphereGeometry args={[0.078, 12, 12]} />
            <meshBasicMaterial color="#F1F5FC" transparent opacity={0.18} depthWrite={false} />
          </mesh>
        </group>
      </group>

      <group rotation={[1.1, 0.3, 0.8]}>
        <group ref={pulseOrbitC}>
        <mesh raycast={() => {}} rotation={[0, 0, -0.34]}>
          <torusGeometry args={[3.02, 0.006, 6, 48, 0.34]} />
          <meshBasicMaterial color="#55E0D0" transparent opacity={0.34} depthWrite={false} />
        </mesh>
          <mesh raycast={() => {}} position={[3.02, 0, 0]}>
            <sphereGeometry args={[0.03, 12, 12]} />
            <meshBasicMaterial color="#F1F5FC" />
          </mesh>
          <mesh raycast={() => {}} position={[3.02, 0, 0]}>
            <sphereGeometry args={[0.075, 12, 12]} />
            <meshBasicMaterial color="#55E0D0" transparent opacity={0.16} depthWrite={false} />
          </mesh>
        </group>
      </group>
    </group>
  )
}

function CoreScene() {
  const interaction = useRef<CoreInteraction>({
    hovered: false,
    dragging: false,
    visualEnergy: 0,
    anchor: new Vector3(0, 0, 1),
    dragDirection: new Vector3(0, 0, 1),
    dragDistance: 0,
    pointerOrigin: new Vector3(),
    pointerCurrent: new Vector3(),
  })

  const violetLight = useRef<PointLight>(null!)
  const cyanLight = useRef<PointLight>(null!)
  const magentaLight = useRef<PointLight>(null!)

  useFrame((_, delta) => {
    const step = Math.min(delta, 0.033)
    const state = interaction.current
    const energy = state.visualEnergy

    if (violetLight.current) {
      violetLight.current.intensity = MathUtils.lerp(
        violetLight.current.intensity,
        28 + energy * 10,
        1 - Math.exp(-4.5 * step),
      )
    }

    if (cyanLight.current) {
      cyanLight.current.intensity = MathUtils.lerp(
        cyanLight.current.intensity,
        18 + energy * 7,
        1 - Math.exp(-3.2 * step),
      )
    }

    if (magentaLight.current) {
      magentaLight.current.intensity = MathUtils.lerp(
        magentaLight.current.intensity,
        12 + energy * 4,
        1 - Math.exp(-2.4 * step),
      )
    }
  })

  return (
    <>
      <ambientLight intensity={0.65} />
      <pointLight ref={violetLight} position={[4, 3, 4]} intensity={28} color="#69B7FF" />
      <pointLight ref={cyanLight} position={[-4, -2, 3]} intensity={18} color="#55E0D0" />
      <pointLight ref={magentaLight} position={[0, 4, -4]} intensity={12} color="#69B7FF" />
      <ParticleField interaction={interaction} />
      <ElasticCore interaction={interaction} />
    </>
  )
}

export function InfiniteCoreVisual({
  variant = 'default',
}: {
  variant?: 'default' | 'welcome'
}) {
  const sectionRef = useRef<HTMLElement>(null)
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    const section = sectionRef.current
    if (!section || typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { rootMargin: '100px 0px', threshold: 0 },
    )

    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  return (
    <section
      ref={sectionRef}
      className={
        variant === 'welcome'
          ? 'infinite-core-prototype infinite-core-welcome'
          : 'infinite-core-prototype'
      }
      aria-label="Interactive Infinite Core"
    >
      <div className="infinite-core-heading">
        <span>THE INFINITE</span>
        <span className="infinite-core-status">● SYSTEM AWAKENING</span>
      </div>

      <Canvas
        frameloop={isVisible ? 'always' : 'never'}
        camera={{ position: [0, 0, 8], fov: 42 }}
        dpr={[1, 1.5]}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'low-power',
        }}
      >
        <CoreScene />
      </Canvas>

      <div className="infinite-core-caption">
        <span className="infinite-core-index">00 / 05 — THE ORIGIN</span>
        <h2>A new dimension of intelligence.</h2>
        <p>
          An evolving structure at the centre of the PROMPTARENA universe.
        </p>
      </div>
    </section>
  )
}

export default function InfiniteCore() {
  return (
    <>
      <InfiniteCoreVisual />

      <nav className="infinite-hub" aria-label="Explore PROMPTARENA">
        <a href="#arena-section" className="infinite-hub-card">
          <Swords size={21} />
          <span><strong>AI Arena</strong><small>Challenge AI models</small></span>
        </a>
        <a href="#models-section" className="infinite-hub-card">
          <Compass size={21} />
          <span><strong>Model Universe</strong><small>Discover intelligence</small></span>
        </a>
        <a href="#studio-section" className="infinite-hub-card">
          <WandSparkles size={21} />
          <span><strong>Creator Studio</strong><small>Bring ideas to life</small></span>
        </a>
        <a href="#profile-section" className="infinite-hub-card">
          <UserRound size={21} />
          <span><strong>Player Profile</strong><small>Your activity and progress</small></span>
        </a>
      </nav>

      <div className="infinite-destinations">
        <section id="arena-section" className="infinite-destination infinite-destination-arena">
          <span className="infinite-destination-index">01 / THE BATTLEFIELD</span>
          <div className="infinite-destination-content">
            <Swords size={27} />
            <h2>AI Arena</h2>
            <p>Put intelligence to the test. Challenge AI models, compare their responses, and discover which one comes out on top.</p>
            <Link to="/arena" className="infinite-destination-link">Enter the Arena <span aria-hidden="true">↗</span></Link>
          </div>
        </section>

        <section id="models-section" className="infinite-destination infinite-destination-models">
          <span className="infinite-destination-index">02 / THE INTELLIGENCE</span>
          <div className="infinite-destination-content">
            <Compass size={27} />
            <h2>Model Universe</h2>
            <p>Explore the expanding universe of AI models. Discover different capabilities, personalities, and forms of intelligence.</p>
            <Link to="/models" className="infinite-destination-link">Explore Models <span aria-hidden="true">↗</span></Link>
          </div>
        </section>

        <section id="studio-section" className="infinite-destination infinite-destination-studio">
          <span className="infinite-destination-index">03 / THE CREATION</span>
          <div className="infinite-destination-content">
            <WandSparkles size={27} />
            <h2>Creator Studio</h2>
            <p>Turn imagination into something tangible. Build, experiment, and bring your ideas to life with AI.</p>
            <Link to="/studio" className="infinite-destination-link">Open Studio <span aria-hidden="true">↗</span></Link>
          </div>
        </section>

        <section id="profile-section" className="infinite-destination infinite-destination-profile">
          <span className="infinite-destination-index">04 / YOUR JOURNEY</span>
          <div className="infinite-destination-content">
            <UserRound size={27} />
            <h2>Player Profile</h2>
            <p>Your journey through PROMPTARENA. Track your activity, progress, achievements, and competitive identity.</p>
            <Link to="/profile" className="infinite-destination-link">View Profile <span aria-hidden="true">↗</span></Link>
          </div>
        </section>
      </div>
    </>
  )
}
