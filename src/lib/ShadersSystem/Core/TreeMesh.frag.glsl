#version 300 es
precision highp float;

in vec3 vNormal;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uBarkAlbedo;

void main() {
  vec3 bark = texture(uBarkAlbedo, vUv).rgb;
  float light = 0.25 + 0.75 * max(dot(normalize(vNormal), normalize(vec3(0.5, 1.0, 0.4))), 0.0);
  fragColor = vec4(bark * light, 1.0);
}
