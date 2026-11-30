<script lang="ts">
  import { onMount } from "svelte";
  import { base } from "$app/paths";
  import { Renderer } from "$lib/webgl/Renderer";
  import { Shader } from "$lib/webgl/Shader";
  import { Texture, TextureWrapping } from "$lib/webgl/Texture";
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
  import { TreeSkeletonProcessor } from "$lib/Tree/SpaceColonization/TreeSkeletonProcessor";
  import { TreeMeshGenerator } from "$lib/Tree/SpaceColonization/TreeMesh";
  import { buildTreeLeafGeometry } from "$lib/Tree/SpaceColonization/TreeLeafMesh";

  let canvas: HTMLCanvasElement;

  const meshVertexSource = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec2 aTexCoord;

uniform mat4 uModel;
uniform mat4 uView;
uniform mat4 uProjection;

out vec3 vNormal;
out vec2 vUv;

void main() {
  vNormal = mat3(uModel) * aNormal;
  vUv = aTexCoord;
  gl_Position = uProjection * uView * uModel * vec4(aPosition, 1.0);
}`;

  const meshFragmentSource = `#version 300 es
precision highp float;

in vec3 vNormal;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uBarkAlbedo;

void main() {
  vec3 n = normalize(vNormal);
  vec3 lightDir = normalize(vec3(0.5, 1.0, 0.4));
  float diff = max(dot(n, lightDir), 0.0);
  vec3 bark = texture(uBarkAlbedo, vUv).rgb;
  vec3 color = bark * (0.25 + 0.75 * diff);
  fragColor = vec4(color, 1.0);
}`;

  const leafVertexSource = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec2 aTexCoord;

uniform mat4 uModel;
uniform mat4 uView;
uniform mat4 uProjection;

out vec3 vNormal;
out vec2 vUv;

void main() {
  vNormal = mat3(uModel) * aNormal;
  vUv = aTexCoord;
  gl_Position = uProjection * uView * uModel * vec4(aPosition, 1.0);
}`;

  const leafFragmentSource = `#version 300 es
precision highp float;

in vec3 vNormal;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uLeafAlbedo;
uniform sampler2D uLeafOpacity;

void main() {
  if (texture(uLeafOpacity, vUv).r < 0.5) discard;
  vec3 albedo = texture(uLeafAlbedo, vUv).rgb * vec3(0.75, 1.05, 0.58);
  float light = 0.4 + 0.6 * abs(dot(normalize(vNormal), normalize(vec3(0.5, 0.8, 0.4))));
  fragColor = vec4(albedo * light, 1.0);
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
    const rawNodes = colonization.Colonize();

    const processor = new TreeSkeletonProcessor(rawNodes);
    processor.Smooth(5, 0.5);
    const nodes = processor.CalculateTapering(0.005);

    const geometry = TreeMeshGenerator.Generate(nodes);
    const vao = new VertexArray();
    const vbo = new VertexBuffer();
    vbo.setData(geometry.vertices);
    vao.addBuffer(
      vbo,
      new VertexLayout([
        { location: 0, size: 3 },
        { location: 1, size: 3 },
        { location: 2, size: 2 },
      ]),
    );
    const ibo = new IndexBuffer();
    ibo.setData(geometry.indices);
    vao.setIndexBuffer(ibo);

    const leafGeometry = buildTreeLeafGeometry(nodes, { leafSize: 0.26, leavesPerTip: 5 });
    const leafVao = new VertexArray();
    const leafVbo = new VertexBuffer();
    leafVbo.setData(leafGeometry.vertices);
    leafVao.addBuffer(
      leafVbo,
      new VertexLayout([
        { location: 0, size: 3 },
        { location: 1, size: 3 },
        { location: 2, size: 2 },
      ]),
    );
    const leafIbo = new IndexBuffer();
    leafIbo.setData(leafGeometry.indices);
    leafVao.setIndexBuffer(leafIbo);

    const shader = new Shader(meshVertexSource, meshFragmentSource);
    const leafShader = new Shader(leafVertexSource, leafFragmentSource);
    const barkAlbedoTex = new Texture(TextureWrapping.Repeat);
    barkAlbedoTex.loadUrl(`${base}/textures/bark/bark_albedo.jpg`);
    const leafAlbedoTex = new Texture(TextureWrapping.ClampToEdge);
    const leafOpacityTex = new Texture(TextureWrapping.ClampToEdge);
    leafAlbedoTex.loadUrl(`${base}/textures/leaf/leaf_albedo.jpg`);
    leafOpacityTex.loadUrl(`${base}/textures/leaf/leaf_opacity.png`);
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
      const view = camera.getViewMatrix();
      const projection = camera.getProjectionMatrix(aspect);

      shader.use();
      shader.setMat4("uModel", model);
      shader.setMat4("uView", view);
      shader.setMat4("uProjection", projection);
      shader.setTexture("uBarkAlbedo", barkAlbedoTex, 0);
      renderer.drawElements(vao, PrimitiveType.Triangles);

      renderer.gl.disable(renderer.gl.CULL_FACE);
      leafShader.use();
      leafShader.setMat4("uModel", model);
      leafShader.setMat4("uView", view);
      leafShader.setMat4("uProjection", projection);
      leafShader.setTexture("uLeafAlbedo", leafAlbedoTex, 0);
      leafShader.setTexture("uLeafOpacity", leafOpacityTex, 1);
      renderer.drawElements(leafVao, PrimitiveType.Triangles);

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
