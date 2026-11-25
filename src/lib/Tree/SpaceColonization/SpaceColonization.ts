import type { TreeNode, Vec3 } from "./ISpaceColonization";

export class SpaceColonization {
  private attractionPoints: Vec3[];
  private nodes: TreeNode[];
  private rootIndices: number[];

  private growthStep = 0.1;
  private influenceRadius = 1.0;
  private killRadius = 0.2;
  private tipRadius = 0.015;

  private maxIterations = 500;
  private maxTrunkSteps = 100;

  constructor(attractionPoints: Vec3[], rootNodes: TreeNode[]) {
    this.attractionPoints = attractionPoints;
    this.nodes = rootNodes;
    this.rootIndices = this.nodes.map((_, index) => index);
  }

  public getNodes(): TreeNode[] {
    return this.nodes;
  }

  private DistanceSquared(a: Vec3, b: Vec3): number {
    const x = a[0] - b[0];
    const y = a[1] - b[1];
    const z = a[2] - b[2];
    return x * x + y * y + z * z;
  }

  private Normalize(v: Vec3): Vec3 | null {
    const len = Math.hypot(v[0], v[1], v[2]);
    if (len < 1e-8) return null;
    return [v[0] / len, v[1] / len, v[2] / len];
  }

  private AddNode(
    position: Vec3,
    direction: Vec3,
    parent: number = -1,
  ): number {
    const index = this.nodes.length;
    this.nodes.push({
      position,
      direction,
      parent,
      children: [],
      radius: 0,
    });

    if (parent !== -1) {
      this.nodes[parent].children.push(index);
    }

    return index;
  }

  public ExtendTrunks(steeringStrength: number = 0.2): TreeNode[] {
    if (this.attractionPoints.length === 0) return this.nodes;

    const influenceSquared = this.influenceRadius ** 2;

    for (const rootIndex of this.rootIndices) {
      let currentIndex = rootIndex;

      for (let step = 0; step <= this.maxTrunkSteps; step++) {
        const node = this.nodes[currentIndex];

        let closestPoint: Vec3 | null = null;
        let minDistanceSquared = Infinity;

        for (const point of this.attractionPoints) {
          const distanceSquared = this.DistanceSquared(point, node.position);

          if (distanceSquared < minDistanceSquared) {
            minDistanceSquared = distanceSquared;
            closestPoint = point;
          }
        }

        if (closestPoint === null || minDistanceSquared <= influenceSquared) {
          break;
        }

        if (step === this.maxTrunkSteps) {
          console.warn(`Root ${rootIndex} did not reach the canopy`);
          break;
        }

        const target = this.Normalize([
          closestPoint[0] - node.position[0],
          closestPoint[1] - node.position[1],
          closestPoint[2] - node.position[2],
        ]);

        if (!target) break;

        const s = steeringStrength;
        const direction =
          this.Normalize([
            node.direction[0] * (1 - s) + target[0] * s,
            node.direction[1] * (1 - s) + target[1] * s,
            node.direction[2] * (1 - s) + target[2] * s,
          ]) ?? target;

        const position: Vec3 = [
          node.position[0] + direction[0] * this.growthStep,
          node.position[1] + direction[1] * this.growthStep,
          node.position[2] + direction[2] * this.growthStep,
        ];

        currentIndex = this.AddNode(position, direction, currentIndex);
      }
    }

    return this.nodes;
  }
}
