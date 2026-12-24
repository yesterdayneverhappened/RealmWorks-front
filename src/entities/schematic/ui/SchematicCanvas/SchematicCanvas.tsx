"use client";

import { useEffect, useRef } from "react";
import {
  AmbientLight,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  DirectionalLight,
  DoubleSide,
  GridHelper,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  type Material,
  Mesh,
  MeshLambertMaterial,
  NearestFilter,
  type Object3D,
  PerspectiveCamera,
  Raycaster,
  Scene,
  SRGBColorSpace,
  Vector2,
  WebGLRenderer,
} from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { TextureLibrary } from "@/entities/schematic/lib/textures/texture-library";
import type { SchematicModel } from "@/entities/schematic/types/schematic";
import { buildInstances, type InstanceBatch } from "../../lib/render/build-instances";
import { buildTexturedMesh, type MeshBatch } from "../../lib/render/build-textured-mesh";
import styles from "./SchematicCanvas.module.scss";

interface SchematicCanvasProps {
  model: SchematicModel;
  minY: number;
  maxY: number;
  hidden: ReadonlySet<number>;
  overrides: ReadonlyMap<number, string>;
  highlight: ReadonlySet<number> | null;
  textures?: TextureLibrary | null;
  autoRotate?: boolean;
  enableZoom?: boolean;
  resetKey?: number;
  /** Re-frames the camera when it changes; defaults to the model, so edits that keep the key keep the view. */
  frameKey?: unknown;
  onPick?: (paletteIndex: number | null) => void;
  /** Touch taps on the left or right third of the canvas; the middle third still picks blocks. */
  onEdgeTap?: (direction: -1 | 1) => void;
  className?: string;
}

interface TexturedMaterials {
  library: TextureLibrary;
  texture: CanvasTexture;
  solid: Material;
  translucent: Material;
}

interface Stage {
  renderer: WebGLRenderer;
  scene: Scene;
  camera: PerspectiveCamera;
  controls: OrbitControls;
  blocks: Group;
  geometry: BoxGeometry;
  opaqueMaterial: Material;
  transparentMaterial: Material;
  textured: TexturedMaterials | null;
  grid: GridHelper | null;
  /** Palette index per instance (instanced meshes) or per triangle (textured meshes). */
  owners: Map<Object3D, Int32Array>;
}

const CLICK_TOLERANCE = 5;
const TAP_DURATION = 400;

function disposeTextured(stage: Stage) {
  if (!stage.textured) {
    return;
  }

  stage.textured.texture.dispose();
  stage.textured.solid.dispose();
  stage.textured.translucent.dispose();
  stage.textured = null;
}

function texturedMaterials(stage: Stage, library: TextureLibrary): TexturedMaterials {
  if (stage.textured?.library === library) {
    return stage.textured;
  }

  disposeTextured(stage);

  const texture = new CanvasTexture(library.canvas);
  texture.magFilter = NearestFilter;
  texture.minFilter = NearestFilter;
  texture.generateMipmaps = false;
  texture.colorSpace = SRGBColorSpace;

  stage.textured = {
    library,
    texture,
    solid: new MeshLambertMaterial({
      map: texture,
      vertexColors: true,
      alphaTest: 0.5,
      side: DoubleSide,
    }),
    translucent: new MeshLambertMaterial({
      map: texture,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      alphaTest: 0.02,
      side: DoubleSide,
    }),
  };

  return stage.textured;
}

function toTexturedMesh(
  batch: MeshBatch,
  stage: Stage,
  material: Material,
): Mesh | null {
  if (batch.indices.length === 0) {
    return null;
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(batch.positions, 3));
  geometry.setAttribute("normal", new BufferAttribute(batch.normals, 3));
  geometry.setAttribute("uv", new BufferAttribute(batch.uvs, 2));
  geometry.setAttribute("color", new BufferAttribute(batch.colors, 3));
  geometry.setIndex(new BufferAttribute(batch.indices, 1));
  geometry.computeBoundingSphere();

  const mesh = new Mesh(geometry, material);
  stage.owners.set(mesh, batch.owners);
  return mesh;
}

function toMesh(
  batch: InstanceBatch,
  stage: Stage,
  material: Material,
): InstancedMesh | null {
  if (batch.count === 0) {
    return null;
  }

  const mesh = new InstancedMesh(stage.geometry, material, batch.count);
  mesh.instanceMatrix = new InstancedBufferAttribute(batch.matrices, 16);
  mesh.instanceColor = new InstancedBufferAttribute(batch.colors, 3);
  mesh.frustumCulled = false;
  mesh.computeBoundingSphere();
  stage.owners.set(mesh, batch.owners);

  return mesh;
}

function clearBlocks(stage: Stage) {
  for (const child of [...stage.blocks.children]) {
    stage.blocks.remove(child);

    if (child instanceof InstancedMesh) {
      child.dispose();
    } else if (child instanceof Mesh) {
      child.geometry.dispose();
    }
  }

  stage.owners.clear();
}

const SchematicCanvas = ({
  model,
  minY,
  maxY,
  hidden,
  overrides,
  highlight,
  textures = null,
  autoRotate = false,
  enableZoom = true,
  resetKey = 0,
  frameKey,
  onPick,
  onEdgeTap,
  className,
}: SchematicCanvasProps) => {
  const frameTarget = frameKey === undefined ? model : frameKey;
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<Stage | null>(null);
  const onPickRef = useRef(onPick);
  const onEdgeTapRef = useRef(onEdgeTap);

  useEffect(() => {
    onPickRef.current = onPick;
  }, [onPick]);

  useEffect(() => {
    onEdgeTapRef.current = onEdgeTap;
  }, [onEdgeTap]);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    const renderer = new WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const scene = new Scene();
    const camera = new PerspectiveCamera(45, 1, 0.1, 5000);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.autoRotateSpeed = 1.2;

    scene.add(new AmbientLight(0xffffff, 1.15));

    const sun = new DirectionalLight(0xffffff, 1.9);
    sun.position.set(0.6, 1, 0.8);
    scene.add(sun);

    const fill = new DirectionalLight(0xdfe4ff, 0.55);
    fill.position.set(-0.8, 0.4, -0.6);
    scene.add(fill);

    const blocks = new Group();
    scene.add(blocks);

    const stage: Stage = {
      renderer,
      scene,
      camera,
      controls,
      blocks,
      geometry: new BoxGeometry(1, 1, 1),
      opaqueMaterial: new MeshLambertMaterial(),
      transparentMaterial: new MeshLambertMaterial({
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      }),
      textured: null,
      grid: null,
      owners: new Map(),
    };
    stageRef.current = stage;

    const resize = () => {
      const width = container.clientWidth;
      const height = container.clientHeight;

      if (width === 0 || height === 0) {
        return;
      }

      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    resize();

    const observer = new ResizeObserver(resize);
    observer.observe(container);

    renderer.setAnimationLoop(() => {
      controls.update();
      renderer.render(scene, camera);
    });

    const raycaster = new Raycaster();
    const pointer = new Vector2();
    const downs = new Map<number, { x: number; y: number; time: number }>();
    let multiTouch = false;

    const handlePointerDown = (event: PointerEvent) => {
      downs.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
        time: event.timeStamp,
      });

      if (downs.size > 1) {
        multiTouch = true;
      }
    };

    const handlePointerCancel = (event: PointerEvent) => {
      downs.delete(event.pointerId);

      if (downs.size === 0) {
        multiTouch = false;
      }
    };

    const handlePointerUp = (event: PointerEvent) => {
      const down = downs.get(event.pointerId);
      const wasMultiTouch = multiTouch;
      handlePointerCancel(event);

      if (
        !down ||
        wasMultiTouch ||
        event.button !== 0 ||
        Math.hypot(event.clientX - down.x, event.clientY - down.y) > CLICK_TOLERANCE
      ) {
        return;
      }

      const rect = renderer.domElement.getBoundingClientRect();
      const edgeTap = onEdgeTapRef.current;

      if (
        edgeTap &&
        event.pointerType === "touch" &&
        event.timeStamp - down.time < TAP_DURATION
      ) {
        const x = (event.clientX - rect.left) / rect.width;

        if (x < 1 / 3 || x > 2 / 3) {
          edgeTap(x < 1 / 3 ? -1 : 1);
          return;
        }
      }

      const pick = onPickRef.current;

      if (!pick) {
        return;
      }

      pointer.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1,
      );
      raycaster.setFromCamera(pointer, camera);

      const [hit] = raycaster.intersectObjects(blocks.children, false);
      const owners = hit ? stage.owners.get(hit.object) : undefined;
      const ownerIndex =
        hit?.object instanceof InstancedMesh ? hit.instanceId : hit?.faceIndex;

      pick(
        owners && ownerIndex !== undefined && ownerIndex !== null
          ? owners[ownerIndex]
          : null,
      );
    };

    renderer.domElement.addEventListener("pointerdown", handlePointerDown);
    renderer.domElement.addEventListener("pointerup", handlePointerUp);
    renderer.domElement.addEventListener("pointercancel", handlePointerCancel);

    return () => {
      renderer.domElement.removeEventListener("pointerdown", handlePointerDown);
      renderer.domElement.removeEventListener("pointerup", handlePointerUp);
      renderer.domElement.removeEventListener("pointercancel", handlePointerCancel);
      observer.disconnect();
      renderer.setAnimationLoop(null);
      clearBlocks(stage);
      disposeTextured(stage);
      stage.grid?.dispose();
      stage.geometry.dispose();
      stage.opaqueMaterial.dispose();
      stage.transparentMaterial.dispose();
      controls.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      stageRef.current = null;
    };
  }, []);

  useEffect(() => {
    const stage = stageRef.current;

    if (!stage) {
      return;
    }

    const view = { minY, maxY, hidden, overrides, highlight };

    clearBlocks(stage);

    let meshes: (Mesh | InstancedMesh | null)[];

    if (textures) {
      const materials = texturedMaterials(stage, textures);
      const { solid, translucent } = buildTexturedMesh(model, view, textures);
      meshes = [
        toTexturedMesh(solid, stage, materials.solid),
        toTexturedMesh(translucent, stage, materials.translucent),
      ];
    } else {
      disposeTextured(stage);
      const { opaque, transparent } = buildInstances(model, view);
      meshes = [
        toMesh(opaque, stage, stage.opaqueMaterial),
        toMesh(transparent, stage, stage.transparentMaterial),
      ];
    }

    for (const mesh of meshes) {
      if (mesh) {
        stage.blocks.add(mesh);
      }
    }
  }, [model, minY, maxY, hidden, overrides, highlight, textures]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: the camera follows frameTarget and resetKey, not every model edit
  useEffect(() => {
    const stage = stageRef.current;

    if (!stage) {
      return;
    }

    const { camera, controls } = stage;
    const size = Math.max(model.width, model.height, model.length);
    const portraitFit = camera.aspect < 1 ? Math.min(1 / camera.aspect, 1.8) : 1;
    const distance = (size * 1.2 + 3) * portraitFit;

    camera.position.set(distance * 0.72, distance * 0.62, distance * 0.82);
    camera.near = Math.max(0.05, size / 500);
    camera.far = size * 20 + 200;
    camera.updateProjectionMatrix();
    controls.target.set(0, 0, 0);
    controls.minDistance = 1.5;
    controls.maxDistance = distance * 4;
    controls.update();
  }, [frameTarget, resetKey]);

  useEffect(() => {
    const stage = stageRef.current;

    if (!stage) {
      return;
    }

    const { scene } = stage;

    if (stage.grid) {
      scene.remove(stage.grid);
      stage.grid.dispose();
    }

    const footprint = Math.max(model.width, model.length) + 6;
    const grid = new GridHelper(footprint, footprint, 0x8b7fb0, 0xcfc8e3);
    grid.position.y = -model.height / 2 - 0.01;
    (grid.material as Material).transparent = true;
    (grid.material as Material).opacity = 0.35;
    scene.add(grid);
    stage.grid = grid;
  }, [model]);

  useEffect(() => {
    const controls = stageRef.current?.controls;

    if (controls) {
      controls.autoRotate = autoRotate;
      controls.enableZoom = enableZoom;
    }
  }, [autoRotate, enableZoom]);

  return (
    <div
      ref={containerRef}
      className={`${styles.canvas} ${className ?? ""}`}
    />
  );
};

export default SchematicCanvas;
