// o mínimo de álgebra 4x4 (coluna-maior, como o glTF) para posicionar vértices
export const vec3 = {
  transformMat4(v, m) {
    const [x, y, z] = v, w = m[3] * x + m[7] * y + m[11] * z + m[15] || 1;
    return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w, (m[2] * x + m[6] * y + m[10] * z + m[14]) / w];
  },
};
export const mat4 = {};
