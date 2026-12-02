import { Texture, TextureWrapping } from "../webgl/Texture";

export interface BVHTriangle {
  index: number;
  v0: [number, number, number];
  v1: [number, number, number];
  v2: [number, number, number];
  n0: [number, number, number];
  n1: [number, number, number];
  n2: [number, number, number];
  uv0: [number, number];
  uv1: [number, number];
  uv2: [number, number];
  min: [number, number, number];
  max: [number, number, number];
  center: [number, number, number];
}

export interface BVHNode {
  min: [number, number, number];
  max: [number, number, number];
  left?: BVHNode;
  right?: BVHNode;
  triangleIndex?: number;
}

export class BVH {
  public static ExtractTriangle(
    vertices: ArrayLike<number>,
    indices?: ArrayLike<number>,
    stride: number = 8
  ): BVHTriangle[] {
    const triangles: BVHTriangle[] = [];

    if (indices && indices.length > 0) {
      const triangleCount = Math.floor(indices.length / 3);

      for (let i = 0; i < triangleCount; ++i) {
        const i0 = indices[i * 3 + 0] * stride;
        const i1 = indices[i * 3 + 1] * stride;
        const i2 = indices[i * 3 + 2] * stride;

        const v0: [number, number, number] = [vertices[i0 + 0], vertices[i0 + 1], vertices[i0 + 2]];
        const v1: [number, number, number] = [vertices[i1 + 0], vertices[i1 + 1], vertices[i1 + 2]];
        const v2: [number, number, number] = [vertices[i2 + 0], vertices[i2 + 1], vertices[i2 + 2]];

        const hasNormals = stride >= 6;
        const n0: [number, number, number] = hasNormals ? [vertices[i0 + 3], vertices[i0 + 4], vertices[i0 + 5]] : [0, 1, 0];
        const n1: [number, number, number] = hasNormals ? [vertices[i1 + 3], vertices[i1 + 4], vertices[i1 + 5]] : [0, 1, 0];
        const n2: [number, number, number] = hasNormals ? [vertices[i2 + 3], vertices[i2 + 4], vertices[i2 + 5]] : [0, 1, 0];

        const hasUVs = stride >= 8;
        const uv0: [number, number] = hasUVs ? [vertices[i0 + 6], vertices[i0 + 7]] : [0, 0];
        const uv1: [number, number] = hasUVs ? [vertices[i1 + 6], vertices[i1 + 7]] : [0, 0];
        const uv2: [number, number] = hasUVs ? [vertices[i2 + 6], vertices[i2 + 7]] : [0, 0];

        triangles.push(BVH._makeTriangle(i, v0, v1, v2, n0, n1, n2, uv0, uv1, uv2));
      }
    } else {
      const triangleStride = stride * 3;
      const triangleCount = Math.floor(vertices.length / triangleStride);

      for (let i = 0; i < triangleCount; ++i) {
        const base = i * triangleStride;

        const v0: [number, number, number] = [vertices[base + 0], vertices[base + 1], vertices[base + 2]];
        const v1: [number, number, number] = [vertices[base + stride + 0], vertices[base + stride + 1], vertices[base + stride + 2]];
        const v2: [number, number, number] = [vertices[base + stride * 2 + 0], vertices[base + stride * 2 + 1], vertices[base + stride * 2 + 2]];

        const hasNormals = stride >= 6;
        const n0: [number, number, number] = hasNormals ? [vertices[base + 3], vertices[base + 4], vertices[base + 5]] : [0, 1, 0];
        const n1: [number, number, number] = hasNormals ? [vertices[base + stride + 3], vertices[base + stride + 4], vertices[base + stride + 5]] : [0, 1, 0];
        const n2: [number, number, number] = hasNormals ? [vertices[base + stride * 2 + 3], vertices[base + stride * 2 + 4], vertices[base + stride * 2 + 5]] : [0, 1, 0];

        const hasUVs = stride >= 8;
        const uv0: [number, number] = hasUVs ? [vertices[base + 6], vertices[base + 7]] : [0, 0];
        const uv1: [number, number] = hasUVs ? [vertices[base + stride + 6], vertices[base + stride + 7]] : [0, 0];
        const uv2: [number, number] = hasUVs ? [vertices[base + stride * 2 + 6], vertices[base + stride * 2 + 7]] : [0, 0];

        triangles.push(BVH._makeTriangle(i, v0, v1, v2, n0, n1, n2, uv0, uv1, uv2));
      }
    }

    return triangles;
  }

  private static _makeTriangle(
    index: number,
    v0: [number, number, number],
    v1: [number, number, number],
    v2: [number, number, number],
    n0: [number, number, number],
    n1: [number, number, number],
    n2: [number, number, number],
    uv0: [number, number],
    uv1: [number, number],
    uv2: [number, number],
  ): BVHTriangle {
    const eps = 0.001;
    const min: [number, number, number] = [
      Math.min(v0[0], v1[0], v2[0]) - eps,
      Math.min(v0[1], v1[1], v2[1]) - eps,
      Math.min(v0[2], v1[2], v2[2]) - eps,
    ];
    const max: [number, number, number] = [
      Math.max(v0[0], v1[0], v2[0]) + eps,
      Math.max(v0[1], v1[1], v2[1]) + eps,
      Math.max(v0[2], v1[2], v2[2]) + eps,
    ];
    const center: [number, number, number] = [
      (v0[0] + v1[0] + v2[0]) / 3,
      (v0[1] + v1[1] + v2[1]) / 3,
      (v0[2] + v1[2] + v2[2]) / 3,
    ];
    return { index, v0, v1, v2, n0, n1, n2, uv0, uv1, uv2, min, max, center };
  }

  public static Build(
    triangles: BVHTriangle[],
    leafLength: number = 1
  ): BVHNode {
    const min: [number, number, number] = [Infinity, Infinity, Infinity];
    const max: [number, number, number] = [-Infinity, -Infinity, -Infinity];

    for (let i = 0; i < triangles.length; ++i) {
      const t = triangles[i];
      min[0] = Math.min(t.min[0], min[0]);
      min[1] = Math.min(t.min[1], min[1]);
      min[2] = Math.min(t.min[2], min[2]);

      max[0] = Math.max(t.max[0], max[0]);
      max[1] = Math.max(t.max[1], max[1]);
      max[2] = Math.max(t.max[2], max[2]);
    }

    if (triangles.length <= leafLength) {
      return {
        min,
        max,
        triangleIndex: triangles.length > 0 ? triangles[0].index : 0,
      };
    }

    const width  = max[0] - min[0];
    const height = max[1] - min[1];
    const depth  = max[2] - min[2];

    let axis = 0;
    if (height > width && height > depth) axis = 1;
    if (depth  > height && depth  > width) axis = 2;

    triangles.sort((a, b) => a.center[axis] - b.center[axis]);
    const mid = Math.floor(triangles.length / 2);

    return {
      min,
      max,
      left:  BVH.Build(triangles.slice(0, mid), leafLength),
      right: BVH.Build(triangles.slice(mid),    leafLength),
    };
  }

  public static flattenBVH(root: BVHNode): Float32Array {
    const nodes: BVHNode[] = [];
    const nodeToIndex = new Map<BVHNode, number>();

    function collect(node: BVHNode): void {
      nodeToIndex.set(node, nodes.length);
      nodes.push(node);
      if (node.left)  collect(node.left);
      if (node.right) collect(node.right);
    }
    collect(root);

    const data = new Float32Array(nodes.length * 8);

    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      const base   = i * 8;
      const isLeaf = node.triangleIndex !== undefined;

      data[base + 0] = node.min[0];
      data[base + 1] = node.min[1];
      data[base + 2] = node.min[2];
      data[base + 3] = isLeaf ? -1 : (nodeToIndex.get(node.left!) ?? -1);

      data[base + 4] = node.max[0];
      data[base + 5] = node.max[1];
      data[base + 6] = node.max[2];
      data[base + 7] = isLeaf
        ? (node.triangleIndex!)
        : (nodeToIndex.get(node.right!) ?? -1);
    }

    return data;
  }

  /** Packs triangle vertices and normals (6 vec4 texels per triangle) into a Float32Array. */
  public static packTriangles(triangles: BVHTriangle[]): Float32Array {
    const data = new Float32Array(triangles.length * 6 * 4);
    for (let i = 0; i < triangles.length; i++) {
      const t = triangles[i];
      const base = t.index * 24;
      data[base + 0]  = t.v0[0]; data[base + 1]  = t.v0[1]; data[base + 2]  = t.v0[2]; data[base + 3]  = t.uv0[0];
      data[base + 4]  = t.v1[0]; data[base + 5]  = t.v1[1]; data[base + 6]  = t.v1[2]; data[base + 7]  = t.uv0[1];
      data[base + 8]  = t.v2[0]; data[base + 9]  = t.v2[1]; data[base + 10] = t.v2[2]; data[base + 11] = t.uv1[0];
      data[base + 12] = t.n0[0]; data[base + 13] = t.n0[1]; data[base + 14] = t.n0[2]; data[base + 15] = t.uv1[1];
      data[base + 16] = t.n1[0]; data[base + 17] = t.n1[1]; data[base + 18] = t.n1[2]; data[base + 19] = t.uv2[0];
      data[base + 20] = t.n2[0]; data[base + 21] = t.n2[1]; data[base + 22] = t.n2[2]; data[base + 23] = t.uv2[1];
    }
    return data;
  }

  /** Uploads a Float32Array as a 2048-wide RGBA32F nearest-filtered texture for texelFetch. */
  public static uploadFloat32Texture(
    gl: WebGL2RenderingContext,
    texture: Texture,
    data: Float32Array,
  ): void {
    gl.getExtension("EXT_color_buffer_float");

    const texWidth = 2048;
    const texHeight = Math.ceil(data.length / 4 / texWidth);
    const paddedLength = texWidth * texHeight * 4;
    const padded = data.length < paddedLength ? new Float32Array(paddedLength) : data;
    if (padded !== data) padded.set(data);

    texture.bind(0);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA32F,
      texWidth,
      texHeight,
      0,
      gl.RGBA,
      gl.FLOAT,
      padded,
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  /** Builds a BVH from mesh buffers and uploads the node and triangle textures to the GPU. */
  public static uploadToGPU(
    gl: WebGL2RenderingContext,
    vertices: ArrayLike<number>,
    indices?: ArrayLike<number>,
    stride: number = 8,
    existingBvhTex?: Texture | null,
    existingTriTex?: Texture | null,
  ): {
    bvhTexture: Texture;
    triTexture: Texture;
  } | null {
    const triangles = BVH.ExtractTriangle(vertices, indices, stride);
    if (triangles.length === 0) return null;

    const root = BVH.Build(triangles, 1);
    const bvhFlat = BVH.flattenBVH(root);
    const triFlat = BVH.packTriangles(triangles);

    const bvhTexture = existingBvhTex ?? new Texture(TextureWrapping.ClampToEdge);
    bvhTexture.bind(5);
    BVH.uploadFloat32Texture(gl, bvhTexture, bvhFlat);

    const triTexture = existingTriTex ?? new Texture(TextureWrapping.ClampToEdge);
    triTexture.bind(6);
    BVH.uploadFloat32Texture(gl, triTexture, triFlat);

    return { bvhTexture, triTexture };
  }
}
