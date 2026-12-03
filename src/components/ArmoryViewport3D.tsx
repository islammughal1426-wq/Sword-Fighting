import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import type { ArmoryItem } from '../data/armoryData';
import { buildArmoryModel, type BuiltArmoryModel } from '../three/armoryModels';
import { createProceduralTextureSet, type ProceduralTextureSet } from '../three/proceduralTextures';

interface ArmoryViewport3DProps {
  item: ArmoryItem;
  ashenFinishActive: boolean;
  equippedWeaponId?: string;
  angleDeg: number;
  zoomed: boolean;
  onAngleSync?: (deg: number) => void;
}

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function ArmoryViewport3D({
  item,
  ashenFinishActive,
  equippedWeaponId,
  angleDeg,
  zoomed,
  onAngleSync,
}: ArmoryViewport3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const stateRef = useRef({
    targetAzimuth: (angleDeg * Math.PI) / 180,
    targetZoomed: zoomed,
    baseDistance: 2.6,
    targetY: 1.05,
    animatingPreset: false,
    onAngleSync,
  });

  stateRef.current.onAngleSync = onAngleSync;

  const sceneRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    textures: ProceduralTextureSet;
    isSoftwareGl: boolean;
    currentModel: BuiltArmoryModel | null;
    requestRender: () => void;
    renderer: THREE.WebGLRenderer;
  } | null>(null);

  // Sync external button angle changes
  useEffect(() => {
    const desiredAzimuth = (angleDeg * Math.PI) / 180;
    if (Math.abs(stateRef.current.targetAzimuth - desiredAzimuth) > 0.001) {
      stateRef.current.targetAzimuth = desiredAzimuth;
      stateRef.current.animatingPreset = true;
      sceneRef.current?.requestRender();
    }
  }, [angleDeg]);

  // Sync external zoom toggle
  useEffect(() => {
    if (stateRef.current.targetZoomed !== zoomed) {
      stateRef.current.targetZoomed = zoomed;
      stateRef.current.animatingPreset = true;
      sceneRef.current?.requestRender();
    }
  }, [zoomed]);

  // Initialize Three.js WebGL stage once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    const isSoftwareGl = detectSoftwareGl();

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0B0E13');
    scene.fog = new THREE.FogExp2('#0B0E13', 0.085);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
    camera.position.set(0, 1.25, 2.6);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // 3-Point Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0x9bcdef, 0x191c21, 0.65);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff0dd, 2.4);
    keyLight.position.set(3.2, 4.6, 3.5);
    keyLight.castShadow = !isSoftwareGl;
    if (!isSoftwareGl) {
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 14;
      keyLight.shadow.camera.left = -2;
      keyLight.shadow.camera.right = 2;
      keyLight.shadow.camera.top = 2.5;
      keyLight.shadow.camera.bottom = -1.5;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x9bcdef, 1.45);
    rimLight.position.set(-3.0, 2.4, -3.2);
    scene.add(rimLight);

    const emberFill = new THREE.PointLight(0xd7a165, 1.2, 8, 2);
    emberFill.position.set(2.0, 0.7, -1.6);
    scene.add(emberFill);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softbox = new THREE.RectAreaLight(0xdceeff, 3.0, 2.4, 1.4);
      softbox.position.set(-2.4, 2.2, 2.2);
      softbox.lookAt(0, 1.0, 0);
      scene.add(softbox);
    }

    const textures = createProceduralTextureSet(renderer.capabilities.getMaxAnisotropy());

    // Grounded Turntable Pedestal
    const pedestalGeo = new THREE.CylinderGeometry(0.95, 1.05, 0.08, 48);
    const pedestalMat = new THREE.MeshStandardMaterial({
      map: textures.pedestalSlate,
      color: 0x222830,
      metalness: 0.45,
      roughness: 0.52,
    });
    const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
    pedestal.position.y = -0.04;
    pedestal.receiveShadow = true;
    scene.add(pedestal);

    const trimRingGeo = new THREE.TorusGeometry(0.95, 0.012, 12, 48);
    trimRingGeo.rotateX(Math.PI / 2);
    const trimRingMat = new THREE.MeshStandardMaterial({
      color: 0x4a7c9b,
      metalness: 0.85,
      roughness: 0.25,
    });
    const trimRing = new THREE.Mesh(trimRingGeo, trimRingMat);
    trimRing.position.y = 0.002;
    scene.add(trimRing);

    const contactGeo = new THREE.PlaneGeometry(1.75, 1.75);
    contactGeo.rotateX(-Math.PI / 2);
    const contactMat = new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.65,
    });
    const contactPlane = new THREE.Mesh(contactGeo, contactMat);
    contactPlane.position.y = 0.02;
    scene.add(contactPlane);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minDistance = 1.1;
    controls.maxDistance = 4.2;
    controls.minPolarAngle = 0.35;
    controls.maxPolarAngle = Math.PI * 0.56;
    controls.target.set(0, 1.05, 0);

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
    const clock = new THREE.Clock();

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const status = sync && gl.getSyncParameter ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync && gl.deleteSync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const delta = Math.min(clock.getDelta(), 0.05);

        let keepAnimating = false;
        if (stateRef.current.animatingPreset) {
          const desiredRadius =
            stateRef.current.baseDistance * (stateRef.current.targetZoomed ? 0.64 : 1.0);
          const offset = camera.position.clone().sub(controls.target);
          const currentRadius = offset.length();
          const currentAz = Math.atan2(offset.x, offset.z);
          let diffAz = stateRef.current.targetAzimuth - currentAz;
          while (diffAz > Math.PI) diffAz -= Math.PI * 2;
          while (diffAz < -Math.PI) diffAz += Math.PI * 2;

          const newAz = currentAz + diffAz * (1 - Math.exp(-10 * delta));
          const newRadius = THREE.MathUtils.damp(currentRadius, desiredRadius, 10, delta);
          const polar = Math.acos(THREE.MathUtils.clamp(offset.y / Math.max(0.01, currentRadius), -1, 1));
          const targetPolar = stateRef.current.targetZoomed ? 1.38 : 1.42;
          const newPolar = THREE.MathUtils.damp(polar, targetPolar, 8, delta);

          controls.target.y = THREE.MathUtils.damp(
            controls.target.y,
            stateRef.current.targetY,
            10,
            delta,
          );

          camera.position.set(
            controls.target.x + newRadius * Math.sin(newPolar) * Math.sin(newAz),
            controls.target.y + newRadius * Math.cos(newPolar),
            controls.target.z + newRadius * Math.sin(newPolar) * Math.cos(newAz),
          );

          if (Math.abs(diffAz) > 0.005 || Math.abs(newRadius - desiredRadius) > 0.01) {
            keepAnimating = true;
          } else {
            stateRef.current.animatingPreset = false;
          }
        }

        const dampingChanged = controls.update();
        if (dampingChanged || keepAnimating) {
          renderDirty = true;
        }

        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty && !disposed) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    const handleControlStart = () => {
      stateRef.current.animatingPreset = false;
    };

    const handleControlChange = () => {
      if (!stateRef.current.animatingPreset && stateRef.current.onAngleSync) {
        const dx = camera.position.x - controls.target.x;
        const dz = camera.position.z - controls.target.z;
        const deg = Math.round(((Math.atan2(dx, dz) * 180) / Math.PI + 360) % 360);
        stateRef.current.onAngleSync(deg);
      }
      requestRender();
    };

    controls.addEventListener('start', handleControlStart);
    controls.addEventListener('change', handleControlChange);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    const handleContextRestored = () => {
      setWebglFailed(false);
      requestRender();
    };

    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(1, Math.floor(entry.contentRect.width));
      const h = Math.max(1, Math.floor(entry.contentRect.height));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    resizeObserver.observe(container);

    sceneRef.current = {
      scene,
      camera,
      controls,
      textures,
      isSoftwareGl,
      currentModel: null,
      requestRender,
      renderer,
    };

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', handleControlStart);
      controls.removeEventListener('change', handleControlChange);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      sceneRef.current?.currentModel?.dispose();
      pedestalGeo.dispose();
      pedestalMat.dispose();
      trimRingGeo.dispose();
      trimRingMat.dispose();
      contactGeo.dispose();
      contactMat.dispose();
      textures.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      sceneRef.current = null;
    };
  }, []);

  // Swap 3D model cleanly whenever selected item or finish changes
  useEffect(() => {
    const ctx = sceneRef.current;
    if (!ctx) return;

    if (ctx.currentModel) {
      ctx.scene.remove(ctx.currentModel.group);
      ctx.currentModel.dispose();
      ctx.currentModel = null;
    }

    const built = buildArmoryModel(
      item.id,
      ctx.textures,
      ashenFinishActive,
      ctx.isSoftwareGl,
      equippedWeaponId,
    );
    ctx.scene.add(built.group);
    ctx.currentModel = built;

    stateRef.current.baseDistance = built.cameraDistance;
    stateRef.current.targetY = built.targetY;
    stateRef.current.animatingPreset = true;

    if (!ctx.isSoftwareGl) {
      ctx.renderer.compile(ctx.scene, ctx.camera);
    }
    ctx.requestRender();
  }, [item.id, ashenFinishActive, equippedWeaponId]);

  if (webglFailed) {
    return (
      <div className="w-full h-72 flex items-center justify-center overflow-hidden bg-dark-surface-container-lowest">
        <img
          src={item.image}
          alt={`3D preview of ${item.name}`}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-surface-enter ease-surface-enter"
          style={{
            transform: `scale(${(zoomed ? 1.18 : 1) * (Math.abs(angleDeg) % 360 >= 180 ? -1 : 1)}, ${zoomed ? 1.18 : 1})`,
          }}
        />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      aria-label={`Interactive 3D preview of ${item.name}`}
      className="w-full h-72 bg-dark-surface-container-lowest cursor-grab active:cursor-grabbing select-none"
    />
  );
}
