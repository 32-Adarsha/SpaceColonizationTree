<script lang="ts">
  import { onMount } from "svelte";
  import { Renderer } from "$lib/webgl/Renderer";
  import { Shader } from "$lib/webgl/Shader";
  import { VertexArray } from "$lib/webgl/VertexArray";
  import { VertexBuffer } from "$lib/webgl/VertexBuffer";
  import { IndexBuffer } from "$lib/webgl/IndexBuffer";
  import { VertexLayout } from "$lib/webgl/VertexLayout";
  import { PrimitiveType } from "$lib/webgl/PrimitiveType";
  import { Camera } from "$lib/Camera/Camera";
  import { Mat4 } from "$lib/math/Mat4";
  import { SphereCanopy } from "$lib/Tree/SpaceColonization/ISpaceColonization";
  import { generateRoots } from "$lib/Tree/SpaceColonization/GenerateRoot";
  import { SpaceColonization } from "$lib/Tree/SpaceColonization/SpaceColonization";
  import { buildTreeSkeletonGeometry } from "$lib/Tree/SpaceColonization/TreeSkeletonMesh";

  let canvas: HTMLCanvasElement;

  const skeletonVertexSource = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPosition;

uniform mat4 uModel;
uniform mat4 uView;
uniform mat4 uProjection;

void main() {
  gl_Position = uProjection * uView * uModel * vec4(aPosition, 1.0);
}`;

  const skeletonFragmentSource = `#version 300 es
precision highp float;

out vec4 fragColor;

void main() {
  fragColor = vec4(0.86, 0.91, 0.96, 1.0);
}`;

  onMount(() => {
    const renderer = Renderer.getInstance(canvas);
    renderer.enableDepthTest();

    const camera = new Camera([0, 3, 0], 11.0, 0.18, 0.35);
    const detachControls = camera.attachControls(canvas);

    const canopy = new SphereCanopy([0, 0, 0], 2.5, 10);
    const attractionPoints = canopy.generateAttractionPoints([0, 2.2, 0]);
    const roots = generateRoots(1, 0, 0.5);

    const colonization = new SpaceColonization(attractionPoints, roots);
    colonization.ExtendTrunks(0.2);
    const nodes = colonization.Colonize();

    const geometry = buildTreeSkeletonGeometry(nodes);
    const vao = new VertexArray();
    const vbo = new VertexBuffer();
    vbo.setData(geometry.vertices);
    vao.addBuffer(
      vbo,
      new VertexLayout([
        { location: 0, size: 3 },
        { location: 1, size: 3 },
      ]),
    );
    const ibo = new IndexBuffer();
    ibo.setData(geometry.indices);
    vao.setIndexBuffer(ibo);

    const shader = new Shader(skeletonVertexSource, skeletonFragmentSource);
    const model = Mat4.identity();

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      renderer.setViewport(0, 0, canvas.width, canvas.height);
    };

    resize();
    window.addEventListener("resize", resize);

    let frameId = 0;
    const render = () => {
      renderer.clear(0, 0, 0, 1);

      const aspect = canvas.width / Math.max(1, canvas.height);
      shader.use();
      shader.setMat4("uModel", model);
      shader.setMat4("uView", camera.getViewMatrix());
      shader.setMat4("uProjection", camera.getProjectionMatrix(aspect));

      renderer.drawElements(vao, PrimitiveType.Lines);

      frameId = requestAnimationFrame(render);
    };

    frameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resize);
      detachControls();
    };
  });
</script>

<canvas bind:this={canvas}></canvas>

<style>
  :global(body) {
    margin: 0;
    overflow: hidden;
    background: #000;
  }

  canvas {
    display: block;
    width: 100vw;
    height: 100vh;
  }
</style>
