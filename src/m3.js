// src/m3.js — 轻量级 4x4 矩阵与 3D 向量数学库（列主序，直接供给 WebGL2）
(function () {
  const MV = (window.MV = window.MV || {});

  const M4 = (MV.M4 = {
    create() {
      const m = new Float32Array(16);
      m[0] = m[5] = m[10] = m[15] = 1;
      return m;
    },
    perspective(fovRad, aspect, near, far, out) {
      out = out || new Float32Array(16);
      const f = 1.0 / Math.tan(fovRad * 0.5);
      const nf = 1 / (near - far);
      out.fill(0);
      out[0] = f / aspect;
      out[5] = f;
      out[10] = (far + near) * nf;
      out[11] = -1;
      out[14] = 2 * far * near * nf;
      return out;
    },
    lookAt(eye, target, up, out) {
      out = out || new Float32Array(16);
      let zx = eye[0] - target[0];
      let zy = eye[1] - target[1];
      let zz = eye[2] - target[2];
      let len = Math.hypot(zx, zy, zz) || 1;
      zx /= len; zy /= len; zz /= len;

      let xx = up[1] * zz - up[2] * zy;
      let xy = up[2] * zx - up[0] * zz;
      let xz = up[0] * zy - up[1] * zx;
      len = Math.hypot(xx, xy, xz);
      if (len < 1e-6) {
        xx = 1; xy = 0; xz = 0;
      } else {
        xx /= len; xy /= len; xz /= len;
      }

      const yx = zy * xz - zz * xy;
      const yy = zz * xx - zx * xz;
      const yz = zx * xy - zy * xx;

      out[0] = xx; out[1] = yx; out[2] = zx; out[3] = 0;
      out[4] = xy; out[5] = yy; out[6] = zy; out[7] = 0;
      out[8] = xz; out[9] = yz; out[10] = zz; out[11] = 0;
      out[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
      out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
      out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
      out[15] = 1;
      return out;
    },
    // 支持相机 Roll（镜头倾斜角）
    lookAtRoll(eye, target, rollRad, out) {
      const up = [Math.sin(rollRad), Math.cos(rollRad), 0];
      return M4.lookAt(eye, target, up, out);
    },
    multiply(a, b, out) {
      out = out || new Float32Array(16);
      const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
      const a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
      const a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
      const a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];

      for (let i = 0; i < 4; i++) {
        const b0 = b[i * 4], b1 = b[i * 4 + 1], b2 = b[i * 4 + 2], b3 = b[i * 4 + 3];
        out[i * 4]     = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
        out[i * 4 + 1] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
        out[i * 4 + 2] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
        out[i * 4 + 3] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
      }
      return out;
    },
    fromTRS(tx, ty, tz, rx, ry, rz, sx, sy, sz, out) {
      out = out || new Float32Array(16);
      const cx = Math.cos(rx), sxr = Math.sin(rx);
      const cy = Math.cos(ry), syr = Math.sin(ry);
      const cz = Math.cos(rz), szr = Math.sin(rz);

      // R = Ry * Rx * Rz
      const r00 = cy * cz + syr * sxr * szr;
      const r01 = cx * szr;
      const r02 = -syr * cz + cy * sxr * szr;

      const r10 = -cy * szr + syr * sxr * cz;
      const r11 = cx * cz;
      const r12 = syr * szr + cy * sxr * cz;

      const r20 = syr * cx;
      const r21 = -sxr;
      const r22 = cy * cx;

      out[0] = r00 * sx; out[1] = r01 * sx; out[2] = r02 * sx; out[3] = 0;
      out[4] = r10 * sy; out[5] = r11 * sy; out[6] = r12 * sy; out[7] = 0;
      out[8] = r20 * sz; out[9] = r21 * sz; out[10] = r22 * sz; out[11] = 0;
      out[12] = tx;      out[13] = ty;      out[14] = tz;      out[15] = 1;
      return out;
    },
  });
})();
