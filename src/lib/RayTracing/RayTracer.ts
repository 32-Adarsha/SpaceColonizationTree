import { Renderer } from "../webgl/Renderer";
import { Shader } from "../webgl/Shader";
import type { Texture } from "../webgl/Texture";
import { VertexArray } from "../webgl/VertexArray";
import { VertexBuffer } from "../webgl/VertexBuffer";
import { VertexLayout } from "../webgl/VertexLayout";
import type { Camera } from "../Camera/Camera";
import type { Vec3Tuple } from "../math/Vec3";
import { BVH } from "../Helper/BoundingBox";
import vertexShader from "./RayTracing.vert.glsl";
import fragmentShader from "./RayTracing.frag.glsl";

export interface RayTracerSunlightConfig {
  direction: Vec3Tuple;
  color: Vec3Tuple;
  intensity: number;
  ambient: Vec3Tuple;
}

export interface RayTracerMeshConfig {
  enabled: boolean;
  shininess: number;
  center: Vec3Tuple;
  smooth: boolean;
}

/**
 * Full-screen WebGL2 GPU raytracer for BVH-accelerated tree meshes (bark + leaves)
 * using Blinn-Phong lighting, leaf alpha cutout, and hard shadows.
 */
export class RayTracer {
  private renderer: Renderer;
  private shader: Shader;
  private vao: VertexArray;
  private vbo: VertexBuffer;

  private bvhTexture: Texture | null = null;
  private triTexture: Texture | null = null;
  private barkTriCount: number = 0;

  private barkAlbedoTexture: Texture | null = null;
  private leafAlbedoTexture: Texture | null = null;
  private leafOpacityTexture: Texture | null = null;

  public shadows: boolean = true;

  public sunlight: RayTracerSunlightConfig = {
    direction: [1.5, 2.5, 1.5],
    color: [1.0, 0.95, 0.88],
    intensity: 1.2,
    ambient: [0.25, 0.25, 0.28],
  };

  public mesh: RayTracerMeshConfig = {
    enabled: true,
    shininess: 32.0,
    center: [0.0, 0.0, 0.0],
    smooth: true,
  };

  /** Initializes the raytracing shader and full-screen quad VAO/VBO. */
  constructor(renderer?: Renderer) {
    this.renderer = renderer ?? Renderer.getInstance();
    this.shader = new Shader(vertexShader, fragmentShader);

    const quadVertices = new Float32Array([
      -1.0, -1.0,
       1.0, -1.0,
      -1.0,  1.0,
      -1.0,  1.0,
       1.0, -1.0,
       1.0,  1.0,
    ]);

    this.vbo = new VertexBuffer();
    this.vbo.setData(quadVertices);

    this.vao = new VertexArray();
    this.vao.addBuffer(this.vbo, new VertexLayout([{ location: 0, size: 2 }]));
  }

  /** Binds the bark and leaf textures used during raytraced shading. */
  public setTextures(
    barkAlbedo: Texture,
    leafAlbedo: Texture,
    leafOpacity: Texture,
  ): void {
    this.barkAlbedoTexture = barkAlbedo;
    this.leafAlbedoTexture = leafAlbedo;
    this.leafOpacityTexture = leafOpacity;
  }

  /** Combines bark and leaf geometry into one BVH and uploads it to the GPU. */
  public uploadTree(
    branchVertices: Float32Array,
    branchIndices: Uint16Array | Uint32Array,
    leafVertices: Float32Array,
    leafIndices: Uint16Array | Uint32Array,
    stride: number = 8,
  ): void {
    const branchVertexCount = branchVertices.length / stride;
    const combinedVertices = new Float32Array(branchVertices.length + leafVertices.length);
    combinedVertices.set(branchVertices, 0);
    combinedVertices.set(leafVertices, branchVertices.length);

    const combinedIndices = new Uint32Array(branchIndices.length + leafIndices.length);
    combinedIndices.set(branchIndices, 0);
    for (let i = 0; i < leafIndices.length; i++) {
      combinedIndices[branchIndices.length + i] = leafIndices[i] + branchVertexCount;
    }

    this.barkTriCount = Math.floor(branchIndices.length / 3);
    this.uploadBVH(combinedVertices, combinedIndices, stride);
  }

  /** Builds a BVH from mesh buffers and uploads node and triangle textures to the GPU. */
  public uploadBVH(
    vertices: ArrayLike<number>,
    indices?: ArrayLike<number>,
    stride: number = 8,
  ): void {
    const result = BVH.uploadToGPU(
      this.renderer.gl,
      vertices,
      indices,
      stride,
      this.bvhTexture,
      this.triTexture,
    );
    if (!result) return;

    this.bvhTexture = result.bvhTexture;
    this.triTexture = result.triTexture;
    this.mesh.enabled = true;
  }

  /** Uploads uniforms and draws the full-screen raytracing quad. */
  public render(camera: Camera, width: number, height: number): void {
    const gl = this.renderer.gl;
    this.shader.use();

    this.shader.setVec2("uResolution", width, height);
    this.shader.setVec3("uCamPos", ...camera.position);
    this.shader.setVec3("uCamTarget", ...camera.target);
    this.shader.setFloat("uCamFov", camera.fov);

    const hasBVH = this.mesh.enabled && this.bvhTexture !== null ? 1 : 0;
    this.shader.setInt("uHasBVH", hasBVH);
    this.shader.setInt("uBarkTriCount", this.barkTriCount);
    this.shader.setVec3("uMeshCenter", ...this.mesh.center);
    this.shader.setInt("uMeshSmooth", this.mesh.smooth ? 1 : 0);
    this.shader.setFloat("uShininess", this.mesh.shininess);

    if (this.barkAlbedoTexture) {
      this.shader.setTexture("uBarkAlbedo", this.barkAlbedoTexture, 0);
    }
    if (this.leafAlbedoTexture) {
      this.shader.setTexture("uLeafAlbedo", this.leafAlbedoTexture, 1);
    }
    if (this.leafOpacityTexture) {
      this.shader.setTexture("uLeafOpacity", this.leafOpacityTexture, 2);
    }

    if (hasBVH) {
      this.shader.setTexture("uBVHTexture", this.bvhTexture!, 5);
      this.shader.setTexture("uTriTexture", this.triTexture!, 6);
    }

    const { direction, color, intensity, ambient } = this.sunlight;
    this.shader.setVec3("uSunDir", ...direction);
    this.shader.setVec3("uSunColor", color[0] * intensity, color[1] * intensity, color[2] * intensity);
    this.shader.setVec3("uSunAmbient", ...ambient);
    this.shader.setInt("uEnableShadows", this.shadows ? 1 : 0);

    gl.disable(gl.DEPTH_TEST);
    this.renderer.drawArrays(this.vao, 6);
  }

  /** Releases all GPU textures owned by this raytracer. */
  public dispose(): void {
    this.bvhTexture?.dispose();
    this.triTexture?.dispose();
    this.bvhTexture = null;
    this.triTexture = null;
    this.mesh.enabled = false;
  }
}
