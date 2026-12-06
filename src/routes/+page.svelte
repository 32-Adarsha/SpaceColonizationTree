<script lang="ts">
  import { onMount } from "svelte";
  import { base } from "$app/paths";

  import { Renderer } from "$lib/webgl/Renderer";
  import { Shader } from "$lib/webgl/Shader";
  import { PrimitiveType } from "$lib/webgl/PrimitiveType";
  import { Texture, TextureWrapping } from "$lib/webgl/Texture";
  import { Mesh } from "$lib/Scene/Mesh";
  import { Camera } from "$lib/Camera/Camera";
  import { buildTree, type CanopyTypeName } from "$lib/Tree/SpaceColonization/TreeBuilder";
  import { TypeCanopy } from "$lib/Tree/SpaceColonization/SpaceColonization";
  import type { CanopySpace } from "$lib/Tree/SpaceColonization/ISpaceColonization";
  import skeletonVertexSource from "$lib/ShadersSystem/Core/TreeSkeleton.vert.glsl";
  import skeletonFragmentSource from "$lib/ShadersSystem/Core/TreeSkeleton.frag.glsl";
  import meshVertexSource from "$lib/ShadersSystem/Core/TreeMesh.vert.glsl";
  import meshFragmentSource from "$lib/ShadersSystem/Core/TreeMesh.frag.glsl";
  import leafVertexSource from "$lib/ShadersSystem/Core/TreeLeaf.vert.glsl";
  import leafFragmentSource from "$lib/ShadersSystem/Core/TreeLeaf.frag.glsl";
  import { RayTracer } from "$lib/RayTracing/RayTracer";

  type ViewMode = "Mesh" | "Skeleton" | "RayTrace";
  type LeafType = "Default" | "Fall Leaf" | "Bramble" | "Bamboo";

  let canvas: HTMLCanvasElement;
  const camera = new Camera();

  let canopyType = $state<CanopyTypeName>("Sphere");
  let sphereRadius = $state(2.5);
  let ellipsoidRx = $state(2.5);
  let ellipsoidRy = $state(2.0);
  let ellipsoidRz = $state(2.5);
  let coneRadius = $state(2.5);
  let coneHeight = $state(4.5);
  let cylinderRadius = $state(2.2);
  let cylinderHeight = $state(4.0);
  let boxWidth = $state(4.0);
  let boxHeight = $state(4.0);
  let boxDepth = $state(4.0);
  let hemisphereRadius = $state(2.8);

  let density = $state(12);
  let offsetX = $state(0.0);
  let offsetY = $state(2.2);
  let offsetZ = $state(0.0);

  let growthStep = $state(0.15);
  let influenceRadius = $state(1.2);
  let killRadius = $state(0.25);
  let tipRadius = $state(0.006);
  const maxIterations = 500;

  let rootCount = $state(1);
  let rootRadius = $state(1.0);
  let spread = $state(0.5);
  let steeringStrength = $state(0.2);
  let maxTrunkSteps = $state(100);

  let viewMode = $state<ViewMode>("RayTrace");
  let leafType = $state<LeafType>("Default");
  let leafScaleX = $state(1.0);
  let leafScaleZ = $state(1.0);
  let smoothIterations = $state(5);
  let smoothStrength = $state(0.5);
  let taperRate = $state(0.005);
  const ringSegments = 8;
  const leafSize = 0.26;
  let leavesPerTip = $state(5);

  let errorMessage = $state<string | null>(null);

  let skeletonMesh: Mesh | null = null;
  let treeMesh: Mesh | null = null;
  let leafMesh: Mesh | null = null;
  let rayTracer: RayTracer | null = null;
  let leafAlbedoTex: Texture | null = null;
  let rendererReady = $state(false);
  let debounceTimer: ReturnType<typeof setTimeout> | null = null;

  const canopyTypes: CanopyTypeName[] = [
    "Sphere",
    "Ellipsoid",
    "Cone",
    "Cylinder",
    "Box",
    "Hemisphere",
  ];

  function createCanopy(): CanopySpace {
    switch (canopyType) {
      case "Sphere":
        return new TypeCanopy.Sphere([0, 0, 0], sphereRadius);
      case "Ellipsoid":
        return new TypeCanopy.Ellipsoid([0, 0, 0], [ellipsoidRx, ellipsoidRy, ellipsoidRz]);
      case "Cone":
        return new TypeCanopy.Cone([0, 0, 0], coneRadius, coneHeight);
      case "Cylinder":
        return new TypeCanopy.Cylinder([0, 0, 0], cylinderRadius, cylinderHeight);
      case "Box":
        return new TypeCanopy.Box([0, 0, 0], boxWidth, boxHeight, boxDepth);
      case "Hemisphere":
        return new TypeCanopy.Hemisphere([0, 0, 0], hemisphereRadius);
    }
  }

  function generateTree() {
    errorMessage = null;
    try {
      const effectiveRootRadius = rootCount > 1 && rootRadius <= 0 ? 0.5 : rootRadius;
      if (effectiveRootRadius !== rootRadius) {
        rootRadius = effectiveRootRadius;
      }

      const { skeletonGeometry, branchGeometry, leafGeometry } = buildTree(createCanopy(), {
        density,
        offsetX,
        offsetY,
        offsetZ,
        growthStep,
        influenceRadius,
        killRadius,
        tipRadius,
        maxIterations,
        rootCount,
        rootRadius: effectiveRootRadius,
        spread,
        steeringStrength,
        maxTrunkSteps,
        smoothIterations,
        smoothStrength,
        taperRate,
        ringSegments,
        leafSize,
        leafScaleX,
        leafScaleZ,
        leavesPerTip,
      });

      skeletonMesh?.setGeometry(skeletonGeometry);
      treeMesh?.setGeometry(branchGeometry);
      leafMesh?.setGeometry(leafGeometry);
      rayTracer?.uploadTree(
        branchGeometry.vertices,
        branchGeometry.indices,
        leafGeometry.vertices,
        leafGeometry.indices,
        8,
      );
    } catch (err) {
      errorMessage = err instanceof Error ? err.message : String(err);
    }
  }

  onMount(() => {
    const renderer = Renderer.getInstance(canvas);
    renderer.enableDepthTest();

    const skeletonShader = new Shader(skeletonVertexSource, skeletonFragmentSource);
    const meshShader = new Shader(meshVertexSource, meshFragmentSource);
    const leafShader = new Shader(leafVertexSource, leafFragmentSource);
    rayTracer = new RayTracer(renderer);

    const barkAlbedoTex = new Texture(TextureWrapping.Repeat);
    leafAlbedoTex = new Texture(TextureWrapping.ClampToEdge);

    barkAlbedoTex.loadUrl(`${base}/textures/bark/bark_albedo.jpg`);
    rayTracer.setTextures(barkAlbedoTex, leafAlbedoTex);

    skeletonMesh = new Mesh({
      vertices: new Float32Array(0),
      indices: new Uint32Array(0),
      hasUV: false,
    });
    skeletonMesh.setupBuffers();

    treeMesh = new Mesh({
      vertices: new Float32Array(0),
      indices: new Uint32Array(0),
      hasUV: true,
    });
    treeMesh.setupBuffers();

    leafMesh = new Mesh({
      vertices: new Float32Array(0),
      indices: new Uint32Array(0),
      hasUV: true,
    });
    leafMesh.setupBuffers();

    rendererReady = true;
    generateTree();

    let animationFrameId: number;

    const render = () => {
      renderer.clear(0.0, 0.0, 0.0, 1.0);

      const gl = renderer.gl;
      const aspect = canvas.width / Math.max(1, canvas.height);
      const projection = camera.getProjectionMatrix(aspect);
      const view = camera.getViewMatrix();

      if (viewMode === "RayTrace" && rayTracer) {
        rayTracer.render(camera, canvas.width, canvas.height);
      }

      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LESS);

      if (
        viewMode === "Mesh" &&
        treeMesh &&
        treeMesh.geometry.indices.length > 0
      ) {
        meshShader.use();
        meshShader.setMat4("uProjection", projection);
        meshShader.setMat4("uView", view);
        meshShader.setTexture("uBarkAlbedo", barkAlbedoTex, 0);
        treeMesh.draw(renderer, meshShader, PrimitiveType.Triangles);
      }

      if (
        viewMode === "Mesh" &&
        leafMesh &&
        leafMesh.geometry.indices.length > 0 &&
        leafAlbedoTex
      ) {
        gl.disable(gl.CULL_FACE);
        leafShader.use();
        leafShader.setMat4("uProjection", projection);
        leafShader.setMat4("uView", view);
        leafShader.setTexture("uLeafAlbedo", leafAlbedoTex, 0);
        leafMesh.draw(renderer, leafShader, PrimitiveType.Triangles);
      }

      if (
        viewMode === "Skeleton" &&
        skeletonMesh &&
        skeletonMesh.geometry.indices.length > 0
      ) {
        skeletonShader.use();
        skeletonShader.setMat4("uProjection", projection);
        skeletonShader.setMat4("uView", view);
        skeletonMesh.draw(renderer, skeletonShader, PrimitiveType.Lines);
      }

      animationFrameId = requestAnimationFrame(render);
    };

    const handleResize = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      renderer.setViewport(0, 0, canvas.width, canvas.height);
    };

    const detachCamera = camera.attachControls(canvas);
    window.addEventListener("resize", handleResize);

    handleResize();
    animationFrameId = requestAnimationFrame(render);

    return () => {
      detachCamera();
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
      if (debounceTimer) clearTimeout(debounceTimer);
      barkAlbedoTex.dispose();
      leafAlbedoTex?.dispose();
      leafAlbedoTex = null;
      rayTracer?.dispose();
    };
  });

  $effect(() => {
    if (!rendererReady || !leafAlbedoTex) return;

    const fileMap: Record<LeafType, string> = {
      Default: "default_leaf.png",
      "Fall Leaf": "autumn_leaf.png",
      Bramble: "bramble_leaf.png",
      Bamboo: "bamboo_leaf.png",
    };
    leafAlbedoTex.loadUrl(`${base}/textures/leaf/${fileMap[leafType]}`);
  });

  $effect(() => {
    void [
      canopyType,
      sphereRadius,
      ellipsoidRx,
      ellipsoidRy,
      ellipsoidRz,
      coneRadius,
      coneHeight,
      cylinderRadius,
      cylinderHeight,
      boxWidth,
      boxHeight,
      boxDepth,
      hemisphereRadius,
      density,
      offsetX,
      offsetY,
      offsetZ,
      growthStep,
      influenceRadius,
      killRadius,
      tipRadius,
      rootCount,
      rootRadius,
      spread,
      steeringStrength,
      maxTrunkSteps,
      smoothIterations,
      smoothStrength,
      taperRate,
      leafScaleX,
      leafScaleZ,
      leavesPerTip,
    ];

    if (!rendererReady) return;

    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      generateTree();
    }, 20);
  });
</script>

<div class="viewport">
  <canvas bind:this={canvas}></canvas>

  <aside class="controls-panel">
    <header class="panel-header">
      <h1>Tree Controls</h1>
    </header>

    <div class="panel-body">
        {#if errorMessage}
          <div class="error-box">{errorMessage}</div>
        {/if}

        <section class="section">
          <h2>View Mode</h2>
          <div class="mode-grid">
            {#each (["Mesh", "Skeleton", "RayTrace"] as ViewMode[]) as mode}
              <button
                type="button"
                class="canopy-pill"
                class:active={viewMode === mode}
                onclick={() => (viewMode = mode)}
              >
                {mode}
              </button>
            {/each}
          </div>
        </section>

        <section class="section">
          <h2>Leaf</h2>
          <div class="canopy-grid">
            {#each (["Default", "Fall Leaf", "Bramble", "Bamboo"] as LeafType[]) as type}
              <button
                type="button"
                class="canopy-pill"
                class:active={leafType === type}
                onclick={() => (leafType = type)}
              >
                {type}
              </button>
            {/each}
          </div>
          <label class="input-row">
            <span>Scale X</span>
            <input type="number" min="0.1" max="5" step="0.05" bind:value={leafScaleX} />
          </label>
          <label class="input-row">
            <span>Scale Z</span>
            <input type="number" min="0.1" max="5" step="0.05" bind:value={leafScaleZ} />
          </label>
          <label class="input-row">
            <span>Leaves Per Tip</span>
            <input type="number" min="0" max="20" step="1" bind:value={leavesPerTip} />
          </label>
        </section>

        <section class="section">
          <h2>Canopy</h2>
          <div class="canopy-grid">
            {#each canopyTypes as type}
              <button
                type="button"
                class="canopy-pill"
                class:active={canopyType === type}
                onclick={() => (canopyType = type)}
              >
                {type}
              </button>
            {/each}
          </div>

          {#if canopyType === "Sphere"}
            <label class="input-row">
              <span>Radius</span>
              <input type="number" min="0.5" max="6" step="0.1" bind:value={sphereRadius} />
            </label>
          {:else if canopyType === "Ellipsoid"}
            <label class="input-row">
              <span>Radius X</span>
              <input type="number" min="0.5" max="6" step="0.1" bind:value={ellipsoidRx} />
            </label>
            <label class="input-row">
              <span>Radius Y</span>
              <input type="number" min="0.5" max="6" step="0.1" bind:value={ellipsoidRy} />
            </label>
            <label class="input-row">
              <span>Radius Z</span>
              <input type="number" min="0.5" max="6" step="0.1" bind:value={ellipsoidRz} />
            </label>
          {:else if canopyType === "Cone"}
            <label class="input-row">
              <span>Radius</span>
              <input type="number" min="0.5" max="6" step="0.1" bind:value={coneRadius} />
            </label>
            <label class="input-row">
              <span>Height</span>
              <input type="number" min="1" max="10" step="0.1" bind:value={coneHeight} />
            </label>
          {:else if canopyType === "Cylinder"}
            <label class="input-row">
              <span>Radius</span>
              <input type="number" min="0.5" max="6" step="0.1" bind:value={cylinderRadius} />
            </label>
            <label class="input-row">
              <span>Height</span>
              <input type="number" min="1" max="10" step="0.1" bind:value={cylinderHeight} />
            </label>
          {:else if canopyType === "Box"}
            <label class="input-row">
              <span>Width</span>
              <input type="number" min="0.5" max="8" step="0.1" bind:value={boxWidth} />
            </label>
            <label class="input-row">
              <span>Height</span>
              <input type="number" min="0.5" max="8" step="0.1" bind:value={boxHeight} />
            </label>
            <label class="input-row">
              <span>Depth</span>
              <input type="number" min="0.5" max="8" step="0.1" bind:value={boxDepth} />
            </label>
          {:else if canopyType === "Hemisphere"}
            <label class="input-row">
              <span>Radius</span>
              <input type="number" min="0.5" max="6" step="0.1" bind:value={hemisphereRadius} />
            </label>
          {/if}

          <label class="input-row">
            <span>Density</span>
            <input type="number" min="1" max="60" step="1" bind:value={density} />
          </label>
          <label class="input-row">
            <span>Offset Y</span>
            <input type="number" min="0" max="8" step="0.1" bind:value={offsetY} />
          </label>
          <label class="input-row">
            <span>Offset X</span>
            <input type="number" min="-4" max="4" step="0.1" bind:value={offsetX} />
          </label>
          <label class="input-row">
            <span>Offset Z</span>
            <input type="number" min="-4" max="4" step="0.1" bind:value={offsetZ} />
          </label>
        </section>

        <section class="section">
          <h2>Growth</h2>
          <label class="input-row">
            <span>Growth Step</span>
            <input type="number" min="0.04" max="0.5" step="0.01" bind:value={growthStep} />
          </label>
          <label class="input-row">
            <span>Influence Radius</span>
            <input type="number" min="0.2" max="4.0" step="0.05" bind:value={influenceRadius} />
          </label>
          <label class="input-row">
            <span>Kill Radius</span>
            <input type="number" min="0.05" max="1.5" step="0.05" bind:value={killRadius} />
          </label>
          <label class="input-row">
            <span>Tip Radius</span>
            <input type="number" min="0.001" max="0.04" step="0.001" bind:value={tipRadius} />
          </label>
        </section>

        <section class="section">
          <h2>Roots &amp; Trunk</h2>
          <label class="input-row">
            <span>Root Count</span>
            <input type="number" min="1" max="20" step="1" bind:value={rootCount} />
          </label>
          <label class="input-row">
            <span>Root Radius</span>
            <input
              type="number"
              min={rootCount > 1 ? 0.1 : 0}
              max="3"
              step="0.1"
              bind:value={rootRadius}
            />
          </label>
          <label class="input-row">
            <span>Spread</span>
            <input type="number" min="0" max="2" step="0.05" bind:value={spread} />
          </label>
          <label class="input-row">
            <span>Steering Strength</span>
            <input type="number" min="0" max="1" step="0.05" bind:value={steeringStrength} />
          </label>
          <label class="input-row">
            <span>Max Trunk Steps</span>
            <input type="number" min="10" max="300" step="5" bind:value={maxTrunkSteps} />
          </label>
        </section>

        <section class="section">
          <h2>Smoothing &amp; Tapering</h2>
          <label class="input-row">
            <span>Iterations</span>
            <input type="number" min="0" max="20" step="1" bind:value={smoothIterations} />
          </label>
          <label class="input-row">
            <span>Strength</span>
            <input type="number" min="0" max="1" step="0.05" bind:value={smoothStrength} />
          </label>
          <label class="input-row">
            <span>Taper Rate</span>
            <input type="number" min="0" max="0.03" step="0.001" bind:value={taperRate} />
          </label>
        </section>
      </div>
  </aside>
</div>

<style>
  :global(body) {
    margin: 0;
    padding: 0;
    overflow: hidden;
    background: #000000;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    color: #e0e0e0;
  }

  .viewport {
    position: relative;
    width: 100vw;
    height: 100vh;
  }

  canvas {
    display: block;
    width: 100%;
    height: 100%;
    cursor: grab;
  }

  canvas:active {
    cursor: grabbing;
  }

  .controls-panel {
    position: absolute;
    top: 10px;
    right: 10px;
    width: 260px;
    max-height: calc(100vh - 20px);
    display: flex;
    flex-direction: column;
    color-scheme: dark;
    background: #222;
    color: #eee;
    overflow: hidden;
    font-size: 12px;
  }

  .panel-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 10px;
  }

  .panel-header h1 {
    margin: 0;
    font-size: 13px;
    font-weight: 600;
  }

  .panel-body {
    padding: 10px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .error-box {
    padding: 6px 8px;
    font-size: 11px;
  }

  .section {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding-top: 8px;
  }

  .section h2 {
    margin: 0;
    font-size: 11px;
    font-weight: 600;
  }

  .canopy-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 4px;
  }

  .mode-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 4px;
  }

  .canopy-pill {
    padding: 4px 6px;
    font-size: 11px;
    cursor: pointer;
  }

  .canopy-pill.active {
    font-weight: 700;
  }

  .input-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .input-row input[type="number"] {
    width: 76px;
    padding: 3px 6px;
    font-size: 12px;
  }
</style>
