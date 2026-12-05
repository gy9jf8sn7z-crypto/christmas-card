(function (global) {
  'use strict';

  var XmasCard = (global.XmasCard = global.XmasCard || {});

  var VERT_SRC = [
    'precision highp float;',
    'attribute vec3 aStartPos;',
    'attribute vec3 aTreePos;',
    'attribute vec3 aColor;',
    'attribute float aSize;',
    'attribute float aSeed;',
    'attribute float aKind;', // 0=needle, 1=garland, 2=bauble, 3=topper, 4=ground, 5=snow, 6=bgstar, 7=dynamic
    '',
    'uniform mat4 uViewProj;',
    'uniform mat4 uView;',
    'uniform float uTime;',
    'uniform float uMorph;',
    'uniform float uTreeYaw;',
    'uniform float uBeat;',
    'uniform float uPointScale;',
    'uniform float uMaxPointSize;',
    'uniform vec2 uParallax;',
    '',
    'varying vec3 vColor;',
    'varying float vAlpha;',
    'varying float vKind;',
    'varying float vTwinkle;',
    '',
    'vec3 rotateY(vec3 p, float ang) {',
    '  float c = cos(ang);',
    '  float s = sin(ang);',
    '  return vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c);',
    '}',
    '',
    'void main() {',
    '  vec3 pos = aTreePos;',
    '  float alpha = 1.0;',
    '  float sizeMul = 1.0;',
    '  float twinkle = 0.5 + 0.5 * sin(uTime * (1.8 + fract(aSeed * 7.13) * 2.6) + aSeed * 62.83);',
    '',
    '  if (aKind < 4.5 || aKind > 8.5) {',
    '    // Morph smoothly from celestial nebula to sculptural tree with helical swirl',
    '    float delay = clamp(aSeed * 0.28, 0.0, 0.28);',
    '    float localT = clamp((uMorph - delay) / (1.0 - delay), 0.0, 1.0);',
    '    float ease = localT * localT * (3.0 - 2.0 * localT);',
    '',
    '    float swirl = (1.0 - ease) * 4.8 * (0.4 + 0.6 * fract(aSeed * 3.1));',
    '    vec3 startSwirled = rotateY(aStartPos, swirl + uTime * 0.14 * (1.0 - ease));',
    '    vec3 targetRotated = rotateY(aTreePos, uTreeYaw);',
    '    pos = mix(startSwirled, targetRotated, ease);',
    '',
    '    // Subtle warm breeze sway on upper boughs',
    '    float swayAmp = clamp((aTreePos.y + 1.6) * 0.012, 0.0, 0.045) * ease;',
    '    pos.x += sin(uTime * 1.1 + aTreePos.y * 1.8 + aSeed * 6.0) * swayAmp;',
    '',
    '    if (aKind < 0.5) {',
    '      // Pine needles',
    '      alpha = 0.62 + 0.30 * twinkle + uBeat * 0.14;',
    '      sizeMul = 0.92 + 0.22 * twinkle;',
    '    } else if (aKind < 1.5) {',
    '      // Warm amber-gold spiral garlands',
    '      float wave = 0.5 + 0.5 * sin(uTime * 2.8 - aTreePos.y * 5.2 + aSeed * 6.28);',
    '      alpha = 0.72 + 0.28 * wave + uBeat * 0.25;',
    '      sizeMul = 0.95 + 0.38 * wave + uBeat * 0.30;',
    '    } else if (aKind < 2.5) {',
    '      // Retro crimson & champagne baubles',
    '      alpha = 0.86 + 0.14 * twinkle;',
    '      sizeMul = 1.0 + 0.18 * twinkle + uBeat * 0.28;',
    '    } else if (aKind < 3.5) {',
    '      // Tree topper star',
    '      alpha = 0.92 + 0.08 * twinkle;',
    '      sizeMul = 1.0 + 0.22 * twinkle + uBeat * 0.42;',
    '    } else if (aKind < 4.5) {',
    '      // Hearth ground rings & gifts',
    '      alpha = (0.48 + 0.28 * twinkle) * (0.35 + 0.65 * ease);',
    '      sizeMul = 0.9 + 0.25 * twinkle;',
    '    } else {',
    '      // Soft atmospheric inner tree glow aura',
    '      alpha = (0.045 + 0.025 * twinkle + uBeat * 0.02) * (0.2 + 0.8 * ease);',
    '      sizeMul = 1.0 + uBeat * 0.14;',
    '    }',
    '    alpha *= (0.45 + 0.55 * ease);',
    '  } else if (aKind < 5.5) {',
    '    // Drifting ambient snow loop',
    '    float speed = 0.24 + fract(aSeed * 11.7) * 0.24;',
    '    float yLoop = mod(aTreePos.y - uTime * speed + 3.0, 6.0) - 2.2;',
    '    pos = vec3(',
    '      aTreePos.x + sin(uTime * 0.65 + aSeed * 19.0) * 0.28 + uParallax.x * 0.15,',
    '      yLoop,',
    '      aTreePos.z + cos(uTime * 0.52 + aSeed * 13.0) * 0.22',
    '    );',
    '    float edgeFade = smoothstep(-2.2, -1.5, yLoop) * (1.0 - smoothstep(2.9, 3.8, yLoop));',
    '    alpha = (0.35 + 0.45 * twinkle) * edgeFade;',
    '    sizeMul = 0.85 + 0.3 * twinkle;',
    '  } else if (aKind < 6.5) {',
    '    // Deep background twilight stars',
    '    pos = aTreePos + vec3(uParallax.x * -0.25, uParallax.y * -0.18, 0.0);',
    '    alpha = 0.25 + 0.65 * pow(twinkle, 1.8);',
    '    sizeMul = 0.75 + 0.45 * twinkle;',
    '  } else {',
    '    // Dynamic particles (fireworks, stardust trails, shooting stars, wish stars)',
    '    alpha = aSeed;', // dynamic life-alpha packed in aSeed
    '    sizeMul = 1.0 + uBeat * 0.12;',
    '  }',
    '',
    '  vec4 viewPos = uView * vec4(pos, 1.0);',
    '  float dist = max(1.2, -viewPos.z);',
    '  float depthScale = clamp(7.2 / dist, 0.45, 2.2);',
    '  float depthAlpha = (aKind < 4.5 || aKind > 8.5) ? clamp(0.45 + 0.65 * (6.2 / dist), 0.35, 1.15) : 1.0;',
    '',
    '  gl_Position = uViewProj * vec4(pos, 1.0);',
    '  gl_PointSize = clamp(aSize * sizeMul * uPointScale * depthScale, 1.0, uMaxPointSize);',
    '',
    '  vColor = aColor;',
    '  vAlpha = clamp(alpha * depthAlpha, 0.0, 1.0);',
    '  vKind = aKind;',
    '  vTwinkle = twinkle;',
    '}'
  ].join('\n');

  var FRAG_SRC = [
    'precision highp float;',
    'varying vec3 vColor;',
    'varying float vAlpha;',
    'varying float vKind;',
    'varying float vTwinkle;',
    '',
    'void main() {',
    '  if (vAlpha <= 0.004) discard;',
    '  vec2 uv = gl_PointCoord * 2.0 - 1.0;',
    '  float r2 = dot(uv, uv);',
    '  if (r2 > 1.0) discard;',
    '  float r = sqrt(r2);',
    '',
    '  float core = 0.0;',
    '  float halo = 0.0;',
    '  vec3 tint = vColor;',
    '',
    '  if (vKind > 1.5 && vKind < 2.5) {',
    '    // Glossy retro bauble: crisp bright orb + soft warm halo',
    '    float orb = smoothstep(0.62, 0.25, r);',
    '    float spec = exp(-dot(uv - vec2(-0.18, -0.18), uv - vec2(-0.18, -0.18)) * 18.0);',
    '    halo = exp(-r2 * 3.8) * 0.55;',
    '    float intensity = orb * 0.92 + halo;',
    '    tint = mix(vColor, vec3(1.0, 0.96, 0.88), spec * 0.72);',
    '    gl_FragColor = vec4(tint, intensity * vAlpha);',
    '    return;',
    '  }',
    '',
    '  if ((vKind > 2.5 && vKind < 3.5) || (vKind > 7.5 && vKind < 8.5)) {',
    '    // Starburst diamond flare for Topper & Wish Stars',
    '    float cross = exp(-abs(uv.x) * 6.5) * exp(-abs(uv.y) * 1.9) + exp(-abs(uv.y) * 6.5) * exp(-abs(uv.x) * 1.9);',
    '    core = exp(-r2 * 10.0);',
    '    halo = exp(-r2 * 2.8) * 0.62;',
    '    float star = clamp(core + halo + cross * 0.55, 0.0, 1.3);',
    '    tint = mix(vColor, vec3(1.0, 0.98, 0.92), core * 0.65);',
    '    gl_FragColor = vec4(tint, star * vAlpha);',
    '    return;',
    '  }',
    '',
    '  if (vKind > 8.5) {',
    '    float mist = exp(-r2 * 2.4) * smoothstep(1.0, 0.4, r);',
    '    gl_FragColor = vec4(vColor, mist * vAlpha);',
    '    return;',
    '  }',
    '',
    '  // Standard luminous soft particle',
    '  core = exp(-r2 * 7.2);',
    '  halo = exp(-r2 * 2.5) * 0.42;',
    '  float glow = clamp(core * 0.85 + halo, 0.0, 1.0);',
    '  tint = mix(vColor, vec3(1.0, 0.96, 0.85), core * 0.32 * (0.4 + 0.6 * vTwinkle));',
    '  gl_FragColor = vec4(tint, glow * vAlpha);',
    '}'
  ].join('\n');

  // Lightweight 4x4 Column-Major Matrix Helpers
  function mat4Perspective(fovRad, aspect, near, far) {
    var f = 1.0 / Math.tan(fovRad / 2);
    var nf = 1 / (near - far);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, 2 * far * near * nf, 0
    ]);
  }

  function mat4LookAt(eye, target, up) {
    var zx = eye[0] - target[0];
    var zy = eye[1] - target[1];
    var zz = eye[2] - target[2];
    var zLen = Math.hypot(zx, zy, zz) || 1;
    zx /= zLen; zy /= zLen; zz /= zLen;

    var xx = up[1] * zz - up[2] * zy;
    var xy = up[2] * zx - up[0] * zz;
    var xz = up[0] * zy - up[1] * zx;
    var xLen = Math.hypot(xx, xy, xz) || 1;
    xx /= xLen; xy /= xLen; xz /= xLen;

    var yx = zy * xz - zz * xy;
    var yy = zz * xx - zx * xz;
    var yz = zx * xy - zy * xx;

    return new Float32Array([
      xx, yx, zx, 0,
      xy, yy, zy, 0,
      xz, yz, zz, 0,
      -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
      -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
      -(zx * eye[0] + zy * eye[1] + zz * eye[2]),
      1
    ]);
  }

  function mat4Multiply(a, b) {
    var out = new Float32Array(16);
    for (var col = 0; col < 4; col++) {
      for (var row = 0; row < 4; row++) {
        out[col * 4 + row] =
          a[0 * 4 + row] * b[col * 4 + 0] +
          a[1 * 4 + row] * b[col * 4 + 1] +
          a[2 * 4 + row] * b[col * 4 + 2] +
          a[3 * 4 + row] * b[col * 4 + 3];
      }
    }
    return out;
  }

  function projectPoint(vp, x, y, z, width, height) {
    var cx = vp[0] * x + vp[4] * y + vp[8] * z + vp[12];
    var cy = vp[1] * x + vp[5] * y + vp[9] * z + vp[13];
    var cw = vp[3] * x + vp[7] * y + vp[11] * z + vp[15];
    if (cw <= 0.001) return null;
    var ndcX = cx / cw;
    var ndcY = cy / cw;
    // 8. Soft Warm Inner Tree Aura (atmospheric hearth glow without expensive bloom pass)
    for (var au = 0; au < 85; au++) {
      var ah = Math.random() * 0.95;
      var ar = treeOuterRadius(ah) * Math.random() * 0.55;
      var aTheta = Math.random() * Math.PI * 2;
      var ax = Math.cos(aTheta) * ar;
      var az = Math.sin(aTheta) * ar;
      var ay = baseBottom + ah * treeHeight;
      var aStart = randomStartCloud();
      var warmRoll = Math.random();
      var auR = warmRoll < 0.35 ? 0.95 : 1.0;
      var auG = warmRoll < 0.35 ? 0.26 : 0.76;
      var auB = warmRoll < 0.35 ? 0.22 : 0.32;
      pushParticle(aStart[0], aStart[1], aStart[2], ax, ay, az, auR, auG, auB, 22.0 + Math.random() * 14.0, 9);
    }

    return {
      x: (ndcX * 0.5 + 0.5) * width,
      y: (0.5 - ndcY * 0.5) * height,
      visible: ndcX >= -1.1 && ndcX <= 1.1 && ndcY >= -1.1 && ndcY <= 1.1
    };
  }

  function unprojectAtZ(camEye, camTarget, fovRad, aspect, width, height, clientX, clientY, targetZ) {
    var ndcX = (clientX / width) * 2 - 1;
    var ndcY = 1 - (clientY / height) * 2;
    var tanHalf = Math.tan(fovRad / 2);

    // Camera basis
    var fx = camTarget[0] - camEye[0];
    var fy = camTarget[1] - camEye[1];
    var fz = camTarget[2] - camEye[2];
    var fLen = Math.hypot(fx, fy, fz) || 1;
    fx /= fLen; fy /= fLen; fz /= fLen;

    var rx = fy * 0 - fz * 1;
    var ry = fz * 0 - fx * 0;
    var rz = fx * 1 - fy * 0;
    // Cross(forward, [0, 1, 0])
    rx = -fz;
    ry = 0;
    rz = fx;
    var rLen = Math.hypot(rx, ry, rz) || 1;
    rx /= rLen; ry /= rLen; rz /= rLen;

    var ux = ry * fz - rz * fy;
    var uy = rz * fx - rx * fz;
    var uz = rx * fy - ry * fx;

    var dirX = fx + rx * ndcX * tanHalf * aspect + ux * ndcY * tanHalf;
    var dirY = fy + ry * ndcX * tanHalf * aspect + uy * ndcY * tanHalf;
    var dirZ = fz + rz * ndcX * tanHalf * aspect + uz * ndcY * tanHalf;

    var t = (targetZ - camEye[2]) / (dirZ || -1);
    t = Math.max(1.5, Math.min(14.0, t));
    return [
      camEye[0] + dirX * t,
      camEye[1] + dirY * t,
      camEye[2] + dirZ * t
    ];
  }

  function compileShader(gl, type, src) {
    var shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error('Shader error:', gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  function createProgram(gl, vSrc, fSrc) {
    var vs = compileShader(gl, gl.VERTEX_SHADER, vSrc);
    var fs = compileShader(gl, gl.FRAGMENT_SHADER, fSrc);
    if (!vs || !fs) return null;
    var prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error('Link error:', gl.getProgramInfoLog(prog));
      return null;
    }
    return prog;
  }

  function randomStartCloud() {
    var angle = Math.random() * Math.PI * 2;
    var radius = 1.6 + Math.random() * 3.8;
    var y = (Math.random() - 0.5) * 4.4;
    return [
      Math.cos(angle) * radius,
      y,
      Math.sin(angle) * radius
    ];
  }

  function treeOuterRadius(h) {
    // 7 organic scalloped pine bough tiers from base (h=0) to apex (h=1)
    var taper = Math.pow(Math.max(0, 1.0 - h), 0.86) * 1.48;
    var tierWave = 0.82 + 0.24 * Math.pow(1.0 - ((h * 6.8) % 1.0), 0.7);
    return Math.max(0.03, taper * tierWave);
  }

  function buildStaticParticles(isCompactMobile) {
    var stride = 12; // start(3), tree(3), color(3), size(1), seed(1), kind(1)
    var items = [];

    function pushParticle(sx, sy, sz, tx, ty, tz, r, g, b, size, kind) {
      items.push(sx, sy, sz, tx, ty, tz, r, g, b, size, Math.random(), kind);
    }

    var needleCount = isCompactMobile ? 2500 : 3500;
    var garlandCount = isCompactMobile ? 700 : 950;
    var baubleCount = isCompactMobile ? 160 : 210;
    var groundCount = isCompactMobile ? 360 : 480;
    var snowCount = isCompactMobile ? 220 : 320;
    var bgStarCount = isCompactMobile ? 130 : 180;

    var baseBottom = -1.62;
    var treeHeight = 3.45;

    // 1. Pine Needles (Volumetric layered boughs)
    for (var i = 0; i < needleCount; i++) {
      var h = Math.pow(Math.random(), 0.88);
      var y = baseBottom + h * treeHeight;
      var maxR = treeOuterRadius(h);
      var theta = Math.random() * Math.PI * 2;
      var lobes = 5 + Math.floor((1 - h) * 4);
      var lobeMod = 0.88 + 0.14 * Math.sin(theta * lobes + h * 11.0);
      var radialFrac = 0.22 + 0.78 * Math.pow(Math.random(), 0.55);
      var r = maxR * lobeMod * radialFrac;

      // Slight branch droop near outer tips
      var droop = -0.09 * radialFrac * (1.0 - h * 0.65);
      var tx = Math.cos(theta) * r;
      var tz = Math.sin(theta) * r;
      var ty = y + droop;

      var s = randomStartCloud();
      // Retro warm pine green + golden-lit tips + subtle warm hearth glow near bottom
      var tipGlow = radialFrac * radialFrac;
      var colR = 0.08 + tipGlow * 0.24 + (1.0 - h) * 0.08;
      var colG = 0.34 + tipGlow * 0.32 + Math.random() * 0.10;
      var colB = 0.18 + tipGlow * 0.08;
      if (Math.random() < 0.09) {
        // Warm golden fairy-pinpoint nested in needles
        colR = 1.0; colG = 0.82; colB = 0.42;
      }

      pushParticle(s[0], s[1], s[2], tx, ty, tz, colR, colG, colB, 3.0 + Math.random() * 2.6, 0);
    }

    // 2. Warm Amber-Gold Double Spiral Garlands
    for (var gIdx = 0; gIdx < garlandCount; gIdx++) {
      var strand = gIdx % 2;
      var gh = (gIdx / garlandCount) + (Math.random() - 0.5) * 0.012;
      gh = Math.max(0.01, Math.min(0.985, gh));
      var gTheta = gh * Math.PI * 10.5 + strand * Math.PI;
      var gr = treeOuterRadius(gh) + 0.065 + (Math.random() - 0.5) * 0.04;
      var gx = Math.cos(gTheta) * gr;
      var gz = Math.sin(gTheta) * gr;
      var gy = baseBottom + gh * treeHeight + (Math.random() - 0.5) * 0.045;

      var gs = randomStartCloud();
      var isHotCore = Math.random() < 0.36;
      var gR = 1.0;
      var gG = isHotCore ? 0.90 : 0.72 + Math.random() * 0.14;
      var gB = isHotCore ? 0.62 : 0.28 + Math.random() * 0.14;

      pushParticle(gs[0], gs[1], gs[2], gx, gy, gz, gR, gG, gB, isHotCore ? 4.4 : 3.4, 1);
    }

    // 3. Retro Crimson & Champagne-Gold Baubles
    for (var bIdx = 0; bIdx < baubleCount; bIdx++) {
      var bh = 0.06 + Math.pow(Math.random(), 0.92) * 0.86;
      var bTheta = bIdx * 2.39996 + Math.random() * 0.35; // Golden angle distribution
      var br = treeOuterRadius(bh) * (0.86 + Math.random() * 0.22);
      var bx = Math.cos(bTheta) * br;
      var bz = Math.sin(bTheta) * br;
      var by = baseBottom + bh * treeHeight - 0.04;
      var bs = randomStartCloud();

      var paletteRoll = Math.random();
      var brCol, bgCol, bbCol;
      if (paletteRoll < 0.52) {
        // Classic Retro Christmas Crimson
        brCol = 0.96; bgCol = 0.16; bbCol = 0.24;
      } else if (paletteRoll < 0.84) {
        // Champagne Gold
        brCol = 1.0; bgCol = 0.84; bbCol = 0.44;
      } else {
        // Warm Candle Ivory Pearl
        brCol = 1.0; bgCol = 0.94; bbCol = 0.78;
      }

      pushParticle(bs[0], bs[1], bs[2], bx, by, bz, brCol, bgCol, bbCol, 7.6 + Math.random() * 4.2, 2);
    }

    // 4. Radiant 3D 5-Point Star Topper
    var starY = baseBottom + treeHeight + 0.14;
    var starRadiusOuter = 0.25;
    var starRadiusInner = 0.098;
    for (var st = 0; st < 140; st++) {
      var sx, sy, sz;
      if (st < 96) {
        // 5-pointed star outline + radial rays
        var seg = st % 10;
        var tLerp = Math.random();
        var a0 = (seg * Math.PI) / 5 - Math.PI / 2;
        var a1 = ((seg + 1) * Math.PI) / 5 - Math.PI / 2;
        var r0 = seg % 2 === 0 ? starRadiusOuter : starRadiusInner;
        var r1 = (seg + 1) % 2 === 0 ? starRadiusOuter : starRadiusInner;
        var p0x = Math.cos(a0) * r0;
        var p0y = Math.sin(a0) * r0;
        var p1x = Math.cos(a1) * r1;
        var p1y = Math.sin(a1) * r1;
        sx = p0x + (p1x - p0x) * tLerp;
        sy = starY + p0y + (p1y - p0y) * tLerp;
        sz = (Math.random() - 0.5) * 0.06;
      } else {
        // Glowing volumetric star heart
        var phi = Math.random() * Math.PI * 2;
        var rad = Math.random() * 0.11;
        sx = Math.cos(phi) * rad;
        sy = starY + Math.sin(phi) * rad;
        sz = (Math.random() - 0.5) * 0.09;
      }
      var stStart = randomStartCloud();
      pushParticle(
        stStart[0], stStart[1], stStart[2],
        sx, sy, sz,
        1.0, 0.92, 0.62,
        st >= 96 ? 7.2 : 4.4,
        3
      );
    }

    // 5. Warm Hearth Ground Rings + Glowing Gift Silhouettes
    for (var grIdx = 0; grIdx < groundCount; grIdx++) {
      var ringRoll = Math.random();
      var gx2, gy2, gz2, cr, cg, cb, sz2;
      if (ringRoll < 0.78) {
        var ringChoice = Math.floor(Math.random() * 3);
        var ringRadius = 0.85 + ringChoice * 0.56 + (Math.random() - 0.5) * 0.18;
        var ga = Math.random() * Math.PI * 2;
        gx2 = Math.cos(ga) * ringRadius;
        gz2 = Math.sin(ga) * ringRadius;
        gy2 = baseBottom - 0.09 + (Math.random() - 0.5) * 0.04;
        var warmMix = Math.random();
        cr = 1.0;
        cg = warmMix < 0.25 ? 0.28 : 0.72;
        cb = warmMix < 0.25 ? 0.28 : 0.34;
        sz2 = 2.6 + Math.random() * 2.2;
      } else {
        // Subtle glowing gift-box accent clusters around base
        var giftAngles = [0.6, 2.1, 3.8, 5.2];
        var boxAngle = giftAngles[grIdx % giftAngles.length];
        var cx = Math.cos(boxAngle) * 1.12;
        var cz = Math.sin(boxAngle) * 1.12;
        gx2 = cx + (Math.random() - 0.5) * 0.26;
        gy2 = baseBottom - 0.06 + Math.random() * 0.22;
        gz2 = cz + (Math.random() - 0.5) * 0.26;
        var isRibbon = Math.abs(gx2 - cx) < 0.035 || Math.abs(gz2 - cz) < 0.035;
        cr = isRibbon ? 1.0 : 0.92;
        cg = isRibbon ? 0.84 : 0.18;
        cb = isRibbon ? 0.42 : 0.24;
        sz2 = isRibbon ? 3.8 : 3.2;
      }
      var gStart = randomStartCloud();
      pushParticle(gStart[0], gStart[1], gStart[2], gx2, gy2, gz2, cr, cg, cb, sz2, 4);
    }

    // 6. Gentle Drifting Snowfall
    for (var sn = 0; sn < snowCount; sn++) {
      var snx = (Math.random() - 0.5) * 7.8;
      var sny = -2.2 + Math.random() * 6.0;
      var snz = (Math.random() - 0.5) * 6.4;
      pushParticle(snx, sny, snz, snx, sny, snz, 1.0, 0.95, 0.88, 2.2 + Math.random() * 2.6, 5);
    }

    // 7. Deep Background Twilight Stars
    for (var bg = 0; bg < bgStarCount; bg++) {
      var bx2 = (Math.random() - 0.5) * 16.0;
      var by2 = -2.4 + Math.random() * 9.5;
      var bz2 = -4.5 - Math.random() * 6.0;
      var warm = Math.random();
      pushParticle(
        bx2, by2, bz2,
        bx2, by2, bz2,
        1.0, 0.86 + warm * 0.12, 0.65 + warm * 0.3,
        1.8 + Math.random() * 2.4,
        6
      );
    }

    // 8. Soft Warm Inner Tree Aura (atmospheric hearth glow without expensive bloom pass)
    for (var au = 0; au < 85; au++) {
      var ah = Math.random() * 0.95;
      var ar = treeOuterRadius(ah) * Math.random() * 0.55;
      var aTheta = Math.random() * Math.PI * 2;
      var ax = Math.cos(aTheta) * ar;
      var az = Math.sin(aTheta) * ar;
      var ay = baseBottom + ah * treeHeight;
      var aStart = randomStartCloud();
      var warmRoll = Math.random();
      var auR = warmRoll < 0.35 ? 0.95 : 1.0;
      var auG = warmRoll < 0.35 ? 0.26 : 0.76;
      var auB = warmRoll < 0.35 ? 0.22 : 0.32;
      pushParticle(aStart[0], aStart[1], aStart[2], ax, ay, az, auR, auG, auB, 22.0 + Math.random() * 14.0, 9);
    }

    return {
      data: new Float32Array(items),
      count: items.length / stride,
      stride: stride
    };
  }

  function ParticleScene(canvas) {
    this.canvas = canvas;
    this.gl = null;
    this.program = null;
    this.staticBuffer = null;
    this.dynamicBuffer = null;
    this.staticCount = 0;
    this.maxDynamic = 1600;
    this.stride = 12;
    this.dynamicData = new Float32Array(this.maxDynamic * this.stride);
    this.dynamicParticles = [];
    this.wishStars = [];

    this.width = 300;
    this.height = 300;
    this.dpr = 1;
    this.fov = 46 * (Math.PI / 180);

    this.morph = 0;
    this.targetMorph = 0;
    this.treeYaw = 0;
    this.parallaxX = 0;
    this.parallaxY = 0;
    this.targetParallaxX = 0;
    this.targetParallaxY = 0;
    this.cardCollapsed = false;
    this.customizerOpen = false;
    this.stageShiftX = 0;

    this.camEye = [0, 0.18, 6.2];
    this.camTarget = [0, 0.05, 0];
    this.viewMatrix = new Float32Array(16);
    this.viewProjMatrix = new Float32Array(16);

    this.startTime = performance.now();
    this.lastFrameTime = this.startTime;
    this.nextShootingStarAt = this.startTime + 3500;
    this.rafId = 0;
    this.contextLost = false;
    this.onWishPositions = null;

    this.init();
  }

  ParticleScene.prototype.init = function () {
    var gl =
      this.canvas.getContext('webgl', { alpha: true, antialias: true, powerPreference: 'high-performance' }) ||
      this.canvas.getContext('experimental-webgl');

    if (!gl) {
      return;
    }

    this.gl = gl;
    this.program = createProgram(gl, VERT_SRC, FRAG_SRC);
    if (!this.program) return;

    var range = gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE);
    this.maxPointSize = range && range[1] ? Math.min(96.0, range[1]) : 64.0;

    var isCompact = Math.min(global.innerWidth || 800, global.innerHeight || 800) < 600;
    var staticPack = buildStaticParticles(isCompact);
    this.staticCount = staticPack.count;

    this.staticBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.staticBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, staticPack.data, gl.STATIC_DRAW);

    this.dynamicBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.dynamicBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, this.dynamicData.byteLength, gl.DYNAMIC_DRAW);

    this.locs = {
      aStartPos: gl.getAttribLocation(this.program, 'aStartPos'),
      aTreePos: gl.getAttribLocation(this.program, 'aTreePos'),
      aColor: gl.getAttribLocation(this.program, 'aColor'),
      aSize: gl.getAttribLocation(this.program, 'aSize'),
      aSeed: gl.getAttribLocation(this.program, 'aSeed'),
      aKind: gl.getAttribLocation(this.program, 'aKind'),
      uViewProj: gl.getUniformLocation(this.program, 'uViewProj'),
      uView: gl.getUniformLocation(this.program, 'uView'),
      uTime: gl.getUniformLocation(this.program, 'uTime'),
      uMorph: gl.getUniformLocation(this.program, 'uMorph'),
      uTreeYaw: gl.getUniformLocation(this.program, 'uTreeYaw'),
      uBeat: gl.getUniformLocation(this.program, 'uBeat'),
      uPointScale: gl.getUniformLocation(this.program, 'uPointScale'),
      uMaxPointSize: gl.getUniformLocation(this.program, 'uMaxPointSize'),
      uParallax: gl.getUniformLocation(this.program, 'uParallax')
    };

    var self = this;
    this.canvas.addEventListener('webglcontextlost', function (e) {
      e.preventDefault();
      self.contextLost = true;
    });
    this.canvas.addEventListener('webglcontextrestored', function () {
      self.contextLost = false;
      self.init();
    });

    this.resize();
    this.startLoop();
  };

  ParticleScene.prototype.resize = function () {
    var rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(1, rect.width || global.innerWidth || 360);
    this.height = Math.max(1, rect.height || global.innerHeight || 640);
    this.dpr = Math.min(global.devicePixelRatio || 1, 2);

    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);

    if (this.gl) {
      this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    }
  };

  ParticleScene.prototype.setMorphTarget = function (val, instant) {
    this.targetMorph = Math.max(0, Math.min(1, val));
    if (instant) {
      this.morph = this.targetMorph;
    }
  };

  ParticleScene.prototype.replayOpening = function () {
    this.morph = 0;
    this.targetMorph = 1;
  };

  ParticleScene.prototype.setParallaxTarget = function (nx, ny) {
    this.targetParallaxX = Math.max(-1, Math.min(1, nx));
    this.targetParallaxY = Math.max(-1, Math.min(1, ny));
  };

  ParticleScene.prototype.setCardCollapsed = function (collapsed) {
    this.cardCollapsed = !!collapsed;
  };

  ParticleScene.prototype.setCustomizerOpen = function (open) {
    this.customizerOpen = !!open;
  };

  ParticleScene.prototype.spawnStardust = function (clientX, clientY) {
    var world = unprojectAtZ(
      this.camEye,
      this.camTarget,
      this.fov,
      this.width / this.height,
      this.width,
      this.height,
      clientX,
      clientY,
      0.85
    );

    for (var i = 0; i < 4; i++) {
      if (this.dynamicParticles.length >= this.maxDynamic - 20) {
        this.dynamicParticles.shift();
      }
      var isCrimson = Math.random() < 0.22;
      this.dynamicParticles.push({
        x: world[0] + (Math.random() - 0.5) * 0.08,
        y: world[1] + (Math.random() - 0.5) * 0.08,
        z: world[2] + (Math.random() - 0.5) * 0.16,
        vx: (Math.random() - 0.5) * 0.35,
        vy: 0.18 + Math.random() * 0.42,
        vz: (Math.random() - 0.5) * 0.28,
        gravity: -0.05,
        drag: 0.96,
        r: isCrimson ? 0.98 : 1.0,
        g: isCrimson ? 0.28 : 0.84 + Math.random() * 0.14,
        b: isCrimson ? 0.35 : 0.42 + Math.random() * 0.3,
        size: 3.6 + Math.random() * 4.2,
        life: 0,
        maxLife: 0.75 + Math.random() * 0.55,
        kind: 7
      });
    }
  };

  ParticleScene.prototype.spawnFirework = function (clientX, clientY) {
    var world = unprojectAtZ(
      this.camEye,
      this.camTarget,
      this.fov,
      this.width / this.height,
      this.width,
      this.height,
      clientX,
      clientY,
      (Math.random() - 0.5) * 1.1
    );

    var count = 74;
    var scheme = Math.random();
    for (var i = 0; i < count; i++) {
      if (this.dynamicParticles.length >= this.maxDynamic - 10) {
        this.dynamicParticles.shift();
      }
      // Spherical Fibonacci / random burst
      var u = Math.random() * 2 - 1;
      var phi = Math.random() * Math.PI * 2;
      var sinTheta = Math.sqrt(Math.max(0, 1 - u * u));
      var speed = (i < 22 ? 0.75 : 1.35) * (0.72 + Math.random() * 0.55);

      var r, g, b;
      if (i < 18) {
        // Hot champagne core
        r = 1.0; g = 0.95; b = 0.76;
      } else if (scheme < 0.45) {
        // Warm Gold & Crimson
        if (Math.random() < 0.42) { r = 0.98; g = 0.20; b = 0.28; }
        else { r = 1.0; g = 0.78; b = 0.34; }
      } else if (scheme < 0.8) {
        // Radiant Gold & Amber
        r = 1.0; g = 0.68 + Math.random() * 0.26; b = 0.24 + Math.random() * 0.35;
      } else {
        // Ruby & Ivory
        if (Math.random() < 0.6) { r = 0.95; g = 0.22; b = 0.36; }
        else { r = 1.0; g = 0.92; b = 0.80; }
      }

      this.dynamicParticles.push({
        x: world[0],
        y: world[1],
        z: world[2],
        vx: sinTheta * Math.cos(phi) * speed,
        vy: u * speed + 0.32,
        vz: sinTheta * Math.sin(phi) * speed,
        gravity: -0.95,
        drag: 0.955,
        r: r,
        g: g,
        b: b,
        size: i < 18 ? 6.2 : 4.2 + Math.random() * 3.0,
        life: 0,
        maxLife: 0.95 + Math.random() * 0.55,
        kind: 7
      });
    }
  };

  ParticleScene.prototype.spawnShootingStar = function () {
    var startX = (Math.random() - 0.2) * 4.5;
    var startY = 2.0 + Math.random() * 1.4;
    var startZ = -2.8 - Math.random() * 2.0;
    var dirX = -(2.4 + Math.random() * 1.4);
    var dirY = -(1.1 + Math.random() * 0.8);

    for (var i = 0; i < 16; i++) {
      if (this.dynamicParticles.length >= this.maxDynamic - 10) {
        this.dynamicParticles.shift();
      }
      var lag = i * 0.032;
      this.dynamicParticles.push({
        x: startX - dirX * lag * 0.25,
        y: startY - dirY * lag * 0.25,
        z: startZ,
        vx: dirX,
        vy: dirY,
        vz: 0.2,
        gravity: 0,
        drag: 0.992,
        r: 1.0,
        g: i === 0 ? 0.98 : 0.82,
        b: i === 0 ? 0.90 : 0.50,
        size: i === 0 ? 7.2 : Math.max(1.8, 5.2 - i * 0.25),
        life: 0,
        maxLife: 0.68 - i * 0.02,
        kind: 7
      });
    }
  };

  ParticleScene.prototype.addWishStar = function (wishObj, animateLaunch) {
    var idx = this.wishStars.length;
    var orbitHeight = -0.35 + ((idx * 0.43) % 1.65);
    var orbitRadius = 1.42 + (idx % 3) * 0.22;
    var star = {
      id: wishObj.id || String(Date.now()) + '_' + idx,
      text: wishObj.text || '',
      author: wishObj.author || '',
      isReply: !!wishObj.isReply,
      height: orbitHeight,
      radius: orbitRadius,
      phase: idx * 2.1 + Math.random() * 0.7,
      speed: 0.42 + (idx % 3) * 0.08,
      launchT: animateLaunch ? 0.0 : 1.0,
      worldPos: [0, 0, 0]
    };
    this.wishStars.push(star);
    return star;
  };

  ParticleScene.prototype.clearWishStars = function () {
    this.wishStars = [];
  };

  ParticleScene.prototype.updateDynamicAndWishes = function (dt, nowMs) {
    // 1. Update transient particles (stardust, fireworks, shooting stars)
    var alive = [];
    for (var i = 0; i < this.dynamicParticles.length; i++) {
      var p = this.dynamicParticles[i];
      p.life += dt;
      if (p.life >= p.maxLife) continue;

      var damping = Math.pow(p.drag, dt * 60);
      p.vx *= damping;
      p.vy = p.vy * damping + p.gravity * dt;
      p.vz *= damping;

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      alive.push(p);
    }
    this.dynamicParticles = alive;

    // 2. Periodic shooting star
    if (this.morph > 0.7 && nowMs >= this.nextShootingStarAt) {
      this.spawnShootingStar();
      this.nextShootingStarAt = nowMs + 6500 + Math.random() * 5500;
    }

    // 3. Update orbiting wish stars
    for (var w = 0; w < this.wishStars.length; w++) {
      var ws = this.wishStars[w];
      if (ws.launchT < 1.0) {
        ws.launchT = Math.min(1.0, ws.launchT + dt * 0.58);
      }
      var ease = ws.launchT * ws.launchT * (3 - 2 * ws.launchT);
      var angle = ws.phase + (nowMs * 0.001) * ws.speed;
      var targetX = Math.cos(angle) * ws.radius;
      var targetZ = Math.sin(angle) * ws.radius;
      var targetY = ws.height + Math.sin(angle * 2.0) * 0.09;

      // Launch trajectory from bottom hearth up to orbit
      var startX = Math.sin(ease * Math.PI * 2.5) * 0.65;
      var startY = -1.75;
      var startZ = 2.0;

      ws.worldPos[0] = startX + (targetX - startX) * ease;
      ws.worldPos[1] = startY + (targetY - startY) * ease;
      ws.worldPos[2] = startZ + (targetZ - startZ) * ease;

      // Leave gentle stardust wake while ascending or occasionally in orbit
      if ((ws.launchT < 0.98 || Math.random() < 0.14) && this.dynamicParticles.length < this.maxDynamic - 20) {
        this.dynamicParticles.push({
          x: ws.worldPos[0] + (Math.random() - 0.5) * 0.04,
          y: ws.worldPos[1] + (Math.random() - 0.5) * 0.04,
          z: ws.worldPos[2] + (Math.random() - 0.5) * 0.04,
          vx: (Math.random() - 0.5) * 0.14,
          vy: (Math.random() - 0.5) * 0.14,
          vz: (Math.random() - 0.5) * 0.14,
          gravity: -0.02,
          drag: 0.94,
          r: 1.0,
          g: 0.88,
          b: 0.45,
          size: ws.launchT < 1.0 ? 4.8 : 2.8,
          life: 0,
          maxLife: ws.launchT < 1.0 ? 0.72 : 0.46,
          kind: 7
        });
      }
    }

    // 4. Pack dynamic particles + wish stars into Float32Array
    var writeCount = 0;
    var stride = this.stride;
    var buf = this.dynamicData;

    for (var j = 0; j < this.dynamicParticles.length && writeCount < this.maxDynamic - 40; j++) {
      var dp = this.dynamicParticles[j];
      var tNorm = dp.life / dp.maxLife;
      var alpha = tNorm < 0.12 ? tNorm / 0.12 : Math.pow(1.0 - (tNorm - 0.12) / 0.88, 1.45);
      var off = writeCount * stride;

      buf[off] = dp.x; buf[off + 1] = dp.y; buf[off + 2] = dp.z;
      buf[off + 3] = dp.x; buf[off + 4] = dp.y; buf[off + 5] = dp.z;
      buf[off + 6] = dp.r; buf[off + 7] = dp.g; buf[off + 8] = dp.b;
      buf[off + 9] = dp.size;
      buf[off + 10] = Math.max(0, Math.min(1, alpha));
      buf[off + 11] = dp.kind;
      writeCount += 1;
    }

    for (var k = 0; k < this.wishStars.length && writeCount < this.maxDynamic; k++) {
      var star = this.wishStars[k];
      var wOff = writeCount * stride;
      buf[wOff] = star.worldPos[0];
      buf[wOff + 1] = star.worldPos[1];
      buf[wOff + 2] = star.worldPos[2];
      buf[wOff + 3] = star.worldPos[0];
      buf[wOff + 4] = star.worldPos[1];
      buf[wOff + 5] = star.worldPos[2];
      buf[wOff + 6] = 1.0;
      buf[wOff + 7] = star.isReply ? 0.78 : 0.90;
      buf[wOff + 8] = star.isReply ? 0.36 : 0.52;
      buf[wOff + 9] = 15.5;
      buf[wOff + 10] = 1.0;
      buf[wOff + 11] = 8.0; // Starburst flare shader
      writeCount += 1;
    }

    return writeCount;
  };

  ParticleScene.prototype.bindAttributes = function (buffer) {
    var gl = this.gl;
    var strideBytes = this.stride * 4;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);

    if (this.locs.aStartPos >= 0) {
      gl.enableVertexAttribArray(this.locs.aStartPos);
      gl.vertexAttribPointer(this.locs.aStartPos, 3, gl.FLOAT, false, strideBytes, 0);
    }
    if (this.locs.aTreePos >= 0) {
      gl.enableVertexAttribArray(this.locs.aTreePos);
      gl.vertexAttribPointer(this.locs.aTreePos, 3, gl.FLOAT, false, strideBytes, 12);
    }
    if (this.locs.aColor >= 0) {
      gl.enableVertexAttribArray(this.locs.aColor);
      gl.vertexAttribPointer(this.locs.aColor, 3, gl.FLOAT, false, strideBytes, 24);
    }
    if (this.locs.aSize >= 0) {
      gl.enableVertexAttribArray(this.locs.aSize);
      gl.vertexAttribPointer(this.locs.aSize, 1, gl.FLOAT, false, strideBytes, 36);
    }
    if (this.locs.aSeed >= 0) {
      gl.enableVertexAttribArray(this.locs.aSeed);
      gl.vertexAttribPointer(this.locs.aSeed, 1, gl.FLOAT, false, strideBytes, 40);
    }
    if (this.locs.aKind >= 0) {
      gl.enableVertexAttribArray(this.locs.aKind);
      gl.vertexAttribPointer(this.locs.aKind, 1, gl.FLOAT, false, strideBytes, 44);
    }
  };

  ParticleScene.prototype.render = function (nowMs) {
    if (this.contextLost || !this.gl || !this.program) return;

    var dt = Math.min(0.05, Math.max(0.001, (nowMs - this.lastFrameTime) / 1000));
    this.lastFrameTime = nowMs;
    var timeSec = (nowMs - this.startTime) / 1000;

    // Smooth morph toward target
    if (Math.abs(this.targetMorph - this.morph) > 0.0005) {
      var rate = this.targetMorph > this.morph ? 0.72 : 1.4;
      this.morph += (this.targetMorph - this.morph) * Math.min(1, dt * 1.9 * rate + dt * 0.45);
      if (this.targetMorph === 1 && this.morph > 0.996) this.morph = 1;
    }

    // Gentle auto-rotation
    this.treeYaw += dt * 0.24;

    // Smooth parallax easing
    this.parallaxX += (this.targetParallaxX - this.parallaxX) * Math.min(1, dt * 6.5);
    this.parallaxY += (this.targetParallaxY - this.parallaxY) * Math.min(1, dt * 6.5);

    // Responsive framing: keep tree cleanly above bottom glass card and centered in open stage
    var aspect = this.width / this.height;
    var isPortrait = aspect < 0.85;
    var isWideDesktop = this.width >= 900;
    var desiredShiftX = (this.customizerOpen && isWideDesktop) ? 1.12 : 0.0;
    this.stageShiftX += (desiredShiftX - this.stageShiftX) * Math.min(1, dt * 6.5);

    var baseDist = isPortrait ? 7.8 : 7.0;
    var targetY = isPortrait ? (this.cardCollapsed ? -0.02 : -0.52) : (this.cardCollapsed ? 0.08 : -0.44);
    var eyeY = (isPortrait ? 0.28 : 0.22) + this.parallaxY * 0.45;
    var eyeX = this.stageShiftX + this.parallaxX * 0.72;

    this.camEye = [eyeX, eyeY, baseDist];
    this.camTarget = [this.stageShiftX, targetY, 0];

    var proj = mat4Perspective(this.fov, aspect, 0.1, 40.0);
    this.viewMatrix = mat4LookAt(this.camEye, this.camTarget, [0, 1, 0]);
    this.viewProjMatrix = mat4Multiply(proj, this.viewMatrix);

    var beat = XmasCard.audio ? XmasCard.audio.getBeatEnergy() : 0;
    var dynamicCount = this.updateDynamicAndWishes(dt, nowMs);

    var gl = this.gl;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.disable(gl.DEPTH_TEST);
    gl.depthMask(false);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);

    gl.useProgram(this.program);
    gl.uniformMatrix4fv(this.locs.uViewProj, false, this.viewProjMatrix);
    gl.uniformMatrix4fv(this.locs.uView, false, this.viewMatrix);
    gl.uniform1f(this.locs.uTime, timeSec);
    gl.uniform1f(this.locs.uMorph, this.morph);
    gl.uniform1f(this.locs.uTreeYaw, this.treeYaw);
    gl.uniform1f(this.locs.uBeat, beat);
    gl.uniform1f(this.locs.uPointScale, this.dpr * Math.min(1.35, Math.max(0.82, this.height / 760)));
    gl.uniform1f(this.locs.uMaxPointSize, this.maxPointSize);
    gl.uniform2f(this.locs.uParallax, this.parallaxX, this.parallaxY);

    // Draw static particle tree + snow + stars
    this.bindAttributes(this.staticBuffer);
    gl.drawArrays(gl.POINTS, 0, this.staticCount);

    // Draw dynamic particles + orbiting wish stars
    if (dynamicCount > 0) {
      gl.bindBuffer(gl.ARRAY_BUFFER, this.dynamicBuffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.dynamicData.subarray(0, dynamicCount * this.stride));
      this.bindAttributes(this.dynamicBuffer);
      gl.drawArrays(gl.POINTS, 0, dynamicCount);
    }

    // Update projected 2D wish star screen markers
    if (this.onWishPositions && this.morph > 0.6) {
      var projected = [];
      for (var i = 0; i < this.wishStars.length; i++) {
        var ws = this.wishStars[i];
        if (ws.launchT < 0.75) continue;
        var pt = projectPoint(
          this.viewProjMatrix,
          ws.worldPos[0],
          ws.worldPos[1],
          ws.worldPos[2],
          this.width,
          this.height
        );
        if (pt && pt.visible) {
          projected.push({
            star: ws,
            x: pt.x,
            y: pt.y
          });
        }
      }
      this.onWishPositions(projected);
    } else if (this.onWishPositions) {
      this.onWishPositions([]);
    }
  };

  ParticleScene.prototype.startLoop = function () {
    var self = this;
    function tick(now) {
      self.render(now);
      self.rafId = global.requestAnimationFrame(tick);
    }
    this.rafId = global.requestAnimationFrame(tick);
  };

  XmasCard.ParticleScene = ParticleScene;
})(window);
