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

function sampleCanopyPoints(
  canopy: CanopySpace,
  offset: Vec3 = [0, 0, 0],
): Vec3[] {
  const count = Math.floor(canopy.getVolume() * canopy.density);
  const { min, max } = canopy.getBounds();
  const maxAttempts = count * 100;

  const points: Vec3[] = [];
  let attempts = 0;
  while (points.length < count && attempts < maxAttempts) {
    attempts++;
    const point: Vec3 = [
      min[0] + Math.random() * (max[0] - min[0]),
      min[1] + Math.random() * (max[1] - min[1]),
      min[2] + Math.random() * (max[2] - min[2]),
    ];
    if (canopy.isPointInside(point)) {
      points.push([
        point[0] + offset[0],
        point[1] - min[1] + offset[1],
        point[2] + offset[2],
      ]);
    }
  }

  return points;
}

export class SphereCanopy implements CanopySpace {
  constructor(
    public center: Vec3 = [0, 0, 0],
    public radius: number = 2.5,
    public density: number = 4.0,
  ) {}

  public setDensity(density: number): void {
    this.density = density;
  }

  public setCenter(center: Vec3): void {
    this.center = center;
  }

  public setParams(radius: number): void {
    this.radius = radius;
  }

  public generateAttractionPoints(offset: Vec3 = [0, 0, 0]): Vec3[] {
    return sampleCanopyPoints(this, offset);
  }

  public isPointInside(point: Vec3): boolean {
    const x = point[0] - this.center[0];
    const y = point[1] - this.center[1];
    const z = point[2] - this.center[2];

    return x * x + y * y + z * z <= this.radius ** 2;
  }

  public getVolume(): number {
    return (4 / 3) * Math.PI * this.radius ** 3;
  }

  public getBounds(): BoundingBox {
    const [x, y, z] = this.center;
    const r = this.radius;

    return {
      min: [x - r, y - r, z - r],
      max: [x + r, y + r, z + r],
    };
  }
}

export class EllipsoidCanopy implements CanopySpace {
  constructor(
    public center: Vec3 = [0, 0, 0],
    public radii: Vec3 = [2.5, 3.0, 2.5],
    public density: number = 4.0,
  ) {}

  public setDensity(density: number): void {
    this.density = density;
  }

  public setCenter(center: Vec3): void {
    this.center = center;
  }

  public setParams(radii: Vec3): void {
    this.radii = radii;
  }

  public generateAttractionPoints(offset: Vec3 = [0, 0, 0]): Vec3[] {
    return sampleCanopyPoints(this, offset);
  }

  public isPointInside(point: Vec3): boolean {
    const x = (point[0] - this.center[0]) / this.radii[0];
    const y = (point[1] - this.center[1]) / this.radii[1];
    const z = (point[2] - this.center[2]) / this.radii[2];

    return x * x + y * y + z * z <= 1;
  }

  public getVolume(): number {
    const [rx, ry, rz] = this.radii;

    return (4 / 3) * Math.PI * rx * ry * rz;
  }

  public getBounds(): BoundingBox {
    const [x, y, z] = this.center;
    const [rx, ry, rz] = this.radii;

    return {
      min: [x - rx, y - ry, z - rz],
      max: [x + rx, y + ry, z + rz],
    };
  }
}

export class ConeCanopy implements CanopySpace {
  constructor(
    public center: Vec3 = [0, 0, 0],
    public radius: number = 2.5,
    public height: number = 4.0,
    public density: number = 4.0,
  ) {}

  public setDensity(density: number): void {
    this.density = density;
  }

  public setCenter(center: Vec3): void {
    this.center = center;
  }

  public setParams(radius: number, height: number): void {
    this.radius = radius;
    this.height = height;
  }

  public generateAttractionPoints(offset: Vec3 = [0, 0, 0]): Vec3[] {
    return sampleCanopyPoints(this, offset);
  }

  public isPointInside(point: Vec3): boolean {
    const x = point[0] - this.center[0];
    const y = point[1] - this.center[1];
    const z = point[2] - this.center[2];

    const halfHeight = this.height / 2;

    if (y < -halfHeight || y > halfHeight) return false;

    const t = (y + halfHeight) / this.height;
    const r = this.radius * (1 - t);

    return x * x + z * z <= r * r;
  }

  public getVolume(): number {
    return (1 / 3) * Math.PI * this.radius ** 2 * this.height;
  }

  public getBounds(): BoundingBox {
    const [x, y, z] = this.center;
    const r = this.radius;
    const h = this.height / 2;

    return {
      min: [x - r, y - h, z - r],
      max: [x + r, y + h, z + r],
    };
  }
}

export class CylinderCanopy implements CanopySpace {
  constructor(
    public center: Vec3 = [0, 0, 0],
    public radius: number = 2.0,
    public height: number = 3.5,
    public density: number = 4.0,
  ) {}

  public setDensity(density: number): void {
    this.density = density;
  }

  public setCenter(center: Vec3): void {
    this.center = center;
  }

  public setParams(radius: number, height: number): void {
    this.radius = radius;
    this.height = height;
  }

  public generateAttractionPoints(offset: Vec3 = [0, 0, 0]): Vec3[] {
    return sampleCanopyPoints(this, offset);
  }

  public isPointInside(point: Vec3): boolean {
    const x = point[0] - this.center[0];
    const y = point[1] - this.center[1];
    const z = point[2] - this.center[2];

    return Math.abs(y) <= this.height / 2 && x * x + z * z <= this.radius ** 2;
  }

  public getVolume(): number {
    return Math.PI * this.radius ** 2 * this.height;
  }

  public getBounds(): BoundingBox {
    const [x, y, z] = this.center;
    const r = this.radius;
    const h = this.height / 2;

    return {
      min: [x - r, y - h, z - r],
      max: [x + r, y + h, z + r],
    };
  }
}

export class BoxCanopy implements CanopySpace {
  constructor(
    public center: Vec3 = [0, 0, 0],
    public width: number = 3.5,
    public height: number = 3.5,
    public depth: number = 3.5,
    public density: number = 4.0,
  ) {}

  public setDensity(density: number): void {
    this.density = density;
  }

  public setCenter(center: Vec3): void {
    this.center = center;
  }

  public setParams(width: number, height: number, depth: number): void {
    this.width = width;
    this.height = height;
    this.depth = depth;
  }

  public generateAttractionPoints(offset: Vec3 = [0, 0, 0]): Vec3[] {
    return sampleCanopyPoints(this, offset);
  }

  public isPointInside(point: Vec3): boolean {
    const x = point[0] - this.center[0];
    const y = point[1] - this.center[1];
    const z = point[2] - this.center[2];

    return (
      Math.abs(x) <= this.width / 2 &&
      Math.abs(y) <= this.height / 2 &&
      Math.abs(z) <= this.depth / 2
    );
  }

  public getVolume(): number {
    return this.width * this.height * this.depth;
  }

  public getBounds(): BoundingBox {
    const [x, y, z] = this.center;

    const w = this.width / 2;
    const h = this.height / 2;
    const d = this.depth / 2;

    return {
      min: [x - w, y - h, z - d],
      max: [x + w, y + h, z + d],
    };
  }
}

export class HemisphereCanopy implements CanopySpace {
  constructor(
    public center: Vec3 = [0, 0, 0],
    public radius: number = 2.8,
    public density: number = 4.0,
  ) {}

  public setDensity(density: number): void {
    this.density = density;
  }

  public setCenter(center: Vec3): void {
    this.center = center;
  }

  public setParams(radius: number): void {
    this.radius = radius;
  }

  public generateAttractionPoints(offset: Vec3 = [0, 0, 0]): Vec3[] {
    return sampleCanopyPoints(this, offset);
  }

  public isPointInside(point: Vec3): boolean {
    const x = point[0] - this.center[0];
    const y = point[1] - this.center[1] + this.radius / 2;
    const z = point[2] - this.center[2];

    return y >= 0 && x * x + y * y + z * z <= this.radius ** 2;
  }

  public getVolume(): number {
    return (2 / 3) * Math.PI * this.radius ** 3;
  }

  public getBounds(): BoundingBox {
    const [x, y, z] = this.center;
    const r = this.radius;

    return {
      min: [x - r, y - r / 2, z - r],
      max: [x + r, y + r / 2, z + r],
    };
  }
}

export interface TreeNode {
  position: Vec3;
  direction: Vec3;
  parent: number;
  children: number[];
  radius: number;
}
