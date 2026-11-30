import {
  BoxCanopy,
  ConeCanopy,
  CylinderCanopy,
  EllipsoidCanopy,
  HemisphereCanopy,
  SphereCanopy,
  type TreeNode,
  type Vec3,
} from "./ISpaceColonization";

export const TypeCanopy = {
  Sphere: SphereCanopy,
  Ellipsoid: EllipsoidCanopy,
  Cone: ConeCanopy,
  Cylinder: CylinderCanopy,
  Box: BoxCanopy,
  Hemisphere: HemisphereCanopy,
} as const;

export interface SpaceColonizationOptions {
  growthStep?: number;
  influenceRadius?: number;
  killRadius?: number;
  tipRadius?: number;
  maxIterations?: number;
  maxTrunkSteps?: number;
}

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

  constructor(
    attractionPoints: Vec3[],
    rootNodes: TreeNode[],
    options?: SpaceColonizationOptions,
  ) {
    this.attractionPoints = attractionPoints;
    this.nodes = rootNodes;
    this.rootIndices = this.nodes.map((_, index) => index);

    if (options) {
      this.configure(options);
    }
  }

  public configure(options: SpaceColonizationOptions): void {
    if (options.growthStep !== undefined) this.growthStep = options.growthStep;
    if (options.influenceRadius !== undefined) this.influenceRadius = options.influenceRadius;
    if (options.killRadius !== undefined) this.killRadius = options.killRadius;
    if (options.tipRadius !== undefined) this.tipRadius = options.tipRadius;
    if (options.maxIterations !== undefined) this.maxIterations = options.maxIterations;
    if (options.maxTrunkSteps !== undefined) this.maxTrunkSteps = options.maxTrunkSteps;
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

  private FindClosestNode(point: Vec3): {
    index: number;
    distanceSquared: number;
  } {
    let index = -1;
    let distanceSquared = Infinity;

    for (let i = 0; i < this.nodes.length; i++) {
      const d = this.DistanceSquared(point, this.nodes[i].position);

      if (d < distanceSquared) {
        distanceSquared = d;
        index = i;
      }
    }

    return {
      index,
      distanceSquared,
    };
  }

  private AssignAttractionPoints(): Map<number, Vec3[]> {
    const assignments = new Map<number, Vec3[]>();

    const influenceSquared = this.influenceRadius ** 2;
    const killSquared = this.killRadius ** 2;

    for (const point of this.attractionPoints) {
      const { index, distanceSquared } = this.FindClosestNode(point);

      if (
        index === -1 ||
        distanceSquared <= killSquared ||
        distanceSquared > influenceSquared
      ) {
        continue;
      }

      const assigned = assignments.get(index);

      if (assigned) {
        assigned.push(point);
      } else {
        assignments.set(index, [point]);
      }
    }

    return assignments;
  }

  private CalculateGrowthDirection(
    nodeIndex: number,
    points: Vec3[],
  ): Vec3 | null {
    const position = this.nodes[nodeIndex].position;
    const sum: Vec3 = [0, 0, 0];

    for (const point of points) {
      const direction = this.Normalize([
        point[0] - position[0],
        point[1] - position[1],
        point[2] - position[2],
      ]);

      if (!direction) continue;

      sum[0] += direction[0];
      sum[1] += direction[1];
      sum[2] += direction[2];
    }

    return this.Normalize(sum);
  }

  private GrowBranches(assignments: Map<number, Vec3[]>): boolean {
    const pending: {
      position: Vec3;
      direction: Vec3;
      parent: number;
    }[] = [];

    for (const [index, points] of assignments) {
      const node = this.nodes[index];
      const direction = this.CalculateGrowthDirection(index, points);

      if (!direction) continue;

      const position: Vec3 = [
        node.position[0] + direction[0] * this.growthStep,
        node.position[1] + direction[1] * this.growthStep,
        node.position[2] + direction[2] * this.growthStep,
      ];

      const duplicate = node.children.some(
        (child) =>
          this.DistanceSquared(position, this.nodes[child].position) < 1e-12,
      );

      if (duplicate) continue;

      pending.push({
        position,
        direction,
        parent: index,
      });
    }

    for (const child of pending) {
      this.AddNode(child.position, child.direction, child.parent);
    }

    return pending.length > 0;
  }

  private RemoveReachedPoints(firstNodeIndex: number = 0): void {
    const killSquared = this.killRadius ** 2;

    this.attractionPoints = this.attractionPoints.filter((point) => {
      for (let i = firstNodeIndex; i < this.nodes.length; i++) {
        const distanceSquared = this.DistanceSquared(
          point,
          this.nodes[i].position,
        );

        if (distanceSquared <= killSquared) {
          return false;
        }
      }

      return true;
    });
  }

  private CalculateRadius(): void {
    for (let i = this.nodes.length - 1; i >= 0; i--) {
      const node = this.nodes[i];

      if (node.children.length === 0) {
        node.radius = this.tipRadius;
        continue;
      }

      let sum = 0;

      for (const childIndex of node.children) {
        const radius = this.nodes[childIndex].radius;
        sum += radius * radius;
      }

      node.radius = Math.sqrt(sum);
    }
  }

  public Colonize(): TreeNode[] {
    this.RemoveReachedPoints();

    for (let iteration = 0; iteration < this.maxIterations; iteration++) {
      if (this.attractionPoints.length === 0) break;

      const assignments = this.AssignAttractionPoints();
      const firstNewNodeIndex = this.nodes.length;
      const grew = this.GrowBranches(assignments);
      if (!grew) break;

      this.RemoveReachedPoints(firstNewNodeIndex);
    }

    this.CalculateRadius();
    return this.nodes;
  }
}
