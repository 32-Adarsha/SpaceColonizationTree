import type { MeshGeometry } from "../../Scene/Mesh";
import type { TreeNode, Vec3 } from "./ISpaceColonization";
import { type BranchPath, extractBranchPaths } from "./BranchPath";

export type { BranchPath };

export interface BranchFrame {
  tangent: Vec3;
  normal: Vec3;
  binormal: Vec3;
}

export class TreeMeshGenerator {
  private nodes: TreeNode[];
  private readonly stride = 8;

  constructor(nodes: TreeNode[]) {
    this.nodes = nodes;
  }

  public static ExtractBranchPaths = extractBranchPaths;

  private Normalize(v: Vec3): Vec3 {
    const length = Math.hypot(...v) || 1;
    return [v[0] / length, v[1] / length, v[2] / length];
  }

  private CrossProduct(a: Vec3, b: Vec3): Vec3 {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0],
    ];
  }

  private CalculateTangent(path: BranchPath, index: number): Vec3 {
    const ids = path.nodeIndices;

    const current = this.nodes[ids[index]];

    const previous = index > 0 ? this.nodes[ids[index - 1]] : current;

    const next = index < ids.length - 1 ? this.nodes[ids[index + 1]] : current;

    return this.Normalize([
      next.position[0] - previous.position[0],
      next.position[1] - previous.position[1],
      next.position[2] - previous.position[2],
    ]);
  }

  private CalculateFrame(tangent: Vec3): BranchFrame {
    const reference: Vec3 = Math.abs(tangent[1]) > 0.99 ? [1, 0, 0] : [0, 1, 0];

    const normal = this.Normalize(this.CrossProduct(reference, tangent));

    const binormal = this.Normalize(this.CrossProduct(tangent, normal));

    return {
      tangent,
      normal,
      binormal,
    };
  }

  private GenerateRing(
    vertices: number[],
    center: Vec3,
    radius: number,
    frame: BranchFrame,
    segments: number,
    angleOffset: number = 0,
    v: number = 0,
  ): number {
    const start = vertices.length / this.stride;

    for (let j = 0; j < segments; j++) {
      const u = j / segments;
      const angle = u * 2 * Math.PI + angleOffset;

      const c = Math.cos(angle);
      const s = Math.sin(angle);

      const radial: Vec3 = [
        c * frame.normal[0] + s * frame.binormal[0],
        c * frame.normal[1] + s * frame.binormal[1],
        c * frame.normal[2] + s * frame.binormal[2],
      ];

      vertices.push(
        center[0] + radius * radial[0],
        center[1] + radius * radial[1],
        center[2] + radius * radial[2],
        radial[0],
        radial[1],
        radial[2],
        u,
        v,
      );
    }

    return start;
  }

  private ConnectRings(
    indices: number[],
    a: number,
    b: number,
    segments: number,
  ): void {
    for (let j = 0; j < segments; j++) {
      const next = (j + 1) % segments;
      const v0 = a + j;
      const v1 = a + next;

      const v2 = b + j;
      const v3 = b + next;

      indices.push(v0, v1, v2, v1, v3, v2);
    }
  }

  private GenerateNormals(
    vertices: number[],
    indices: number[],
    rings: number[],
    segments: number,
    firstIndex: number,
  ): void {
    const start = rings[0];

    const count = rings.length * segments;

    const sums = new Float64Array(count * 3);

    const position = (i: number): Vec3 => {
      const k = i * this.stride;

      return [vertices[k], vertices[k + 1], vertices[k + 2]];
    };

    for (let i = firstIndex; i < indices.length; i += 3) {
      const a = indices[i];
      const b = indices[i + 1];
      const c = indices[i + 2];

      const p = position(a);
      const q = position(b);
      const r = position(c);

      // Triangle Normal = (P2 - P1) x (P3 - P1)
      const normal = this.CrossProduct(
        [q[0] - p[0], q[1] - p[1], q[2] - p[2]],
        [r[0] - p[0], r[1] - p[1], r[2] - p[2]],
      );

      for (const vertex of [a, b, c]) {
        const k = (vertex - start) * 3;

        sums[k] += normal[0];
        sums[k + 1] += normal[1];
        sums[k + 2] += normal[2];
      }
    }

    for (let i = 0; i < count; i++) {
      const k = i * 3;

      // Vertex Normal = Normalize(T1N + T2N + ... + TnN)
      const normal = this.Normalize([sums[k], sums[k + 1], sums[k + 2]]);

      const v = (start + i) * this.stride + 3;

      vertices[v] = normal[0];
      vertices[v + 1] = normal[1];
      vertices[v + 2] = normal[2];
    }
  }

  public static Generate(
    nodes: TreeNode[],
    segments: number = 8,
    branches: BranchPath[] = TreeMeshGenerator.ExtractBranchPaths(nodes),
    uvScale: number = 1.0,
  ): MeshGeometry {
    return new TreeMeshGenerator(nodes).generateMesh(segments, branches, uvScale);
  }

  private generateMesh(
    segments: number,
    branches: BranchPath[],
    uvScale: number,
  ): MeshGeometry {
    const vertices: number[] = [];
    const indices: number[] = [];

    for (const path of branches) {
      const rings: number[] = [];

      const firstIndex = indices.length;

      let prevFrame: BranchFrame | null = null;
      let vCoord = 0;

      for (let i = 0; i < path.nodeIndices.length; i++) {
        const node = this.nodes[path.nodeIndices[i]];
        const radius =
          i === 0 && path.isSideBranch
            ? this.nodes[path.nodeIndices[1]].radius
            : node.radius;

        if (i > 0) {
          const prevNode = this.nodes[path.nodeIndices[i - 1]];
          const stepDistance = Math.hypot(
            node.position[0] - prevNode.position[0],
            node.position[1] - prevNode.position[1],
            node.position[2] - prevNode.position[2],
          );
          const circumference = 2 * Math.PI * Math.max(radius, 0.02);
          vCoord += (stepDistance / circumference) * uvScale;
        }
        const v = vCoord;

        const tangent = this.CalculateTangent(path, i);
        const frame = this.CalculateFrame(tangent);

        let angleOffset = 0;
        if (prevFrame) {
          const x =
            prevFrame.normal[0] * frame.normal[0] +
            prevFrame.normal[1] * frame.normal[1] +
            prevFrame.normal[2] * frame.normal[2];
          const y =
            prevFrame.normal[0] * frame.binormal[0] +
            prevFrame.normal[1] * frame.binormal[1] +
            prevFrame.normal[2] * frame.binormal[2];
          angleOffset = Math.atan2(y, x);
        }

        const c = Math.cos(angleOffset);
        const s = Math.sin(angleOffset);
        prevFrame = {
          tangent,
          normal: [
            c * frame.normal[0] + s * frame.binormal[0],
            c * frame.normal[1] + s * frame.binormal[1],
            c * frame.normal[2] + s * frame.binormal[2],
          ],
          binormal: frame.binormal,
        };

        const ring = this.GenerateRing(
          vertices,
          node.position,
          radius,
          frame,
          segments,
          angleOffset,
          v,
        );

        rings.push(ring);

        if (i > 0) {
          this.ConnectRings(indices, rings[i - 1], ring, segments);
        }
      }

      this.GenerateNormals(vertices, indices, rings, segments, firstIndex);
    }

    return {
      vertices: new Float32Array(vertices),
      indices: new Uint32Array(indices),
      hasUV: true,
    };
  }
}
