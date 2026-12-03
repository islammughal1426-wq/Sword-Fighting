import * as THREE from 'three';
import type { ProceduralTextureSet } from './proceduralTextures';

export interface BuiltArmoryModel {
  group: THREE.Group;
  cameraDistance: number;
  targetY: number;
  dispose: () => void;
}

function makeBladeGeometry(
  length: number,
  baseWidth: number,
  tipLength: number,
  thickness: number,
  fullerLength: number,
): THREE.BufferGeometry {
  // Custom diamond/hexagonal cross-section blade with central fuller ridge
  const segments = 16;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const rings: { y: number; hw: number; ht: number; fuller: number }[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const y = t * length;
    let hw = baseWidth * (1 - t * 0.22);
    if (y > length - tipLength) {
      const tipT = (y - (length - tipLength)) / tipLength;
      hw = hw * Math.cos((tipT * Math.PI) / 2);
      hw = Math.max(0.002, hw);
    }
    const ht = thickness * (1 - t * 0.45);
    const inFuller = y > 0.04 && y < fullerLength;
    const fuller = inFuller ? ht * 0.48 : ht;
    rings.push({ y, hw, ht, fuller });
  }

  // 8 vertices per ring around cross-section:
  // 0: right edge, 1: front-right bevel, 2: front center (fuller), 3: front-left bevel,
  // 4: left edge, 5: back-left bevel, 6: back center (fuller), 7: back-right bevel
  for (let i = 0; i <= segments; i++) {
    const { y, hw, ht, fuller } = rings[i];
    const v = i / segments;
    const bevelX = hw * 0.34;
    const pts: [number, number, number][] = [
      [hw, y, 0],
      [bevelX, y, ht],
      [0, y, fuller],
      [-bevelX, y, ht],
      [-hw, y, 0],
      [-bevelX, y, -ht],
      [0, y, -fuller],
      [bevelX, y, -ht],
    ];
    for (let j = 0; j < 8; j++) {
      positions.push(pts[j][0], pts[j][1], pts[j][2]);
      uvs.push(j / 8, v);
    }
  }

  for (let i = 0; i < segments; i++) {
    const r0 = i * 8;
    const r1 = (i + 1) * 8;
    for (let j = 0; j < 8; j++) {
      const next = (j + 1) % 8;
      indices.push(r0 + j, r1 + j, r1 + next);
      indices.push(r0 + j, r1 + next, r0 + next);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createSteelMaterial(
  textures: ProceduralTextureSet,
  ashenFinish: boolean,
  isSoftwareGl: boolean,
): THREE.MeshPhysicalMaterial {
  if (ashenFinish) {
    return new THREE.MeshPhysicalMaterial({
      map: textures.ashenSteel,
      roughnessMap: textures.roughnessMetal,
      color: new THREE.Color('#7a96ad'),
      metalness: 0.9,
      roughness: 0.32,
      clearcoat: 0.45,
      clearcoatRoughness: 0.2,
      iridescence: isSoftwareGl ? 0 : 0.35,
      iridescenceIOR: 1.4,
      envMapIntensity: 1.35,
    });
  }
  return new THREE.MeshPhysicalMaterial({
    map: textures.damascusSteel,
    roughnessMap: textures.roughnessMetal,
    color: new THREE.Color('#d9e0e8'),
    metalness: 0.94,
    roughness: 0.18,
    anisotropy: isSoftwareGl ? 0 : 0.7,
    anisotropyRotation: Math.PI / 2,
    envMapIntensity: 1.45,
  });
}

function enableShadows(root: THREE.Object3D, cast: boolean, receive: boolean) {
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      obj.castShadow = cast;
      obj.receiveShadow = receive;
    }
  });
}

export function buildArmoryModel(
  itemId: string,
  textures: ProceduralTextureSet,
  ashenFinishActive: boolean,
  isSoftwareGl: boolean,
  equippedWeaponId?: string,
): BuiltArmoryModel {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(res: T): T => {
    disposables.push(res);
    return res;
  };

  const group = new THREE.Group();

  const useAshen = ashenFinishActive || itemId === 'ashen-patina';
  const bladeMat = track(createSteelMaterial(textures, useAshen, isSoftwareGl));
  const darkIronMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x383e47,
      roughnessMap: textures.roughnessMetal,
      metalness: 0.85,
      roughness: 0.42,
      envMapIntensity: 1.15,
    }),
  );
  const brassMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd7a165,
      metalness: 0.9,
      roughness: 0.24,
      envMapIntensity: 1.3,
    }),
  );
  const leatherMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.leatherWrap,
      color: 0x453933,
      metalness: 0.05,
      roughness: 0.78,
    }),
  );
  const woodMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.charredWood,
      color: 0x4e4038,
      metalness: 0.04,
      roughness: 0.82,
    }),
  );
  const woolMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.brigandineWool,
      color: 0x3b444f,
      metalness: 0.06,
      roughness: 0.86,
    }),
  );

  const buildSword = (variant: 'bastard' | 'arming' | 'oath') => {
    const swordGroup = new THREE.Group();
    const isBastard = variant === 'bastard';
    const isArming = variant === 'arming';

    const bladeLen = isBastard ? 1.58 : isArming ? 1.16 : 1.48;
    const baseW = isBastard ? 0.055 : isArming ? 0.052 : 0.048;
    const tipLen = isBastard ? 0.28 : 0.22;
    const fullerLen = isBastard ? 1.05 : isArming ? 0.78 : 0.96;

    // 1. Blade
    const bladeGeo = track(makeBladeGeometry(bladeLen, baseW, tipLen, 0.014, fullerLen));
    const blade = new THREE.Mesh(bladeGeo, bladeMat);
    blade.position.y = 0.48;
    swordGroup.add(blade);

    // 2. Ricasso / Steel Collar
    const collarGeo = track(new THREE.BoxGeometry(baseW * 2.05, 0.055, 0.032));
    const collar = new THREE.Mesh(collarGeo, isBastard ? brassMat : darkIronMat);
    collar.position.y = 0.455;
    swordGroup.add(collar);

    // 3. Crossguard (swept curve for Valen's, upturned for Nordic, octagonal straight for Iron Oath)
    const guardShape = new THREE.Shape();
    const gw = isBastard ? 0.24 : isArming ? 0.16 : 0.21;
    guardShape.moveTo(-gw, -0.016);
    guardShape.quadraticCurveTo(0, isBastard ? 0.025 : isArming ? -0.035 : 0.008, gw, -0.016);
    guardShape.lineTo(gw * 1.04, 0.018);
    guardShape.quadraticCurveTo(0, isBastard ? 0.055 : isArming ? -0.005 : 0.032, -gw * 1.04, 0.018);
    guardShape.closePath();

    const guardGeo = track(
      new THREE.ExtrudeGeometry(guardShape, {
        depth: 0.034,
        bevelEnabled: true,
        bevelThickness: 0.008,
        bevelSize: 0.008,
        bevelSegments: 2,
      }),
    );
    guardGeo.center();
    const guard = new THREE.Mesh(guardGeo, isBastard ? darkIronMat : darkIronMat);
    guard.position.y = 0.425;
    swordGroup.add(guard);

    // Guard Quillon End-caps
    const capGeo = track(new THREE.CylinderGeometry(0.016, 0.022, 0.036, 8));
    [-gw, gw].forEach((xPos) => {
      const cap = new THREE.Mesh(capGeo, isBastard ? brassMat : darkIronMat);
      cap.rotation.z = xPos > 0 ? -Math.PI / 2 : Math.PI / 2;
      cap.position.set(xPos * 1.03, 0.425, 0);
      swordGroup.add(cap);
    });

    // 4. Sculpted Leather Grip (Lathe)
    const gripLen = isBastard ? 0.28 : isArming ? 0.16 : 0.25;
    const gripPts = [
      new THREE.Vector2(0.018, 0),
      new THREE.Vector2(0.024, gripLen * 0.25),
      new THREE.Vector2(0.026, gripLen * 0.55),
      new THREE.Vector2(0.023, gripLen * 0.85),
      new THREE.Vector2(0.02, gripLen),
    ];
    const gripGeo = track(new THREE.LatheGeometry(gripPts, 16));
    const grip = new THREE.Mesh(gripGeo, leatherMat);
    grip.position.y = 0.415 - gripLen;
    swordGroup.add(grip);

    // 5. Brass Wire Spacer Rings on Grip
    const ringGeo = track(new THREE.TorusGeometry(0.026, 0.004, 8, 20));
    [0.2, 0.5, 0.8].forEach((ratio) => {
      const ring = new THREE.Mesh(ringGeo, isBastard ? brassMat : darkIronMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.415 - gripLen * ratio;
      swordGroup.add(ring);
    });

    // 6. Pommel (Scent-stopper / Trilobate / Wheel)
    const pommelY = 0.415 - gripLen - 0.04;
    if (isBastard) {
      const pommelPts = [
        new THREE.Vector2(0.001, -0.055),
        new THREE.Vector2(0.026, -0.035),
        new THREE.Vector2(0.044, 0.012),
        new THREE.Vector2(0.022, 0.042),
        new THREE.Vector2(0.001, 0.046),
      ];
      const pomGeo = track(new THREE.LatheGeometry(pommelPts, 8));
      const pommel = new THREE.Mesh(pomGeo, darkIronMat);
      pommel.position.y = pommelY;
      swordGroup.add(pommel);
    } else if (isArming) {
      const pomGeo = track(new THREE.CylinderGeometry(0.038, 0.045, 0.05, 6));
      const pommel = new THREE.Mesh(pomGeo, brassMat);
      pommel.position.y = pommelY;
      swordGroup.add(pommel);
    } else {
      const pomGeo = track(new THREE.CylinderGeometry(0.044, 0.044, 0.032, 20));
      pomGeo.rotateX(Math.PI / 2);
      const pommel = new THREE.Mesh(pomGeo, darkIronMat);
      pommel.position.y = pommelY;
      swordGroup.add(pommel);
    }

    // Center sword vertically for turntable inspection
    swordGroup.position.y = 0.15;
    swordGroup.rotation.z = -0.18;
    return swordGroup;
  };

  let cameraDistance = 2.6;
  let targetY = 1.05;

  if (itemId === 'valen-bastard' || itemId === 'nordic-arming' || itemId === 'iron-oath-blade') {
    const variant =
      itemId === 'valen-bastard' ? 'bastard' : itemId === 'nordic-arming' ? 'arming' : 'oath';
    group.add(buildSword(variant));
    cameraDistance = variant === 'arming' ? 2.25 : 2.65;
    targetY = variant === 'arming' ? 0.92 : 1.1;
  } else if (itemId === 'ashen-war-axe') {
    const axeGroup = new THREE.Group();

    // 1. Charred Ash Haft (curved sweep via TubeGeometry)
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.12, 0),
      new THREE.Vector3(0.015, 0.65, 0),
      new THREE.Vector3(-0.01, 1.25, 0),
      new THREE.Vector3(-0.025, 1.85, 0),
    ]);
    const haftGeo = track(new THREE.TubeGeometry(curve, 24, 0.026, 12, false));
    const haft = new THREE.Mesh(haftGeo, woodMat);
    axeGroup.add(haft);

    // 2. Leather Grip Wraps on Haft
    const wrapGeo = track(new THREE.CylinderGeometry(0.031, 0.031, 0.24, 14));
    const wrap1 = new THREE.Mesh(wrapGeo, leatherMat);
    wrap1.position.set(0.008, 0.42, 0);
    axeGroup.add(wrap1);
    const wrap2 = new THREE.Mesh(wrapGeo, leatherMat);
    wrap2.position.set(-0.008, 1.15, 0);
    axeGroup.add(wrap2);

    // 3. Bearded Forged Iron Axe Head
    const headShape = new THREE.Shape();
    headShape.moveTo(-0.04, -0.06);
    headShape.lineTo(0.08, -0.055);
    headShape.quadraticCurveTo(0.22, -0.1, 0.34, -0.26);
    headShape.quadraticCurveTo(0.41, -0.05, 0.36, 0.15);
    headShape.quadraticCurveTo(0.2, 0.08, 0.05, 0.075);
    headShape.lineTo(-0.05, 0.075);
    headShape.closePath();

    const headGeo = track(
      new THREE.ExtrudeGeometry(headShape, {
        depth: 0.032,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.01,
        bevelSegments: 2,
      }),
    );
    headGeo.translate(0, 0, -0.016);
    const axeHead = new THREE.Mesh(headGeo, bladeMat);
    axeHead.position.set(-0.02, 1.66, 0);
    axeGroup.add(axeHead);

    // 4. Socket Cheek Plates & Brass Rivets
    const socketGeo = track(new THREE.BoxGeometry(0.08, 0.16, 0.068));
    const socket = new THREE.Mesh(socketGeo, darkIronMat);
    socket.position.set(-0.025, 1.66, 0);
    axeGroup.add(socket);

    const rivetGeo = track(new THREE.SphereGeometry(0.009, 8, 8));
    [-0.04, 0.04].forEach((ry) => {
      [-0.035, 0.035].forEach((rz) => {
        const rivet = new THREE.Mesh(rivetGeo, brassMat);
        rivet.position.set(-0.025, 1.66 + ry, rz);
        axeGroup.add(rivet);
      });
    });

    // 5. Butt Spike Cap
    const buttGeo = track(new THREE.ConeGeometry(0.03, 0.09, 8));
    buttGeo.rotateX(Math.PI);
    const butt = new THREE.Mesh(buttGeo, darkIronMat);
    butt.position.set(0, 0.08, 0);
    axeGroup.add(butt);

    axeGroup.rotation.z = 0.14;
    group.add(axeGroup);
    cameraDistance = 2.55;
    targetY = 1.05;
  } else if (itemId === 'oaken-heater') {
    const shieldGroup = new THREE.Group();

    // 1. Heater Shield Body (ExtrudeGeometry)
    const s = new THREE.Shape();
    s.moveTo(-0.42, 0.52);
    s.quadraticCurveTo(0, 0.56, 0.42, 0.52);
    s.quadraticCurveTo(0.43, -0.05, 0, -0.58);
    s.quadraticCurveTo(-0.43, -0.05, -0.42, 0.52);

    const bodyGeo = track(
      new THREE.ExtrudeGeometry(s, {
        depth: 0.035,
        bevelEnabled: true,
        bevelThickness: 0.01,
        bevelSize: 0.01,
        bevelSegments: 2,
      }),
    );
    bodyGeo.translate(0, 0, -0.017);
    const body = new THREE.Mesh(bodyGeo, woodMat);
    shieldGroup.add(body);

    // 2. Forged Steel Face Plate & Rim Trim
    const rimGeo = track(
      new THREE.ExtrudeGeometry(s, {
        depth: 0.012,
        bevelEnabled: true,
        bevelThickness: 0.008,
        bevelSize: 0.012,
        bevelSegments: 2,
      }),
    );
    rimGeo.scale(1.03, 1.03, 1);
    rimGeo.translate(0, 0, 0.012);
    const rimMesh = new THREE.Mesh(rimGeo, darkIronMat);
    shieldGroup.add(rimMesh);

    // 3. Heraldic Steel Chevron Overlay
    const chevShape = new THREE.Shape();
    chevShape.moveTo(-0.34, 0.1);
    chevShape.lineTo(0, 0.34);
    chevShape.lineTo(0.34, 0.1);
    chevShape.lineTo(0.34, -0.02);
    chevShape.lineTo(0, 0.21);
    chevShape.lineTo(-0.34, -0.02);
    chevShape.closePath();
    const chevGeo = track(
      new THREE.ExtrudeGeometry(chevShape, {
        depth: 0.012,
        bevelEnabled: true,
        bevelThickness: 0.004,
        bevelSize: 0.004,
        bevelSegments: 1,
      }),
    );
    chevGeo.translate(0, 0, 0.026);
    const chev = new THREE.Mesh(chevGeo, bladeMat);
    shieldGroup.add(chev);

    // 4. Central Domed Iron Boss (Lathe)
    const bossPts = [
      new THREE.Vector2(0.001, 0.095),
      new THREE.Vector2(0.06, 0.08),
      new THREE.Vector2(0.11, 0.03),
      new THREE.Vector2(0.145, 0.005),
      new THREE.Vector2(0.145, 0),
    ];
    const bossGeo = track(new THREE.LatheGeometry(bossPts, 24));
    bossGeo.rotateX(Math.PI / 2);
    const boss = new THREE.Mesh(bossGeo, bladeMat);
    boss.position.set(0, 0.06, 0.034);
    shieldGroup.add(boss);

    // 5. Brass Studs (InstancedMesh)
    const studGeo = track(new THREE.SphereGeometry(0.012, 8, 8));
    const studCount = 12;
    const studs = new THREE.InstancedMesh(studGeo, brassMat, studCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < studCount; i++) {
      const a = (i / studCount) * Math.PI * 2;
      const r = i < 6 ? 0.13 : 0.32;
      const yOff = i < 6 ? 0.06 : 0.14;
      dummy.position.set(Math.cos(a) * r, yOff + Math.sin(a) * r * 0.75, 0.038);
      dummy.updateMatrix();
      studs.setMatrixAt(i, dummy.matrix);
    }
    studs.computeBoundingSphere();
    shieldGroup.add(studs);

    // 6. Rear Leather Straps
    const strapGeo = track(new THREE.BoxGeometry(0.28, 0.04, 0.02));
    [-0.12, 0.16].forEach((sy) => {
      const strap = new THREE.Mesh(strapGeo, leatherMat);
      strap.position.set(0, sy, -0.038);
      shieldGroup.add(strap);
    });

    shieldGroup.position.y = 0.85;
    shieldGroup.rotation.x = -0.1;
    group.add(shieldGroup);
    cameraDistance = 2.05;
    targetY = 0.85;
  } else if (itemId === 'ironbound-buckler') {
    const bucklerGroup = new THREE.Group();

    // 1. Dished Buckler Plate (Lathe)
    const dishPts = [
      new THREE.Vector2(0.001, 0.11),
      new THREE.Vector2(0.055, 0.095),
      new THREE.Vector2(0.115, 0.035),
      new THREE.Vector2(0.26, 0.015),
      new THREE.Vector2(0.32, 0.035),
      new THREE.Vector2(0.335, 0.015),
      new THREE.Vector2(0.315, -0.01),
      new THREE.Vector2(0.11, -0.005),
      new THREE.Vector2(0.001, 0.02),
    ];
    const dishGeo = track(new THREE.LatheGeometry(dishPts, 32));
    dishGeo.rotateX(Math.PI / 2);
    const dish = new THREE.Mesh(dishGeo, bladeMat);
    bucklerGroup.add(dish);

    // 2. Rolled Rim Ring
    const rimGeo = track(new THREE.TorusGeometry(0.325, 0.018, 12, 36));
    const rim = new THREE.Mesh(rimGeo, darkIronMat);
    rim.position.z = 0.022;
    bucklerGroup.add(rim);

    // 3. Brass Boss Ring & Perimeter Rivets
    const bossRingGeo = track(new THREE.TorusGeometry(0.115, 0.01, 10, 28));
    const bossRing = new THREE.Mesh(bossRingGeo, brassMat);
    bossRing.position.z = 0.032;
    bucklerGroup.add(bossRing);

    const studGeo = track(new THREE.SphereGeometry(0.011, 8, 8));
    const studs = new THREE.InstancedMesh(studGeo, brassMat, 12);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * 0.275, Math.sin(a) * 0.275, 0.025);
      dummy.updateMatrix();
      studs.setMatrixAt(i, dummy.matrix);
    }
    studs.computeBoundingSphere();
    bucklerGroup.add(studs);

    // 4. Rear Grip Bar
    const handleGeo = track(new THREE.CylinderGeometry(0.016, 0.016, 0.22, 10));
    const handle = new THREE.Mesh(handleGeo, leatherMat);
    handle.position.z = -0.04;
    bucklerGroup.add(handle);

    bucklerGroup.position.y = 0.78;
    bucklerGroup.rotation.x = -0.15;
    group.add(bucklerGroup);
    cameraDistance = 1.65;
    targetY = 0.78;
  } else if (itemId === 'brigandine-coat') {
    const armorGroup = new THREE.Group();

    // 1. Iron Stand Pedestal Pole & Collar
    const poleGeo = track(new THREE.CylinderGeometry(0.024, 0.032, 0.65, 12));
    const pole = new THREE.Mesh(poleGeo, darkIronMat);
    pole.position.y = 0.34;
    armorGroup.add(pole);

    // 2. Waxed Slate Wool Torso Coat
    const torsoPts = [
      new THREE.Vector2(0.01, 0.0),
      new THREE.Vector2(0.28, 0.02),
      new THREE.Vector2(0.25, 0.24),
      new THREE.Vector2(0.23, 0.42),
      new THREE.Vector2(0.27, 0.68),
      new THREE.Vector2(0.21, 0.84),
      new THREE.Vector2(0.1, 0.88),
      new THREE.Vector2(0.01, 0.88),
    ];
    const torsoGeo = track(new THREE.LatheGeometry(torsoPts, 20));
    torsoGeo.scale(1.18, 1, 0.78);
    const torso = new THREE.Mesh(torsoGeo, woolMat);
    torso.position.y = 0.48;
    armorGroup.add(torso);

    // 3. Riveted Dark-Iron Plates (InstancedMesh)
    const plateGeo = track(new THREE.BoxGeometry(0.11, 0.08, 0.022));
    const platesPerRow = 8;
    const rows = 4;
    const plates = new THREE.InstancedMesh(plateGeo, darkIronMat, platesPerRow * rows);
    const rivets = new THREE.InstancedMesh(
      track(new THREE.SphereGeometry(0.008, 6, 6)),
      brassMat,
      platesPerRow * rows * 2,
    );
    const dummy = new THREE.Object3D();
    const rivetDummy = new THREE.Object3D();
    let idx = 0;
    let rIdx = 0;
    for (let row = 0; row < rows; row++) {
      const y = 0.8 + row * 0.095;
      const radX = 0.285 + (row === 3 ? 0.015 : 0);
      const radZ = 0.195;
      for (let col = 0; col < platesPerRow; col++) {
        const angle = (col / platesPerRow) * Math.PI * 2;
        const px = Math.cos(angle) * radX;
        const pz = Math.sin(angle) * radZ;
        dummy.position.set(px, y, pz);
        dummy.rotation.set(0, -angle + Math.PI / 2, 0);
        dummy.updateMatrix();
        plates.setMatrixAt(idx++, dummy.matrix);

        [-0.032, 0.032].forEach((offset) => {
          rivetDummy.position.set(
            px + Math.cos(angle + Math.PI / 2) * offset + Math.cos(angle) * 0.014,
            y + 0.01,
            pz + Math.sin(angle + Math.PI / 2) * offset + Math.sin(angle) * 0.014,
          );
          rivetDummy.updateMatrix();
          rivets.setMatrixAt(rIdx++, rivetDummy.matrix);
        });
      }
    }
    plates.computeBoundingSphere();
    rivets.computeBoundingSphere();
    armorGroup.add(plates);
    armorGroup.add(rivets);

    // 4. Shoulder Pauldron Straps & Buckled Waist Belt
    const beltGeo = track(new THREE.CylinderGeometry(0.27, 0.27, 0.065, 24));
    beltGeo.scale(1.16, 1, 0.78);
    const belt = new THREE.Mesh(beltGeo, leatherMat);
    belt.position.y = 0.73;
    armorGroup.add(belt);

    const buckleGeo = track(new THREE.BoxGeometry(0.08, 0.075, 0.026));
    const buckle = new THREE.Mesh(buckleGeo, brassMat);
    buckle.position.set(0, 0.73, 0.215);
    armorGroup.add(buckle);

    [-0.22, 0.22].forEach((sx) => {
      const shoulderGeo = track(new THREE.SphereGeometry(0.11, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.6));
      const shoulder = new THREE.Mesh(shoulderGeo, darkIronMat);
      shoulder.position.set(sx, 1.24, 0);
      shoulder.rotation.z = sx > 0 ? -0.45 : 0.45;
      armorGroup.add(shoulder);
    });

    group.add(armorGroup);
    cameraDistance = 2.15;
    targetY = 0.92;
  } else {
    // 'ashen-patina' — showcase equipped weapon with Ashen Steel Finish + companion patina ingot
    const weaponVariant =
      equippedWeaponId === 'nordic-arming'
        ? 'arming'
        : equippedWeaponId === 'iron-oath-blade'
          ? 'oath'
          : 'bastard';
    const showcaseSword = buildSword(weaponVariant);
    showcaseSword.position.x = -0.1;
    group.add(showcaseSword);

    // Companion heat-blued crucible steel finish swatch block
    const swatchGroup = new THREE.Group();
    const ingotGeo = track(new THREE.BoxGeometry(0.16, 0.42, 0.045));
    const ingot = new THREE.Mesh(ingotGeo, bladeMat);
    swatchGroup.add(ingot);
    const bevelFrameGeo = track(new THREE.BoxGeometry(0.18, 0.44, 0.025));
    const bevelFrame = new THREE.Mesh(bevelFrameGeo, brassMat);
    swatchGroup.add(bevelFrame);
    swatchGroup.position.set(0.32, 0.55, 0.08);
    swatchGroup.rotation.y = -0.35;
    group.add(swatchGroup);

    cameraDistance = 2.45;
    targetY = 1.05;
  }

  enableShadows(group, !isSoftwareGl, true);

  return {
    group,
    cameraDistance,
    targetY,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
