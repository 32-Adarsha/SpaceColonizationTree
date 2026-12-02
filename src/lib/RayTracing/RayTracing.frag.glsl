#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;

in vec2 vUv;
out vec4 fragColor;

uniform vec2 uResolution;

// Camera
uniform vec3 uCamPos;
uniform vec3 uCamTarget;
uniform float uCamFov;

// BVH mesh (bark triangles: [0, uBarkTriCount), leaf triangles: [uBarkTriCount, ...))
uniform int uHasBVH;
uniform int uBarkTriCount;
uniform sampler2D uBVHTexture;
uniform sampler2D uTriTexture;
uniform vec3 uMeshCenter;
uniform int uMeshSmooth;
uniform float uShininess;

// Textures
uniform sampler2D uBarkAlbedo;
uniform sampler2D uLeafAlbedo;
uniform sampler2D uLeafOpacity;

// Sunlight
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uSunAmbient;
uniform int uEnableShadows;

const float EPSILON = 0.001;
const int BVH_STACK_SIZE = 64;

struct HitInfo {
  bool hit;
  float t;
  int triIdx;
  float u;
  float v;
  vec2 uv;
  int isLeaf;
};

vec4 fetchTexel(sampler2D tex, int linearIndex) {
  int row = linearIndex / 2048;
  int col = linearIndex - row * 2048;
  return texelFetch(tex, ivec2(col, row), 0);
}

void readBVHNode(int nodeIdx, out vec3 bMin, out vec3 bMax, out int leftIdx,
                 out int payload) {
  int base = nodeIdx * 2;
  vec4 t0 = fetchTexel(uBVHTexture, base);
  vec4 t1 = fetchTexel(uBVHTexture, base + 1);
  bMin = t0.xyz;
  bMax = t1.xyz;
  leftIdx = int(round(t0.w));
  payload = int(round(t1.w));
}

void readTriangle(int triIdx, out vec3 v0, out vec3 v1, out vec3 v2,
                  out vec3 n0, out vec3 n1, out vec3 n2,
                  out vec2 uv0, out vec2 uv1, out vec2 uv2) {
  int base = triIdx * 6;
  vec4 t0 = fetchTexel(uTriTexture, base + 0);
  vec4 t1 = fetchTexel(uTriTexture, base + 1);
  vec4 t2 = fetchTexel(uTriTexture, base + 2);
  vec4 t3 = fetchTexel(uTriTexture, base + 3);
  vec4 t4 = fetchTexel(uTriTexture, base + 4);
  vec4 t5 = fetchTexel(uTriTexture, base + 5);

  v0 = t0.xyz; v1 = t1.xyz; v2 = t2.xyz;
  n0 = t3.xyz; n1 = t4.xyz; n2 = t5.xyz;
  uv0 = vec2(t0.w, t1.w);
  uv1 = vec2(t2.w, t3.w);
  uv2 = vec2(t4.w, t5.w);
}

bool intersectAABB(vec3 ro, vec3 invRd, vec3 bMin, vec3 bMax, float tMax) {
  vec3 t0 = (bMin - ro) * invRd;
  vec3 t1 = (bMax - ro) * invRd;
  vec3 tNear = min(t0, t1);
  vec3 tFar = max(t0, t1);
  float tEnter = max(EPSILON, max(tNear.x, max(tNear.y, tNear.z)));
  float tExit = min(tMax, min(tFar.x, min(tFar.y, tFar.z)));
  return tExit >= tEnter;
}

bool intersectTriangle(vec3 ro, vec3 rd, int triIdx, vec3 v0, vec3 v1, vec3 v2,
                       vec2 uv0, vec2 uv1, vec2 uv2, inout HitInfo best) {
  vec3 e1 = v1 - v0, e2 = v2 - v0;
  vec3 h = cross(rd, e2);
  float det = dot(e1, h);
  if (abs(det) < 1e-7) return false;

  float invDet = 1.0 / det;
  vec3 s = ro - v0;
  float u = dot(s, h) * invDet;
  if (u < 0.0 || u > 1.0) return false;

  vec3 q = cross(s, e1);
  float v = dot(rd, q) * invDet;
  if (v < 0.0 || u + v > 1.0) return false;

  float t = dot(e2, q) * invDet;
  if (t < EPSILON || t >= best.t) return false;

  vec2 hitUv = (1.0 - u - v) * uv0 + u * uv1 + v * uv2;
  int isLeaf = triIdx >= uBarkTriCount ? 1 : 0;
  if (isLeaf == 1 && textureLod(uLeafOpacity, hitUv, 0.0).r < 0.5)
    return false;

  best.hit = true;
  best.t = t;
  best.triIdx = triIdx;
  best.u = u;
  best.v = v;
  best.uv = hitUv;
  best.isLeaf = isLeaf;
  return true;
}

void intersectGroundPlane(vec3 ro, vec3 rd, inout HitInfo best) {
  if (abs(rd.y) < 1e-6) return;
  float t = -ro.y / rd.y;
  if (t < EPSILON || t >= best.t) return;

  vec3 p = ro + t * rd;
  if (abs(p.x) > 4.0 || abs(p.z) > 4.0) return;

  best.hit = true;
  best.t = t;
  best.triIdx = -1;
  best.uv = vec2(0.0);
  best.isLeaf = 2;
}

bool traverseBVH(vec3 ro, vec3 rd, bool shadowOnly, inout HitInfo best) {
  if (uHasBVH == 0) return false;

  vec3 localRo = ro - uMeshCenter;
  vec3 invRd = 1.0 / mix(rd, vec3(1e-8), equal(rd, vec3(0.0)));

  int stack[BVH_STACK_SIZE];
  int stackTop = 0;
  stack[0] = 0;

  while (stackTop >= 0) {
    int nodeIdx = stack[stackTop--];

    vec3 bMin, bMax;
    int leftIdx, payload;
    readBVHNode(nodeIdx, bMin, bMax, leftIdx, payload);

    if (!intersectAABB(localRo, invRd, bMin, bMax, best.t))
      continue;

    if (leftIdx < 0) {
      vec3 v0, v1, v2, n0, n1, n2;
      vec2 uv0, uv1, uv2;
      readTriangle(payload, v0, v1, v2, n0, n1, n2, uv0, uv1, uv2);
      if (intersectTriangle(localRo, rd, payload, v0, v1, v2, uv0, uv1, uv2, best) &&
          shadowOnly) {
        return true;
      }
    } else if (stackTop + 2 < BVH_STACK_SIZE) {
      stack[++stackTop] = payload;
      stack[++stackTop] = leftIdx;
    }
  }
  return best.hit;
}

vec3 computeHitNormal(HitInfo hit, vec3 rd) {
  if (hit.isLeaf == 2) return vec3(0.0, 1.0, 0.0);

  vec3 v0, v1, v2, n0, n1, n2;
  vec2 uv0, uv1, uv2;
  readTriangle(hit.triIdx, v0, v1, v2, n0, n1, n2, uv0, uv1, uv2);

  vec3 normal = normalize(cross(v1 - v0, v2 - v0));
  if (dot(normal, rd) > 0.0) {
    normal = -normal;
    n0 = -n0; n1 = -n1; n2 = -n2;
  }

  if (uMeshSmooth == 1) {
    vec3 smoothN = (1.0 - hit.u - hit.v) * n0 + hit.u * n1 + hit.v * n2;
    if (length(smoothN) > 1e-5) {
      vec3 interpN = normalize(smoothN);
      if (dot(interpN, rd) < 0.0) normal = interpN;
    }
  }

  return normal;
}

vec3 traceSample(vec2 uv, vec3 forward, vec3 right, vec3 up, float halfWidth, float halfHeight) {
  vec2 ndc = uv * 2.0 - 1.0;
  vec3 ro = uCamPos;
  vec3 rd = normalize(forward + right * (ndc.x * halfWidth) + up * (ndc.y * halfHeight));

  HitInfo hit;
  hit.hit = false;
  hit.t = 1e20;
  traverseBVH(ro, rd, false, hit);
  intersectGroundPlane(ro, rd, hit);

  if (!hit.hit) return vec3(0.0);

  vec3 hitPoint = ro + hit.t * rd;
  vec3 N = computeHitNormal(hit, rd);

  vec3 L = normalize(uSunDir);
  vec3 H = normalize(L - rd);

  float shadow = 1.0;
  if (uEnableShadows == 1 && dot(N, L) > 0.0) {
    HitInfo shadowHit;
    shadowHit.hit = false;
    shadowHit.t = 50.0;
    if (traverseBVH(hitPoint + N * (EPSILON * 2.0), L, true, shadowHit))
      shadow = 0.0;
  }

  vec3 albedo = vec3(0.35, 0.36, 0.34);
  float specScale = 0.0;
  if (hit.isLeaf == 0) {
    albedo = textureLod(uBarkAlbedo, hit.uv, 1.5).rgb;
    specScale = 0.03;
  } else if (hit.isLeaf == 1) {
    albedo = textureLod(uLeafAlbedo, hit.uv, 0.5).rgb * vec3(0.75, 1.05, 0.58);
    specScale = 0.05;
  }

  vec3 ambient = albedo * uSunAmbient;
  float diff = max(dot(N, L), 0.0);
  float spec = pow(max(dot(N, H), 0.0), uShininess) * specScale;
  return ambient + shadow * ((albedo * diff + vec3(spec)) * uSunColor);
}

void main() {
  vec3 forward = normalize(uCamTarget - uCamPos);
  vec3 right = normalize(cross(forward, vec3(0.0, 1.0, 0.0)));
  vec3 up = cross(right, forward);

  float aspect = uResolution.x / uResolution.y;
  float halfHeight = tan(uCamFov * 0.5);
  float halfWidth = aspect * halfHeight;
  vec2 texel = 1.0 / uResolution;

  vec3 color = vec3(0.0);
  color += traceSample(vUv + vec2(-0.25, -0.25) * texel, forward, right, up, halfWidth, halfHeight);
  color += traceSample(vUv + vec2( 0.25, -0.25) * texel, forward, right, up, halfWidth, halfHeight);
  color += traceSample(vUv + vec2(-0.25,  0.25) * texel, forward, right, up, halfWidth, halfHeight);
  color += traceSample(vUv + vec2( 0.25,  0.25) * texel, forward, right, up, halfWidth, halfHeight);

  fragColor = vec4(color * 0.25, 1.0);
}
