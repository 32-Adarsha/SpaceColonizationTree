#version 300 es
precision highp float;

in vec3 vNormal;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uLeafAlbedo;
uniform sampler2D uLeafOpacity;

void main() {
  if (texture(uLeafOpacity, vUv).r < 0.5) discard;
  vec3 albedo = texture(uLeafAlbedo, vUv).rgb * vec3(0.75, 1.05, 0.58);
  float light = 0.4 + 0.6 * abs(dot(normalize(vNormal), normalize(vec3(0.5, 0.8, 0.4))));
  fragColor = vec4(albedo * light, 1.0);
}
