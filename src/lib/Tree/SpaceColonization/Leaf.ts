import type { MeshGeometry } from "../../Scene/Mesh";

export interface ILeafMesh {
  getGeometry(): MeshGeometry;
}

export class LeafMesh implements ILeafMesh {
  public getGeometry(): MeshGeometry {
    const vertices = new Float32Array([
      -0.5, 0, 0,   0, 1, 0, 0, 0,
       0.5, 0, 0,   0, 1, 0, 1, 0,
       0.5, 0, 1.0, 0, 1, 0, 1, 1,
      -0.5, 0, 1.0, 0, 1, 0, 0, 1,
    ]);

    const indices = new Uint32Array([0, 1, 2, 0, 2, 3]);

    return { vertices, indices, hasUV: true };
  }
}
