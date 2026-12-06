import type { MeshGeometry } from "../../Scene/Mesh";
import type { CanopySpace } from "./ISpaceColonization";
import { generateRoots } from "./GenerateRoot";
import { SpaceColonization, TypeCanopy } from "./SpaceColonization";
import { TreeSkeletonProcessor } from "./TreeSkeletonProcessor";
import { TreeMeshGenerator } from "./TreeMesh";
import { buildTreeSkeletonGeometry } from "./TreeSkeletonMesh";
import { buildTreeLeafGeometry } from "./TreeLeafMesh";

export type CanopyTypeName = keyof typeof TypeCanopy;

export interface TreeBuildOptions {
  density: number;
  offsetX: number;
  offsetY: number;
  offsetZ: number;
  growthStep: number;
  influenceRadius: number;
  killRadius: number;
  tipRadius: number;
  maxIterations: number;
  rootCount: number;
  rootRadius: number;
  spread: number;
  steeringStrength: number;
  maxTrunkSteps: number;
  smoothIterations: number;
  smoothStrength: number;
  taperRate: number;
  ringSegments: number;
  leafSize: number;
  leafScaleX: number;
  leafScaleZ: number;
  leavesPerTip: number;
}

export const DEFAULT_TREE_PARAMS: TreeBuildOptions = {
  density: 4.0,
  offsetX: 0,
  offsetY: 3.5,
  offsetZ: 0,
  growthStep: 0.25,
  influenceRadius: 1.8,
  killRadius: 0.4,
  tipRadius: 0.03,
  maxIterations: 200,
  rootCount: 1,
  rootRadius: 0,
  spread: 0.3,
  steeringStrength: 0.5,
  maxTrunkSteps: 20,
  smoothIterations: 5,
  smoothStrength: 0.5,
  taperRate: 2.2,
  ringSegments: 8,
  leafSize: 0.26,
  leafScaleX: 1.0,
  leafScaleZ: 1.0,
  leavesPerTip: 5,
};

export interface TreeBuildResult {
  skeletonGeometry: MeshGeometry;
  branchGeometry: MeshGeometry;
  leafGeometry: MeshGeometry;
}

export function buildTree(
  canopy: CanopySpace,
  options: Partial<TreeBuildOptions> = {},
): TreeBuildResult {
  const params = { ...DEFAULT_TREE_PARAMS };
  for (const [key, value] of Object.entries(options)) {
    if (value !== undefined) {
      (params as Record<string, number>)[key] = value;
    }
  }

  canopy.setDensity(params.density);
  const attractionPoints = canopy.generateAttractionPoints([
    params.offsetX,
    params.offsetY,
    params.offsetZ,
  ]);

  const roots = generateRoots(params.rootCount, params.rootRadius, params.spread);
  const colonization = new SpaceColonization(attractionPoints, roots, params);
  colonization.ExtendTrunks(params.steeringStrength);
  const allNodes = colonization.Colonize();

  const processor = new TreeSkeletonProcessor(allNodes);
  if (params.smoothIterations > 0 && params.smoothStrength > 0) {
    processor.Smooth(params.smoothIterations, params.smoothStrength);
  }
  const processedNodes = processor.CalculateTapering(params.taperRate);

  const branchPaths = TreeMeshGenerator.ExtractBranchPaths(processedNodes);

  return {
    skeletonGeometry: buildTreeSkeletonGeometry(processedNodes, branchPaths),
    branchGeometry: TreeMeshGenerator.Generate(processedNodes, params.ringSegments, branchPaths),
    leafGeometry: buildTreeLeafGeometry(processedNodes, {
      leafSize: params.leafSize,
      leafScaleX: params.leafScaleX,
      leafScaleZ: params.leafScaleZ,
      leavesPerTip: params.leavesPerTip,
    }),
  };
}
