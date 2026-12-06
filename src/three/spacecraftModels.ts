import * as THREE from 'three';
import { DOMAIN_VISUAL_META } from '../data/explorer3dData';
import { PROBE_FLEET } from '../data/missionData';
import type { ProbeSpec, SpacecraftCraftId } from '../types/mission';
import type { ProceduralTextureSet } from './textures';

export interface ExplodablePart {
  object: THREE.Object3D;
  basePosition: THREE.Vector3;
  explodeOffset: THREE.Vector3;
}

export interface CraftAssembly {
  craftId: SpacecraftCraftId;
  root: THREE.Group;
  defaultTarget: THREE.Vector3;
  selectableMeshes: THREE.Mesh[];
  explodableParts: ExplodablePart[];
  payloadMeshes: THREE.Mesh[];
}

export interface FleetSceneGraph {
  root: THREE.Group;
  mothercraft: CraftAssembly;
  probes: Record<string, CraftAssembly>;
  architectureOverlay: THREE.Group;
  allSelectableMeshes: THREE.Mesh[];
  dispose: () => void;
}

function createPolygonShape(sides: number, radius: number, rotation = 0): THREE.Shape {
  const shape = new THREE.Shape();
  for (let i = 0; i < sides; i++) {
    const angle = rotation + (i / sides) * Math.PI * 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function tagSubtree(
  root: THREE.Object3D,
  craftId: SpacecraftCraftId,
  componentId: string,
  selectableOut: THREE.Mesh[],
  options?: { isPayload?: boolean; payloadOut?: THREE.Mesh[] }
) {
  root.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh;
      mesh.userData.craftId = craftId;
      mesh.userData.componentId = componentId;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      selectableOut.push(mesh);
      if (options?.isPayload && options.payloadOut) {
        mesh.userData.isPayload = true;
        options.payloadOut.push(mesh);
      }
    }
  });
}

function registerExplodable(
  list: ExplodablePart[],
  object: THREE.Object3D,
  offset: [number, number, number]
) {
  list.push({
    object,
    basePosition: object.position.clone(),
    explodeOffset: new THREE.Vector3(offset[0], offset[1], offset[2]),
  });
}

function buildMothercraft(textures: ProceduralTextureSet): CraftAssembly {
  const root = new THREE.Group();
  root.name = 'MC-00';
  const selectableMeshes: THREE.Mesh[] = [];
  const payloadMeshes: THREE.Mesh[] = [];
  const explodableParts: ExplodablePart[] = [];

  // Dedicated material instances so selection/payload highlights isolate cleanly per subsystem
  const makeBusMat = () =>
    new THREE.MeshStandardMaterial({
      map: textures.carbonPanelMap,
      bumpMap: textures.carbonPanelBump,
      bumpScale: 0.015,
      color: 0x3b4d63,
      roughness: 0.48,
      metalness: 0.35,
    });

  const makeGoldMliMat = () =>
    new THREE.MeshStandardMaterial({
      map: textures.goldMliMap,
      bumpMap: textures.goldMliBump,
      bumpScale: 0.032,
      color: 0xf4c45c,
      roughness: 0.34,
      metalness: 0.82,
    });

  const makeTitaniumMat = () =>
    new THREE.MeshStandardMaterial({
      color: 0xa6b8cc,
      roughness: 0.28,
      metalness: 0.86,
    });

  const makeWhiteDishMat = () =>
    new THREE.MeshStandardMaterial({
      color: 0xe6eef6,
      roughness: 0.36,
      metalness: 0.14,
      side: THREE.DoubleSide,
    });

  // 1. Central Hexagonal Bus Core (mc-structure)
  const structureGroup = new THREE.Group();
  const hexShape = createPolygonShape(6, 1.08, Math.PI / 6);
  const busGeo = new THREE.ExtrudeGeometry(hexShape, {
    depth: 1.32,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 2,
  });
  busGeo.rotateX(Math.PI / 2);
  busGeo.translate(0, 0.66, 0);
  const busMesh = new THREE.Mesh(busGeo, makeBusMat());
  structureGroup.add(busMesh);

  // Structural titanium upper/lower truss collars
  const collarGeo = new THREE.CylinderGeometry(1.16, 1.16, 0.11, 6);
  const topCollar = new THREE.Mesh(collarGeo, makeTitaniumMat());
  topCollar.position.y = 0.72;
  const botCollar = new THREE.Mesh(collarGeo, makeTitaniumMat());
  botCollar.position.y = -0.68;
  structureGroup.add(topCollar, botCollar);

  tagSubtree(structureGroup, 'MC-00', 'mc-structure', selectableMeshes);
  root.add(structureGroup);

  // 2. Thermal Management Subsystem: Gold MLI Shroud + Lateral Radiator Fins (mc-thermal)
  const thermalGroup = new THREE.Group();
  const mliBeltGeo = new THREE.CylinderGeometry(1.12, 1.12, 0.88, 6);
  const mliBelt = new THREE.Mesh(mliBeltGeo, makeGoldMliMat());
  mliBelt.position.y = 0.02;
  thermalGroup.add(mliBelt);

  const radMat = new THREE.MeshStandardMaterial({
    map: textures.radiatorMap,
    color: 0xdce8f4,
    roughness: 0.42,
    metalness: 0.28,
  });
  const radGeo = new THREE.BoxGeometry(0.1, 0.88, 0.92);
  const radLeft = new THREE.Mesh(radGeo, radMat);
  radLeft.position.set(-1.18, 0.08, 0.25);
  radLeft.rotation.y = 0.26;
  const radRight = new THREE.Mesh(radGeo, radMat);
  radRight.position.set(-0.82, 0.08, -0.92);
  radRight.rotation.y = -0.82;
  thermalGroup.add(radLeft, radRight);

  tagSubtree(thermalGroup, 'MC-00', 'mc-thermal', selectableMeshes);
  registerExplodable(explodableParts, thermalGroup, [-0.55, 0.15, 0.35]);
  root.add(thermalGroup);

  // 3. Communications Subsystem: Parabolic High-Gain RF Dish + Tripod + Optical Terminal (mc-comms)
  const commsGroup = new THREE.Group();
  commsGroup.position.set(0, 1.05, 0);

  const dishProfile: THREE.Vector2[] = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const r = t * 1.48;
    const y = 0.42 * (t * t);
    dishProfile.push(new THREE.Vector2(r, y));
  }
  const dishGeo = new THREE.LatheGeometry(dishProfile, 40);
  const dishMesh = new THREE.Mesh(dishGeo, makeWhiteDishMat());
  dishMesh.position.y = 0.18;
  commsGroup.add(dishMesh);

  // Dish rear structural ribs
  const backingRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.38, 0.24, 18),
    makeTitaniumMat()
  );
  backingRing.position.y = 0.1;
  commsGroup.add(backingRing);

  // Tripod feed struts + subreflector
  const subReflector = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.16, 0.14, 24),
    makeTitaniumMat()
  );
  subReflector.position.y = 1.15;
  commsGroup.add(subReflector);

  const feedHorn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.14, 0.36, 16),
    makeGoldMliMat()
  );
  feedHorn.position.y = 0.36;
  commsGroup.add(feedHorn);

  for (let s = 0; s < 3; s++) {
    const ang = (s / 3) * Math.PI * 2;
    const strutCurve = new THREE.LineCurve3(
      new THREE.Vector3(Math.cos(ang) * 1.16, 0.44, Math.sin(ang) * 1.16),
      new THREE.Vector3(Math.cos(ang) * 0.16, 1.12, Math.sin(ang) * 0.16)
    );
    const strut = new THREE.Mesh(
      new THREE.TubeGeometry(strutCurve, 4, 0.025, 8, false),
      makeTitaniumMat()
    );
    commsGroup.add(strut);
  }

  // Candidate Optical Laser Transceiver (DSOC lineage gimbal on side collar)
  const opticalGimbal = new THREE.Group();
  opticalGimbal.position.set(0.86, 0.02, 0.56);
  const opticalBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.16, 0.42, 20),
    makeTitaniumMat()
  );
  opticalBarrel.rotation.x = Math.PI / 5;
  const opticalLens = new THREE.Mesh(
    new THREE.CircleGeometry(0.12, 20),
    new THREE.MeshStandardMaterial({
      color: 0x55c8f2,
      emissive: 0x165e84,
      emissiveIntensity: 0.7,
      roughness: 0.1,
      metalness: 0.4,
    })
  );
  opticalLens.position.set(0, 0.17, 0.125);
  opticalLens.rotation.x = -Math.PI / 2 + Math.PI / 5;
  opticalGimbal.add(opticalBarrel, opticalLens);
  commsGroup.add(opticalGimbal);

  tagSubtree(commsGroup, 'MC-00', 'mc-comms', selectableMeshes);
  registerExplodable(explodableParts, commsGroup, [0, 1.35, 0]);
  root.add(commsGroup);

  // 4. Radioisotope Power Subsystem (Twin Finned RTG Booms) (mc-power)
  const powerGroup = new THREE.Group();
  [-1, 1].forEach((side) => {
    const rtgUnit = new THREE.Group();
    rtgUnit.position.set(side * 1.62, -0.14, 0);

    // Truss boom
    const boom = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.065, 0.92, 10),
      makeTitaniumMat()
    );
    boom.rotation.z = Math.PI / 2;
    boom.position.x = -side * 0.44;
    rtgUnit.add(boom);

    // Finned RTG cylinder
    const canister = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 1.04, 16),
      new THREE.MeshStandardMaterial({
        color: 0x202c3d,
        roughness: 0.42,
        metalness: 0.72,
      })
    );
    canister.rotation.z = side * (Math.PI / 2.25);
    rtgUnit.add(canister);

    // 6 longitudinal radiator fins per RTG
    for (let f = 0; f < 6; f++) {
      const fin = new THREE.Mesh(
        new THREE.BoxGeometry(0.92, 0.02, 0.18),
        makeTitaniumMat()
      );
      const a = (f / 6) * Math.PI * 2;
      fin.position.set(0, Math.sin(a) * 0.25, Math.cos(a) * 0.25);
      fin.rotation.x = a;
      rtgUnit.add(fin);
    }

    // End cap warm amber status badge
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.2, 0.08, 16),
      makeGoldMliMat()
    );
    cap.rotation.z = side * (Math.PI / 2.25);
    cap.position.x = side * 0.54;
    rtgUnit.add(cap);

    powerGroup.add(rtgUnit);
  });

  tagSubtree(powerGroup, 'MC-00', 'mc-power', selectableMeshes);
  registerExplodable(explodableParts, powerGroup, [0, 0, 0]);
  // Also explode individual left/right RTG wings slightly outward
  registerExplodable(explodableParts, powerGroup.children[0], [-0.95, 0, 0]);
  registerExplodable(explodableParts, powerGroup.children[1], [0.95, 0, 0]);
  root.add(powerGroup);

  // 5. Navigation & Attitude Control (Twin Star Trackers + RCS Clusters) (mc-navigation)
  const gncGroup = new THREE.Group();
  const trackerPositions: Array<[number, number, number, number]> = [
    [0.64, 0.8, 0.76, 0.4],
    [-0.58, 0.8, 0.76, -0.38],
  ];
  trackerPositions.forEach(([x, y, z, rz]) => {
    const baffle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.08, 0.28, 16, 1, true),
      makeTitaniumMat()
    );
    baffle.position.set(x, y, z);
    baffle.rotation.set(0.48, 0, rz);
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.18), makeBusMat());
    base.position.set(x, y - 0.12, z - 0.04);
    gncGroup.add(baffle, base);
  });
  tagSubtree(gncGroup, 'MC-00', 'mc-navigation', selectableMeshes);
  registerExplodable(explodableParts, gncGroup, [0, 0.55, 0.75]);
  root.add(gncGroup);

  // 6. Mothercraft Remote-Sensing Payload Bay (UV Lyman-alpha / All-Sky ENA / Optical) (mc-payload)
  const mcPayloadGroup = new THREE.Group();
  mcPayloadGroup.position.set(0, 0.74, -0.68);
  const instHousing = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.36, 0.52),
    makeGoldMliMat()
  );
  const uvAperture = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.18, 0.26, 20),
    new THREE.MeshStandardMaterial({
      color: 0x3b86aa,
      emissive: 0x104764,
      emissiveIntensity: 0.55,
      roughness: 0.2,
      metalness: 0.75,
    })
  );
  uvAperture.rotation.x = -Math.PI / 3;
  uvAperture.position.set(-0.18, 0.14, -0.24);
  const enaCamera = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.15, 0.22, 16),
    new THREE.MeshStandardMaterial({
      color: 0x5dc491,
      emissive: 0x154d35,
      emissiveIntensity: 0.5,
      roughness: 0.25,
      metalness: 0.7,
    })
  );
  enaCamera.rotation.x = -Math.PI / 3;
  enaCamera.position.set(0.2, 0.14, -0.24);
  mcPayloadGroup.add(instHousing, uvAperture, enaCamera);

  tagSubtree(mcPayloadGroup, 'MC-00', 'mc-payload', selectableMeshes, {
    isPayload: true,
    payloadOut: payloadMeshes,
  });
  registerExplodable(explodableParts, mcPayloadGroup, [0, 0.65, -0.85]);
  root.add(mcPayloadGroup);

  // 7. Probe Deployment Collar & 6 Separation Adapters (mc-deployment)
  const deployGroup = new THREE.Group();
  deployGroup.position.y = -0.86;
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.02, 0.065, 12, 36),
    makeTitaniumMat()
  );
  ring.rotation.x = Math.PI / 2;
  deployGroup.add(ring);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const dock = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.16, 0.16, 12),
      makeGoldMliMat()
    );
    dock.position.set(Math.cos(a) * 1.05, 0, Math.sin(a) * 1.05);
    dock.rotation.z = -Math.cos(a) * (Math.PI / 2);
    dock.rotation.x = Math.sin(a) * (Math.PI / 2);
    deployGroup.add(dock);
  }
  tagSubtree(deployGroup, 'MC-00', 'mc-deployment', selectableMeshes);
  registerExplodable(explodableParts, deployGroup, [0, -0.55, 0]);
  root.add(deployGroup);

  // 8. Propulsion & Cruise Stage Interface Ring (Conceptual — Unselected) (mc-propulsion)
  const propGroup = new THREE.Group();
  propGroup.position.y = -1.38;
  const tankShell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.76, 0.64, 0.72, 18),
    makeBusMat()
  );
  tankShell.position.y = 0.2;
  const nozzleProfile = [
    new THREE.Vector2(0.16, 0.25),
    new THREE.Vector2(0.24, 0.06),
    new THREE.Vector2(0.42, -0.32),
    new THREE.Vector2(0.46, -0.42),
  ];
  const nozzle = new THREE.Mesh(
    new THREE.LatheGeometry(nozzleProfile, 28),
    new THREE.MeshStandardMaterial({
      color: 0x455365,
      roughness: 0.32,
      metalness: 0.88,
      side: THREE.DoubleSide,
    })
  );
  nozzle.position.y = -0.2;
  propGroup.add(tankShell, nozzle);

  tagSubtree(propGroup, 'MC-00', 'mc-propulsion', selectableMeshes);
  registerExplodable(explodableParts, propGroup, [0, -1.25, 0]);
  root.add(propGroup);

  return {
    craftId: 'MC-00',
    root,
    defaultTarget: new THREE.Vector3(0, 0.1, 0),
    selectableMeshes,
    explodableParts,
    payloadMeshes,
  };
}

function buildProbe(probeSpec: ProbeSpec, textures: ProceduralTextureSet): CraftAssembly {
  const craftId = probeSpec.id as SpacecraftCraftId;
  const root = new THREE.Group();
  root.name = craftId;

  const selectableMeshes: THREE.Mesh[] = [];
  const payloadMeshes: THREE.Mesh[] = [];
  const explodableParts: ExplodablePart[] = [];

  const busMat = new THREE.MeshStandardMaterial({
    map: textures.carbonPanelMap,
    bumpMap: textures.carbonPanelBump,
    bumpScale: 0.012,
    color: 0x35495e,
    roughness: 0.45,
    metalness: 0.4,
  });

  const goldMat = new THREE.MeshStandardMaterial({
    map: textures.goldMliMap,
    bumpMap: textures.goldMliBump,
    bumpScale: 0.028,
    color: 0xf4c45c,
    roughness: 0.34,
    metalness: 0.84,
  });

  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xb1c2d4,
    roughness: 0.26,
    metalness: 0.86,
  });

  // 1. Octagonal Compact Probe Bus
  const busGroup = new THREE.Group();
  const oct = createPolygonShape(8, 0.42, Math.PI / 8);
  const bodyGeo = new THREE.ExtrudeGeometry(oct, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  bodyGeo.rotateX(Math.PI / 2);
  bodyGeo.translate(0, 0.17, 0);
  const bodyMesh = new THREE.Mesh(bodyGeo, busMat);
  const shroudMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.435, 0.435, 0.2, 8),
    goldMat
  );
  busGroup.add(bodyMesh, shroudMesh);
  tagSubtree(busGroup, craftId, 'probe-architecture', selectableMeshes);
  root.add(busGroup);

  // 2. Local RF Relay Dish (facing MC-00)
  const dishGroup = new THREE.Group();
  dishGroup.position.set(0, 0.28, 0);
  const dishPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.14, 0.03),
    new THREE.Vector2(0.28, 0.11),
  ];
  const relayDish = new THREE.Mesh(
    new THREE.LatheGeometry(dishPts, 24),
    new THREE.MeshStandardMaterial({
      color: 0xe4edf6,
      roughness: 0.35,
      metalness: 0.2,
      side: THREE.DoubleSide,
    })
  );
  const feedPin = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.18, 10), metalMat);
  feedPin.position.y = 0.09;
  dishGroup.add(relayDish, feedPin);
  tagSubtree(dishGroup, craftId, 'probe-architecture', selectableMeshes);
  registerExplodable(explodableParts, dishGroup, [0, 0.38, 0]);
  root.add(dishGroup);

  // 3. Miniature Probe RTG Capsule
  const rtgGroup = new THREE.Group();
  rtgGroup.position.set(0, -0.32, 0);
  const rtgCan = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.14, 0.34, 12),
    new THREE.MeshStandardMaterial({ color: 0x263446, roughness: 0.45, metalness: 0.72 })
  );
  rtgGroup.add(rtgCan);
  tagSubtree(rtgGroup, craftId, 'probe-architecture', selectableMeshes);
  registerExplodable(explodableParts, rtgGroup, [0, -0.38, 0]);
  root.add(rtgGroup);

  // 4. Three Assigned Scientific Domain Modules (colour-coded by domain)
  probeSpec.domains.forEach((domainId, idx) => {
    const meta = DOMAIN_VISUAL_META[domainId];
    const angle = (idx / 3) * Math.PI * 2 + Math.PI / 6;
    const modGroup = new THREE.Group();
    const rx = Math.cos(angle) * 0.45;
    const rz = Math.sin(angle) * 0.45;
    modGroup.position.set(rx, 0.02, rz);
    modGroup.rotation.y = -angle;

    const accentMat = new THREE.MeshStandardMaterial({
      color: meta.colorNum,
      emissive: meta.colorNum,
      emissiveIntensity: 0.28,
      roughness: 0.3,
      metalness: 0.55,
    });

    if (domainId === 'MAG') {
      // Deployable Fluxgate Boom + Dual Sensors
      const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.95, 10), metalMat);
      boom.rotation.z = -Math.PI / 2;
      boom.position.x = 0.46;
      const tipSensor = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.09), accentMat);
      tipSensor.position.x = 0.92;
      const midSensor = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.08, 0.08), accentMat);
      midSensor.position.x = 0.52;
      modGroup.add(boom, tipSensor, midSensor);
    } else if (domainId === 'PW') {
      // Plasma Wave Orthogonal Dipole Antennas + Search-Coil Box
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.16), accentMat);
      const antA = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.85, 8), metalMat);
      antA.rotation.z = Math.PI / 4;
      antA.position.set(0.28, 0.28, 0);
      const antB = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.85, 8), metalMat);
      antB.rotation.z = -Math.PI / 4;
      antB.position.set(0.28, -0.28, 0);
      modGroup.add(box, antA, antB);
    } else if (domainId === 'DUST') {
      // Large-area Dust Impact Collector Funnel
      const panel = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.12, 0.14, 16), accentMat);
      panel.rotation.z = -Math.PI / 2;
      panel.position.x = 0.1;
      modGroup.add(panel);
    } else {
      // TP / EPCR / NA compact collimated sensor housing
      const housing = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.18), accentMat);
      const aperture = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.12, 14), metalMat);
      aperture.rotation.z = -Math.PI / 2;
      aperture.position.x = 0.12;
      modGroup.add(housing, aperture);
    }

    tagSubtree(modGroup, craftId, 'probe-architecture', selectableMeshes, {
      isPayload: true,
      payloadOut: payloadMeshes,
    });
    registerExplodable(explodableParts, modGroup, [Math.cos(angle) * 0.42, 0.06, Math.sin(angle) * 0.42]);
    root.add(modGroup);
  });

  return {
    craftId,
    root,
    defaultTarget: new THREE.Vector3(),
    selectableMeshes,
    explodableParts,
    payloadMeshes,
  };
}

function buildArchitectureOverlay(probePositions: Record<string, THREE.Vector3>): THREE.Group {
  const overlay = new THREE.Group();
  overlay.name = 'architecture-overlay';

  // Logical Cyclic Double-Overlap Ring connecting P-01 -> P-02 -> ... -> P-06 -> P-01
  const orderedIds = ['P-01', 'P-02', 'P-03', 'P-04', 'P-05', 'P-06'];
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x55c8f2,
    transparent: true,
    opacity: 0.5,
  });

  orderedIds.forEach((id, idx) => {
    const pA = probePositions[id];
    const pB = probePositions[orderedIds[(idx + 1) % orderedIds.length]];
    const mid = pA.clone().add(pB).multiplyScalar(0.54);
    const curve = new THREE.QuadraticBezierCurve3(pA, mid, pB);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.018, 6, false), ringMat);
    overlay.add(tube);
  });

  // MC-00 Local RF Telemetry Links to each probe (dashed conceptual lines)
  const relayMat = new THREE.LineDashedMaterial({
    color: 0xff9933,
    dashSize: 0.24,
    gapSize: 0.14,
    transparent: true,
    opacity: 0.72,
  });

  orderedIds.forEach((id) => {
    const geom = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0.2, 0),
      probePositions[id],
    ]);
    const line = new THREE.Line(geom, relayMat);
    line.computeLineDistances();
    overlay.add(line);
  });

  return overlay;
}

export function createSuperVoyagerFleet(textures: ProceduralTextureSet): FleetSceneGraph {
  const root = new THREE.Group();
  const mothercraft = buildMothercraft(textures);
  root.add(mothercraft.root);

  const probes: Record<string, CraftAssembly> = {};
  const probePositions: Record<string, THREE.Vector3> = {};
  const allSelectableMeshes: THREE.Mesh[] = [...mothercraft.selectableMeshes];

  const formationRadius = 4.65;
  PROBE_FLEET.forEach((probeSpec, idx) => {
    const assembly = buildProbe(probeSpec, textures);
    const angle = (probeSpec.angleDeg * Math.PI) / 180;
    const elev = Math.sin(idx * 1.35) * 0.48;
    const px = Math.cos(angle) * formationRadius;
    const pz = Math.sin(angle) * formationRadius;

    assembly.root.position.set(px, elev, pz);
    // Orient probe relay face inward toward Mothercraft
    assembly.root.lookAt(0, 0.2, 0);
    assembly.defaultTarget.copy(assembly.root.position);

    probes[probeSpec.id] = assembly;
    probePositions[probeSpec.id] = assembly.root.position.clone();
    allSelectableMeshes.push(...assembly.selectableMeshes);
    root.add(assembly.root);
  });

  const architectureOverlay = buildArchitectureOverlay(probePositions);
  root.add(architectureOverlay);

  const dispose = () => {
    const disposedGeos = new Set<THREE.BufferGeometry>();
    const disposedMats = new Set<THREE.Material>();
    root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh || (obj as THREE.Line).isLine) {
        const renderable = obj as THREE.Mesh | THREE.Line;
        if (renderable.geometry && !disposedGeos.has(renderable.geometry)) {
          disposedGeos.add(renderable.geometry);
          renderable.geometry.dispose();
        }
        const mat = renderable.material;
        if (Array.isArray(mat)) {
          mat.forEach((m) => {
            if (!disposedMats.has(m)) {
              disposedMats.add(m);
              m.dispose();
            }
          });
        } else if (mat && !disposedMats.has(mat)) {
          disposedMats.add(mat);
          mat.dispose();
        }
      }
    });
  };

  return {
    root,
    mothercraft,
    probes,
    architectureOverlay,
    allSelectableMeshes,
    dispose,
  };
}
