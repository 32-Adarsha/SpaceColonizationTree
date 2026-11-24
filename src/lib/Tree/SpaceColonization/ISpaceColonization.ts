export type Vec3 = [number, number, number];

export interface BoundingBox {
  min: Vec3;
  max: Vec3;
}

export interface CanopySpace {
  center: Vec3;
  density: number;

  setDensity(density: number): void;
  setCenter(center: Vec3): void;
  isPointInside(point: Vec3): boolean;
  getVolume(): number;
  getBounds(): BoundingBox;
  generateAttractionPoints(offset?: Vec3): Vec3[];
}

// TODO: Please implement CanopySpace for the following canopy shapes:
// Sphere, Cube, Cylinder, Cone, and Ellipsoid.
