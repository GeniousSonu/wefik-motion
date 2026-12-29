'use client'

// A planet woven from light. Great-circle strings wrap a sphere rising from the bottom of the frame, a corona of
// straight rays sits tangent to its edge, and a sun peeks over the limb and follows the pointer. Drag to spin it,
// click to send light round the strings. One full-frame WebGL2 pass; without WebGL2 it draws a Canvas 2D version.
// Adapted from the String Planet component by Originkit.
import { useEffect, useMemo, useRef } from 'react'
import { cn } from '@/lib/utils'

// ─── Constants ───────────────────────────────────────────────────────────────

/** Reference frame: the composition is laid out for this size. */
const REF_W = 1440
const REF_H = 800
const REF_ASPECT = REF_W / REF_H
/** Planet centre and radius in the reference frame, scene px: a dome rising from the bottom. */
const PLANET_X = 720
const PLANET_Y = 1085
const PLANET_R = 620
/** How far below its place the planet starts the Rise, scene px. */
const RISE_DROP = 420
/** Most strings the shader loops over. */
const MAX_STRINGS = 64
/** Device pixels drawn at most. */
const PIXEL_BUDGET = 4.2e6
/** Resolution steps of the quality ladder; never below one device px per CSS px. */
const LADDER = [1, 0.85, 0.72, 0.6]
/** Perspective distance for Tilt, as a multiple of the frame's long side. */
const TILT_DISTANCE = 1.6
/** Idle spin at Speed 5, rad/s. */
const SPIN_RATE = 0.07
/** Sun easing toward its target (s); hover easing (s). */
const SUN_EASE = 0.22
const HOVER_EASE = 0.06
/** How much the planet turns toward the cursor at Spin 10, rad. */
const TURN_FOLLOW = 0.32
/** Spin momentum half-life after a drag, s. */
const SPIN_DECAY = 0.9
/** Pitch springs back to level after a drag with this time constant, s. */
const PITCH_RETURN = 1.4
/** Surge: packet speed (scene px/s) and lifetime (s). */
const SURGE_SPEED = 760
const SURGE_LIFE = 3.2
const MAX_TAPS = 4
/** A press that moves less than this (CSS px) and lifts within this (ms) is a tap. */
const TAP_SLOP = 8
const TAP_TIME = 380

// ─── Shaders ─────────────────────────────────────────────────────────────────

const VERT = `#version 300 es
in vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`

const FRAG = `#version 300 es
precision highp float;
precision highp int;

out vec4 fragColor;

uniform vec2 u_frame;        // CSS px
uniform float u_density;     // device px per CSS px
uniform vec2 u_buf;          // drawing buffer px
uniform vec4 u_place;        // offset x, y (CSS px), cos, sin of Angle
uniform vec3 u_tilt;         // sin, cos of Tilt, perspective distance (CSS px)
uniform float u_unit;        // CSS px per scene px
uniform vec2 u_resolution;   // composition, scene px
uniform float u_time;

uniform vec3 u_planet;       // centre x, y, radius (scene px)
uniform vec2 u_sun;          // limb angle (rad), sun width (rad)
uniform vec3 u_sunDir;       // light direction, view space
uniform float u_lineWidth;   // CSS px
uniform sampler2D u_circles; // per string, turned into view space each frame: normal, basis b, basis c (rows 0–2)
uniform float u_circleCount;
uniform vec2 u_rays;         // count, reach (scene px)
uniform vec4 u_lookA;        // strings, back strings, corona, glare
uniform vec4 u_lookB;        // atmosphere, spark density, dust, ambient
uniform float u_glowWidth;   // CSS px

uniform vec4 u_bg;
uniform vec4 u_body;
uniform vec4 u_stringColor;
uniform vec4 u_coronaColor;
uniform vec4 u_sunColor;
uniform vec4 u_glowColor;
uniform vec4 u_sparkColor;
uniform vec4 u_surgeA;
uniform vec4 u_surgeB;

uniform vec4 u_spark;        // size (CSS), bloom (CSS), spacing (scene), speed (scene px/s)
uniform vec3 u_trail;        // length (scene), glow, shimmer (Hz)
uniform vec4 u_mouse;        // scene x, y, amount, radius
uniform float u_reveal;
uniform vec4 u_tapPos[4];    // scene x, y (relative to the centre), age (s), on planet
uniform vec4 u_tapDir[4];    // a planet tap's point (view space, turning with the planet), distance to its nearest string
uniform float u_tapCount;
uniform vec3 u_dust;         // density, time, unused
uniform vec2 u_dustShift;

float gPx;    // scene px per CSS px
float gDev;   // scene px per device px
float gLineW; // string light weight, scene px

float random01(uint seed) {
    seed = (seed ^ (seed >> 16u)) * 0x7feb352du;
    seed = (seed ^ (seed >> 15u)) * 0x846ca68bu;
    seed = seed ^ (seed >> 16u);
    return float(seed >> 8u) / 16777216.0;
}

/** Exact share of this device pixel a hairline covers, at a distance in scene px. */
float hairline(float dist) {
    float hw = gLineW * 0.5 / gDev;
    float o = dist / gDev;
    return clamp(min(o + hw, 0.5) - max(o - hw, -0.5), 0.0, 1.0);
}

float wrapAngle(float a) {
    return atan(sin(a), cos(a));
}

float sparkAt(float cell, float track, float across, uint seedBase, vec2 reach) {
    float spacing = u_spark.z;
    float cellPosition = track - cell;
    vec2 span = reach.yx / spacing;
    if (cellPosition < 0.14 - span.x || cellPosition > 0.86 + span.y) return 0.0;
    uint seed = uint(int(cell)) * 0x9e3779b9u ^ seedBase;
    if (random01(seed ^ 0xa6c89d7bu) >= u_lookB.y) return 0.0;
    float position = mix(0.14, 0.86, random01(seed ^ 0xd8163841u));
    float along = (cellPosition - position) * spacing;
    if (along > reach.x || along < -reach.y) return 0.0;
    float size = u_spark.x * gPx * mix(0.68, 1.28, random01(seed ^ 0x82e6708bu));
    float radius = u_spark.y * gPx * mix(0.73, 1.26, random01(seed ^ 0x1b56c4e9u));
    float tail = along < 0.0 ? 1.8 : 1.0;
    float headDistance = length(vec2(along, across));
    float head = 1.0 - smoothstep(max(0.0, size - 0.5 * gDev), size + 0.5 * gDev, headDistance);
    vec2 haloOffset = vec2(along / tail, across) / radius;
    float halo = exp(-1.9 * dot(haloOffset, haloOffset));
    float phase = random01(seed ^ 0xf73482bdu) * 6.2831853;
    float frequency = mix(0.57, 1.51, random01(seed ^ 0x76bb9f25u));
    float shimmer = 0.5 + 0.5 * sin(phase + u_time * u_trail.z * frequency * 6.2831853);
    shimmer = mix(0.28, 1.0, shimmer * shimmer);
    float trail = 0.0;
    if (u_trail.y > 0.0 && along < 0.8) {
        float progress = clamp(-along / u_trail.x, 0.0, 1.0);
        float density = 1.0 - progress;
        float tailWidth = max(0.65 * gPx, radius * 0.52 * mix(1.0, 0.30, progress));
        float acrossTail = across / tailWidth;
        float start = 1.0 - smoothstep(-0.6, 0.8, along);
        trail = start * density * density * exp(-1.75 * acrossTail * acrossTail) * u_trail.y * 0.6;
    }
    return (head * 0.77 + halo * 0.30 + trail) * shimmer;
}

/** Sparks travelling forward along a string; along and across in scene px. */
float sparks(uint seedBase, float along, float across, float pace) {
    if (u_lookB.y <= 0.0) return 0.0;
    float drift = mix(0.62, 1.38, random01(seedBase ^ 0x5bd1e995u)) * pace;
    float track = (along - u_time * u_spark.w * drift) / u_spark.z;
    float cell = floor(track);
    float haloReach = max(u_spark.x * gPx * 1.28 + 0.65 * gPx, u_spark.y * gPx * 3.4);
    vec2 reach = vec2(haloReach, max(haloReach, u_trail.x));
    float s = sparkAt(cell, track, across, seedBase, reach);
    s = max(s, sparkAt(cell + 1.0, track, across, seedBase, reach));
    s = max(s, sparkAt(cell - 1.0, track, across, seedBase, reach));
    return s;
}

/** Light a surge packet puts at a point a given arc distance from its tap. */
float surgePacket(float arc, float age, uint seed) {
    float pace = mix(0.7, 1.25, random01(seed ^ 0x165667b1u));
    float t = max(age - random01(seed ^ 0xd3a2646cu) * 0.12, 0.0);
    float behind = t * ${SURGE_SPEED.toFixed(1)} * pace - arc;
    float head = exp(-behind * behind / 150.0) * step(0.0, t);
    float tail = behind > 0.0 ? exp(-behind / (130.0 + 150.0 * pace)) : 0.0;
    float life = exp(-age * 0.8) * (1.0 - smoothstep(2.4, ${SURGE_LIFE.toFixed(1)}, age));
    return (head * 2.0 + tail * 0.85) * life;
}

/** Sun weight round the limb; (1 − cos Δ) stands in for Δ²/2, no atan needed. */
float sunLit(float theta) {
    return 0.07 + exp(-(1.0 - cos(theta - u_sun.x)) / (u_sun.y * u_sun.y));
}

vec4 composite(vec4 base, vec4 over, float opacity) {
    float alpha = over.a * clamp(opacity, 0.0, 1.0);
    return vec4(mix(base.rgb, over.rgb, alpha), alpha + base.a * (1.0 - alpha));
}

void main() {
    vec2 p = vec2(gl_FragCoord.x, u_buf.y - gl_FragCoord.y) * (u_frame / u_buf);
    vec4 result = vec4(u_bg.rgb * u_bg.a, u_bg.a);

    // Placement: undo the offset, then the Tilt lean, then the Angle turn.
    vec2 q = p - 0.5 * u_frame - u_place.xy;
    float depthDen = u_tilt.y * u_tilt.z + q.y * u_tilt.x;
    float far = smoothstep(0.02, 0.14, depthDen / u_tilt.z);
    if (far <= 0.0) {
        fragColor = result.a > 0.0 ? vec4(result.rgb / result.a, result.a) : vec4(0.0);
        return;
    }
    float leanY = q.y * u_tilt.z / depthDen;
    float lean = u_tilt.z / (u_tilt.z - leanY * u_tilt.x);
    vec2 plane = vec2(q.x / lean, leanY);
    vec2 c = vec2(u_place.z * plane.x + u_place.w * plane.y, -u_place.w * plane.x + u_place.z * plane.y);
    vec2 s = c / u_unit + 0.5 * u_resolution; // scene px

    gPx = 1.0 / (u_unit * lean);
    gDev = gPx / u_density;
    gLineW = (u_lineWidth < 0.9 ? u_lineWidth * 0.5 + 0.55 : u_lineWidth + 0.05) * gPx;

    vec2 rel = s - u_planet.xy;
    float R = u_planet.z;
    float d = length(rel);
    float edge = d - R; // signed distance to the limb, scene px
    float glowW = u_glowWidth * gPx;
    // Share of this device pixel that lies outside the planet. Pixels on the
    // limb get both sides, blended by it, so the edge is smooth instead of
    // stepping between corona and strings pixel by pixel.
    float outsideCov = clamp(edge / gDev + 0.5, 0.0, 1.0);
    float reveal = clamp(u_reveal, 0.0, 1.0);

    // Hover: a soft pool of light under the cursor.
    vec2 toMouse = s - u_mouse.xy;
    float hover = exp(-dot(toMouse, toMouse) / (u_mouse.w * u_mouse.w)) * u_mouse.z;

    // ── Dust, hidden behind the planet ──────────────────────────────────
    float mote = 0.0;
    if (u_lookB.z > 0.0 && edge > 0.0) {
        vec2 sc = (s + u_dustShift) / gPx;
        vec2 cell = floor(sc / 26.0);
        uint seed = uint(int(cell.x)) * 0x9e3779b9u ^ uint(int(cell.y)) * 0x85ebca6bu ^ 0x27d4eb2fu;
        if (random01(seed) < u_lookB.z * 0.32) {
            vec2 at = (cell + 0.2 + 0.6 * vec2(random01(seed ^ 0x68e31da4u), random01(seed ^ 0xb5297a4du))) * 26.0;
            float size = mix(0.35, 0.9, random01(seed ^ 0x1b873593u));
            float dd = length(sc - at);
            float aa = 0.5 / u_density;
            float speck = 1.0 - smoothstep(max(0.0, size - aa), size + aa, dd);
            float tw = 0.5 + 0.5 * sin(u_dust.y * mix(0.6, 1.7, random01(seed ^ 0xcc9e2d51u)) + random01(seed ^ 0x3c6ef372u) * 6.2831853);
            mote = (speck + exp(-dd * dd / 5.0) * 0.15) * mix(0.15, 1.0, tw * tw) * mix(0.25, 0.7, random01(seed ^ 0x9e3779b1u));
            mote *= smoothstep(0.0, 12.0, edge);
        }
    }
    result = composite(result, u_sparkColor, mote * far);

    float sunSide = 0.0; // how much this point faces the sun, round the limb
    {
        float phi = atan(rel.y, rel.x);
        sunSide = sunLit(phi);
    }

    // ── Atmosphere hugging the limb ─────────────────────────────────────
    float atmos = 0.0;
    if (u_lookB.x > 0.0) {
        float outside = max(edge, 0.0);
        float inside = max(-edge, 0.0);
        float halo = exp(-outside / 22.0) * 0.55 + exp(-outside / 90.0) * 0.18;
        float rim = exp(-inside / 10.0) * 0.6;
        atmos = mix(rim, halo, outsideCov) * (0.25 + 0.75 * min(sunSide, 1.0)) * u_lookB.x;
        atmos *= smoothstep(0.2, 1.0, reveal);
    }

    // ── Corona: rays tangent to the limb ────────────────────────────────
    float rayLine = 0.0;
    float rayGlow = 0.0;
    float raySun = 0.0;
    float raySpark = 0.0;
    vec2 raySurge = vec2(0.0);
    if (outsideCov > 0.0 && u_lookA.z > 0.0) {
        float phi = atan(rel.y, rel.x);
        float alpha = acos(clamp(R / d, -1.0, 1.0));
        float rayStep = 6.2831853 / u_rays.x;
        float reach = u_rays.y * (0.15 + 0.85 * reveal);
        for (int side = 0; side < 2; side++) {
            float theta = side == 0 ? phi + alpha : phi - alpha;
            float k0 = floor(theta / rayStep);
            float pairLine = 0.0;
            float meanLine = 0.0;
            float spacing = 0.0;
            for (int j = 0; j < 2; j++) {
                float k = k0 + float(j);
                float th = k * rayStep;
                float along = d * sin(phi - th);
                float dist = abs(d * cos(phi - th) - R);
                // Rays the sun lights carry far; the rest stay a short fringe
                // on the limb, so the sky never turns into a lattice.
                float lit = sunLit(th) - 0.07;
                float fade = exp(-abs(along) / (reach * (0.12 + 0.88 * lit)));
                lit = 0.035 + lit;
                float w = lit * fade;
                float cov = hairline(dist);
                pairLine += cov * w;
                meanLine += w * 0.5;
                spacing = rayStep * abs(along);
                float gs = dist / glowW;
                rayGlow = max(rayGlow, exp(-gs * gs) * w);
                float sunCore = lit - 0.035;
                raySun = max(raySun, cov * sunCore * sunCore * fade);
                uint kid = uint(int(mod(k, u_rays.x)));
                uint seed = (kid + 11u) * 0x85ebca6bu;
                if (w > 0.03 && dist < u_spark.y * gPx * 2.2 + u_spark.x * gPx * 1.3) {
                    raySpark = max(raySpark, sparks(seed, abs(along), dist, 1.0) * w);
                }
                for (int i = 0; i < 4; i++) {
                    if (float(i) >= u_tapCount) break;
                    vec4 tap = u_tapPos[i];
                    if (tap.w > 0.5) continue;
                    float td = length(tap.xy);
                    float tphi = atan(tap.y, tap.x);
                    float tapDist = abs(td * cos(tphi - th) - R);
                    float gate = exp(-tapDist * tapDist / 3600.0);
                    if (gate < 0.02) continue;
                    float tapAlong = td * sin(tphi - th);
                    float light = surgePacket(abs(along - tapAlong), tap.z, seed ^ (uint(i) + 3u) * 0x27d4eb2fu) * gate;
                    float spread = dist / (3.0 * gPx);
                    light *= cov * 0.9 + exp(-1.4 * spread * spread) * 0.45;
                    if (random01(seed ^ uint(i) * 0x632be5abu) < 0.5) raySurge.x = max(raySurge.x, light);
                    else raySurge.y = max(raySurge.y, light);
                }
            }
            // Where rays crowd under ~2.5 device px (near the limb), show the
            // light they carry on average instead of beating against the grid.
            float spacingDev = spacing / gDev;
            float mean = meanLine * 2.0 * min(1.0, (gLineW / gDev) / max(spacingDev, 1e-3));
            rayLine = max(rayLine, mix(min(pairLine, 1.0), min(mean, 1.0), 1.0 - smoothstep(1.2, 2.6, spacingDev)));
        }
        float show = smoothstep(0.1, 0.7, reveal) * outsideCov;
        rayLine *= u_lookA.z * show;
        rayGlow *= u_lookA.z * show;
        raySun *= show;
        raySpark *= show;
        raySurge *= outsideCov;
    }

    // ── Planet: strings woven round the sphere ──────────────────────────
    float body = 0.0;
    float frontLine = 0.0;
    float backLine = 0.0;
    float frontGlow = 0.0;
    float frontSun = 0.0;
    float frontSpark = 0.0;
    vec2 frontSurge = vec2(0.0);
    if (outsideCov < 1.0) {
        body = 1.0 - outsideCov;
        vec2 qn = rel / R;
        float z = sqrt(max(1.0 - dot(qn, qn), 0.0004));
        vec3 nf = vec3(qn, z);
        vec3 nb = vec3(qn, -z);

        // Sunlight: the lit crescent on the near side; the far side faces
        // the sun, so its strings glow through.
        float ambient = u_lookB.w;
        float litF = ambient + (1.0 - ambient) * smoothstep(-0.15, 0.75, dot(nf, u_sunDir));
        float rimF = pow(1.0 - z, 2.5) * min(sunSide, 1.0);
        float bright = min(litF + rimF * 0.8, 1.4);
        float litB = ambient + (1.0 - ambient) * smoothstep(-0.3, 0.8, dot(nb, u_sunDir));
        // Sparks reach this far across a string (their trail runs along it).
        float sparkReach = u_spark.y * gPx * 2.2 + u_spark.x * gPx * 1.3;
        float weave = reveal * 6.2831853 * 1.08;

        for (int k = 0; k < ${MAX_STRINGS}; k++) {
            if (float(k) >= u_circleCount) break;
            // Seen head-on, a great circle is an ellipse: semi-major R across
            // n.xy, semi-minor R·|n.z| along it. Measuring to that ellipse is
            // exact all the way to the limb, where a linear estimate on the
            // sphere breaks the strings into dots. The near half is the side
            // where v·sign(n.z) < 0; off its own side, a half is at least the
            // distance to the major axis away, which keeps an edge-on string
            // (both halves on one line) drawn whole by its near half.
            vec3 n = texelFetch(u_circles, ivec2(k, 0), 0).xyz;
            float nxy = length(n.xy);
            vec2 minorDir = nxy > 1e-5 ? n.xy / nxy : vec2(0.0, 1.0);
            float minorR = max(abs(n.z), 1e-3);
            float across = dot(qn, minorDir);
            float u = dot(qn, vec2(-minorDir.y, minorDir.x));
            float v = across / minorR;
            float ellipse = u * u + v * v - 1.0;
            float dE = abs(ellipse) * R * 0.5 * inversesqrt(max(u * u + v * v / (minorR * minorR), 1e-10));
            float dAxis = abs(across) * R;
            float side = v * (n.z < 0.0 ? -1.0 : 1.0);
            float dOff = length(vec2(dE, dAxis));
            float df = side <= 0.0 ? dE : dOff;
            float db = side >= 0.0 ? dE : dOff;
            float cf = hairline(df);
            float cb = hairline(db);
            float gs = df / glowW;
            float gf = exp(-gs * gs);
            bool busy = u_tapCount > 0.0 || u_reveal < 1.0;
            if (!busy && df >= max(sparkReach, 3.0 * glowW)) {
                backLine += cb;
                continue;
            }
            vec3 b = texelFetch(u_circles, ivec2(k, 1), 0).xyz;
            vec3 cc = texelFetch(u_circles, ivec2(k, 2), 0).xyz;
            uint seed = (uint(k) + 1u) * 0x85ebca6bu;
            float start = random01(seed ^ 0x2b98d61fu) * 6.2831853;
            float af = atan(dot(nf, b), dot(nf, cc));
            float ab = atan(dot(nb, b), dot(nb, cc));
            // Rise: each string weaves in from its own starting point.
            float wf = 1.0;
            float wb = 1.0;
            if (u_reveal < 1.0) {
                wf = smoothstep(0.0, 0.35, weave - mod(af - start, 6.2831853));
                wb = smoothstep(0.0, 0.35, weave - mod(ab - start, 6.2831853));
            }
            frontLine += cf * wf;
            backLine += cb * wb;
            frontGlow = max(frontGlow, gf * wf);
            float dir = random01(seed ^ 0x458a31b7u) < 0.5 ? -1.0 : 1.0;
            if (df < sparkReach) frontSpark = max(frontSpark, sparks(seed, af * R * dir, df, 1.0) * wf);
            for (int i = 0; i < 4; i++) {
                if (float(i) >= u_tapCount) break;
                vec4 tap = u_tapPos[i];
                if (tap.w < 0.5) continue;
                vec3 tp = u_tapDir[i].xyz;
                // Light the strings nearest the tap, wherever it lands.
                float off = max(abs(dot(tp, n)) * R - u_tapDir[i].w, 0.0);
                float gate = exp(-off * off / 4200.0);
                if (gate < 0.02) continue;
                float at = atan(dot(tp, b), dot(tp, cc));
                uint ts = seed ^ (uint(i) + 3u) * 0x27d4eb2fu;
                float spread = df / (3.0 * gPx);
                float lightF = surgePacket(abs(wrapAngle(af - at)) * R, tap.z, ts) * gate * (cf * 1.2 + exp(-1.2 * spread * spread) * 0.6);
                float lightB = surgePacket(abs(wrapAngle(ab - at)) * R, tap.z, ts) * gate * cb * 0.6;
                float light = max(lightF, lightB);
                if (random01(seed ^ uint(i) * 0x632be5abu) < 0.5) frontSurge.x = max(frontSurge.x, light);
                else frontSurge.y = max(frontSurge.y, light);
            }
        }
        float inside = 1.0 - outsideCov;
        frontLine = min(frontLine, 1.0) * bright * u_lookA.x * inside;
        frontSun = frontLine * smoothstep(0.55, 1.2, bright);
        backLine = min(backLine, 1.0) * litB * u_lookA.y * inside;
        frontGlow *= bright * u_lookA.x * 0.45 * inside;
        frontSpark *= mix(0.5, 1.0, min(bright, 1.0)) * inside;
        frontSurge *= inside;
        body *= smoothstep(0.0, 0.35, reveal) * far;
    }

    // ── Sun glare and its streak, behind the limb ───────────────────────
    float glare = 0.0;
    if (u_lookA.w > 0.0) {
        vec2 sunAt = u_planet.xy + R * vec2(cos(u_sun.x), sin(u_sun.x));
        vec2 ds = s - sunAt;
        float g = length(ds);
        float core = exp(-g * g / (2.0 * 30.0 * 30.0)) * 1.0 + exp(-g / 190.0) * 0.32;
        // Thin horizontal streak through the sun, crisp in the middle.
        vec2 tangent = vec2(-sin(u_sun.x), cos(u_sun.x));
        float acrossS = abs(ds.y) / max(gDev * 1.4, 1e-3);
        float streak = exp(-acrossS * acrossS) * exp(-abs(ds.x) / 520.0) * 0.45;
        float occlude = edge > 0.0 ? 1.0 : exp(edge / 5.0);
        glare = (core * occlude + streak * smoothstep(0.0, 6.0, edge)) * u_lookA.w * smoothstep(0.3, 1.0, reveal);
    }

    float hide = far;
    result = composite(result, vec4(u_glowColor.rgb, 1.0), atmos * u_glowColor.a * 1.8 * hide);
    result = composite(result, u_glowColor, rayGlow * 0.6 * hide);
    result = composite(result, u_coronaColor, rayLine * hide);
    result = composite(result, u_sunColor, (raySun * 0.85 + hover * rayLine * 0.6) * u_lookA.z * hide);
    result = composite(result, u_body, body);
    result = composite(result, u_coronaColor, backLine * 0.8 * hide);
    result = composite(result, u_glowColor, frontGlow * hide);
    result = composite(result, u_stringColor, frontLine * hide);
    result = composite(result, u_sunColor, (frontSun * 0.7 + hover * frontLine * 0.9) * hide);
    result = composite(result, u_sparkColor, max(frontSpark, raySpark) * hide);
    result = composite(result, u_surgeA, max(frontSurge.x, raySurge.x) * hide);
    result = composite(result, u_surgeB, max(frontSurge.y, raySurge.y) * hide);
    result = composite(result, u_sunColor, glare * hide);
    fragColor = result.a > 0.0 ? vec4(result.rgb / result.a, result.a) : vec4(0.0);
}
`

const UNIFORMS = [
    "u_frame", "u_density", "u_buf", "u_place", "u_tilt", "u_unit", "u_resolution", "u_time",
    "u_planet", "u_sun", "u_sunDir", "u_lineWidth", "u_circles", "u_circleCount", "u_rays",
    "u_lookA", "u_lookB", "u_glowWidth",
    "u_bg", "u_body", "u_stringColor", "u_coronaColor", "u_sunColor", "u_glowColor", "u_sparkColor",
    "u_surgeA", "u_surgeB",
    "u_spark", "u_trail", "u_mouse", "u_reveal", "u_tapPos", "u_tapDir", "u_tapCount", "u_dust", "u_dustShift",
] as const
type UniformName = (typeof UNIFORMS)[number]

type RGBA = [number, number, number, number]
const colorCache = new Map<string, RGBA>()
let colorCtx: CanvasRenderingContext2D | null = null

/** Parse any CSS colour (hex, rgb[a], hsl, var(--x, fallback)) to straight sRGB 0–1. */
function parseColor(input: string | undefined, fallback: string): RGBA {
    let s = (input ?? "").trim() || fallback
    const key = s
    const hit = colorCache.get(key)
    if (hit) return hit
    for (let i = 0; i < 4 && s.startsWith("var("); i++) {
        const comma = s.indexOf(",")
        s = comma < 0 ? fallback : s.slice(comma + 1, s.lastIndexOf(")")).trim()
    }
    let out: RGBA | null = null
    const hex = /^#([0-9a-f]{3,8})$/i.exec(s)
    if (hex) {
        let h = hex[1]
        if (h.length === 3 || h.length === 4) h = h.split("").map((ch) => ch + ch).join("")
        if (h.length === 6 || h.length === 8) {
            out = [
                parseInt(h.slice(0, 2), 16) / 255,
                parseInt(h.slice(2, 4), 16) / 255,
                parseInt(h.slice(4, 6), 16) / 255,
                h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1,
            ]
        }
    }
    if (!out) {
        const m = /^rgba?\(\s*([\d.]+)%?[\s,]+([\d.]+)%?[\s,]+([\d.]+)%?(?:[\s,/]+([\d.]+)(%?))?\s*\)$/i.exec(s)
        if (m) {
            const a = m[4] === undefined ? 1 : m[5] ? +m[4] / 100 : +m[4]
            out = [+m[1] / 255, +m[2] / 255, +m[3] / 255, clamp(a, 0, 1)]
        }
    }
    if (!out && typeof document !== "undefined") {
        colorCtx = colorCtx ?? document.createElement("canvas").getContext("2d")
        if (colorCtx) {
            colorCtx.fillStyle = "#000"
            colorCtx.fillStyle = s
            const norm = String(colorCtx.fillStyle)
            if (norm !== s && norm !== key) out = parseColor(norm, fallback)
        }
    }
    if (!out) out = s === fallback ? [0, 0, 0, 1] : parseColor(fallback, fallback)
    colorCache.set(key, out)
    return out
}

function clamp(v: number, lo: number, hi: number): number {
    return v < lo ? lo : v > hi ? hi : v
}
const num = (v: unknown, d: number) => (typeof v === "number" && Number.isFinite(v) ? v : d)
const DEG = Math.PI / 180

/**
 * Great-circle strings spread evenly over the sphere: their normals sit on a
 * Fibonacci spiral over one hemisphere (n and −n are the same circle).
 * Texture rows: normal, then two unit vectors spanning the circle.
 */
function buildCircles(count: number) {
    const out = new Float32Array(MAX_STRINGS * 3 * 4)
    const golden = Math.PI * (3 - Math.sqrt(5))
    for (let i = 0; i < count; i++) {
        const z = 1 - (i + 0.5) / count
        const r = Math.sqrt(Math.max(0, 1 - z * z))
        const a = i * golden
        const nx = r * Math.cos(a)
        const ny = z
        const nz = r * Math.sin(a)
        // b = normalize(n × ref), c = n × b
        const rx = Math.abs(ny) < 0.9 ? 0 : 1
        const ry = Math.abs(ny) < 0.9 ? 1 : 0
        let bx = ny * 0 - nz * ry
        let by = nz * rx - nx * 0
        let bz = nx * ry - ny * rx
        const bl = Math.hypot(bx, by, bz) || 1
        bx /= bl
        by /= bl
        bz /= bl
        const cx = ny * bz - nz * by
        const cy = nz * bx - nx * bz
        const cz = nx * by - ny * bx
        const row = MAX_STRINGS * 4
        out.set([nx, ny, nz, 0], i * 4)
        out.set([bx, by, bz, 0], row + i * 4)
        out.set([cx, cy, cz, 0], row * 2 + i * 4)
    }
    return out
}

interface Settings {
    colors: Record<'strings' | 'corona' | 'sun' | 'glow' | 'planet' | 'sparks' | 'surgeA' | 'surgeB', RGBA>
    background: RGBA
    planet: { strings: number; rays: number; sunAngle: number }
    lineWidth: number
    scale: number
    look: { strings: number; backStrings: number; corona: number; glare: number; atmosphere: number; sparks: number; dust: number }
    placement: { x: number; y: number; angle: number; tilt: number }
    rise: boolean
    riseDuration: number
    pointer: { hover: number; lightFollow: number; spin: number; surge: boolean }
    speed: number
    advanced: {
        rayReach: number
        sunWidth: number
        glowWidth: number
        ambient: number
        axisTilt: number
        sparkSize: number
        sparkBloom: number
        sparkSpacing: number
        sparkSpeed: number
        trailLength: number
        trailGlow: number
        shimmer: number
        riseDelay: number
        pixelRatio: number
    }
}

export type StringPlanetProps = Omit<React.ComponentProps<'div'>, 'color'> & {
    /** Colour behind the planet. */
    background?: string
    /** Colour of the strings. */
    stringColor?: string
    /** Colour of the corona rays. */
    coronaColor?: string
    /** Colour of sunlight: the glare and the lit side. */
    sunColor?: string
    /** Atmosphere and the soft glow around strings. The alpha sets the strength. */
    glowColor?: string
    /** Colour of the planet's body behind the strings. */
    planetColor?: string
    /** Colour of the sparks and the dust. */
    sparkColor?: string
    /** First colour of the light a click sends out. */
    surgeColorA?: string
    /** Second colour of the light a click sends out. */
    surgeColorB?: string
    /** How many great-circle strings wrap the planet, up to 64. */
    stringCount?: number
    /** How many rays make up the corona. */
    rayCount?: number
    /** Where the sun sits on the edge when the pointer is away, in degrees. Negative is up. */
    sunAngle?: number
    /** Thickness of a string in CSS pixels. */
    lineWidth?: number
    /** Size of the planet and corona, in percent. */
    scale?: number
    /** Brightness of the near-side strings, from 0 to 100. */
    stringBrightness?: number
    /** How much of the far side shows through, from 0 to 100. */
    backStrings?: number
    /** Brightness of the corona rays, from 0 to 100. */
    coronaBrightness?: number
    /** Strength of the sun's glare and streak, from 0 to 100. */
    glare?: number
    /** Light hugging the planet's edge, from 0 to 100. */
    atmosphere?: number
    /** Share of the strings that carry a riding spark, from 0 to 100. */
    sparks?: number
    /** Faint dust drifting behind the planet, from 0 to 100. */
    dust?: number
    /** Move the whole picture sideways, in percent of the width. */
    offsetX?: number
    /** Move the whole picture up or down, in percent of the height. */
    offsetY?: number
    /** Turn the whole picture, in degrees. */
    angle?: number
    /** Lean the whole picture back in perspective, in degrees. */
    tilt?: number
    /** How strongly the strings near the pointer light up, from 0 to 10. */
    hover?: number
    /** How far the sun follows the pointer round the edge, from 0 to 10. 0 keeps it fixed. */
    lightFollow?: number
    /** Drag-to-spin strength and how far the planet turns toward the pointer, from 0 to 10. */
    spin?: number
    /** Let a click send light round the strings. */
    surge?: boolean
    /** Pace of the idle spin and the sparks, from 0 to 10. 5 is normal. */
    speed?: number
    /** Let the planet rise and its strings weave in when it appears. */
    rise?: boolean
    /** How long the rise takes, in seconds. */
    riseDuration?: number
    /** Pause before the rise starts, in seconds. */
    riseDelay?: number
    /** How far the sun's rays reach, in pixels of the 1440 by 800 layout. */
    rayReach?: number
    /** Width of the sun's glow along the edge, in degrees. */
    sunWidth?: number
    /** Width of the soft glow around each string, in pixels. */
    glowWidth?: number
    /** How much light the night side keeps, from 0 to 100. */
    ambient?: number
    /** Tilt of the planet's axis, in degrees. */
    axisTilt?: number
    /** Size of a spark, in pixels. */
    sparkSize?: number
    /** Size of the glow around a spark, in pixels. */
    sparkBloom?: number
    /** Distance between sparks along a string. */
    sparkSpacing?: number
    /** How fast sparks travel. */
    sparkSpeed?: number
    /** Length of the trail behind a spark. */
    trailLength?: number
    /** Brightness of the trail behind a spark, from 0 to 100. */
    trailGlow?: number
    /** How fast sparks twinkle, in hertz. */
    shimmer?: number
    /** Resolution scale, from 0.5 to 1. Lower is lighter on the GPU. */
    pixelRatio?: number
}

/** A cubic-bezier easing curve, as in CSS. */
const bezier = (x1: number, y1: number, x2: number, y2: number) => (x: number) => {
    let lo = 0
    let hi = 1
    let t = x
    for (let i = 0; i < 20; i++) {
        t = (lo + hi) / 2
        const cx = 3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t
        if (cx < x) lo = t
        else hi = t
    }
    return 3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t
}
const RISE_EASE = bezier(0.22, 1, 0.36, 1)

/** Run 0 → 1 over a duration after a delay, both in seconds; returns a function that stops it. */
function tween(duration: number, delay: number, onUpdate: (v: number) => void, onDone: VoidFunction): VoidFunction {
    let raf = 0
    const start = performance.now() + delay * 1000
    const tick = (now: number) => {
        const p = clamp((now - start) / (duration * 1000), 0, 1)
        onUpdate(RISE_EASE(p))
        if (p < 1) raf = requestAnimationFrame(tick)
        else onDone()
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
}

// ─── Fallback ────────────────────────────────────────────────────────────────

const rgba = (c: RGBA, a = 1) => `rgba(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)},${clamp(a * c[3], 0, 1)})`

/** Canvas 2D version for browsers without WebGL2: the same strings, corona, sun and atmosphere, without the sparks. */
function runFlat(canvas: HTMLCanvasElement, root: HTMLElement, live: { readonly current: Settings }): VoidFunction {
    const ctx = canvas.getContext('2d')
    if (!ctx) return () => undefined
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    let W = 1
    let H = 1
    let ratio = 1
    let raf = 0
    let last = 0
    let cost = 0
    let visible = true
    let yaw = 0
    let reveal = live.current.rise && !reduce ? 0 : 1
    let sun = live.current.planet.sunAngle * DEG
    let sunGoal = sun
    let count = 0
    let circles = new Float32Array(0)
    const start = performance.now() + live.current.advanced.riseDelay * 1000

    const draw = () => {
        const s = live.current
        const n = Math.round(clamp(s.planet.strings, 6, MAX_STRINGS))
        if (n !== count) {
            count = n
            circles = buildCircles(n)
        }
        const unit = Math.max(1e-3, Math.min(H, W / REF_ASPECT) / REF_H)
        const k = clamp(s.scale, 40, 160) / 100
        const cx = W / 2 + (PLANET_X - REF_W / 2) * k * unit + (clamp(s.placement.x, -50, 50) / 100) * W
        const cy = H / 2 + (PLANET_Y - REF_H / 2) * k * unit + (clamp(s.placement.y, -50, 50) / 100) * H + (1 - reveal) * RISE_DROP * unit
        const R = PLANET_R * k * unit
        const look = s.look
        const c = s.colors
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
        ctx.clearRect(0, 0, W, H)
        ctx.globalCompositeOperation = 'source-over'
        ctx.fillStyle = rgba(s.background)
        ctx.fillRect(0, 0, W, H)

        // Dust.
        if (look.dust > 0) {
            ctx.fillStyle = rgba(c.sparks, 0.5)
            const dots = Math.round(look.dust * 1.4)
            for (let i = 0; i < dots; i++) {
                const x = (((i * 9301 + 49297) % 233280) / 233280) * W
                const y = (((i * 7919 + 12345) % 233280) / 233280) * H
                if (Math.hypot(x - cx, y - cy) > R) ctx.fillRect(x, y, 1, 1)
            }
        }

        // Corona: straight rays laid tangent to the edge, longer on the sun's side.
        if (look.corona > 0) {
            const rays = Math.round(clamp(s.planet.rays, 24, 360))
            const reach = s.advanced.rayReach * k * unit * reveal
            const width = s.advanced.sunWidth * DEG
            ctx.lineWidth = Math.max(0.6, s.lineWidth)
            for (let i = 0; i < rays; i++) {
                const th = (i / rays) * Math.PI * 2
                const lit = Math.exp(-(1 - Math.cos(th - sun)) / (width * width))
                const length = reach * (0.12 + 0.88 * lit)
                const px = cx + R * Math.cos(th)
                const py = cy + R * Math.sin(th)
                const dx = -Math.sin(th)
                const dy = Math.cos(th)
                const g = ctx.createLinearGradient(px, py, px + dx * length, py + dy * length)
                const a = (look.corona / 100) * (0.12 + lit) * reveal
                g.addColorStop(0, rgba(c.corona, Math.min(a, 1)))
                g.addColorStop(1, rgba(c.corona, 0))
                ctx.strokeStyle = g
                ctx.beginPath()
                ctx.moveTo(px, py)
                ctx.lineTo(px + dx * length, py + dy * length)
                ctx.stroke()
            }
        }

        // Atmosphere.
        if (look.atmosphere > 0) {
            const glow = ctx.createRadialGradient(cx, cy, R * 0.94, cx, cy, R * 1.28)
            const a = (look.atmosphere / 100) * 0.9 * reveal
            glow.addColorStop(0, rgba(c.glow, a))
            glow.addColorStop(1, rgba(c.glow, 0))
            ctx.fillStyle = glow
            ctx.beginPath()
            ctx.arc(cx, cy, R * 1.28, 0, Math.PI * 2)
            ctx.fill()
        }

        // Body.
        ctx.fillStyle = rgba(c.planet, reveal)
        ctx.beginPath()
        ctx.arc(cx, cy, R, 0, Math.PI * 2)
        ctx.fill()

        // Strings: every great circle turned by the axis tilt and the spin.
        const tilt = clamp(s.advanced.axisTilt, -60, 60) * DEG
        const cosY = Math.cos(yaw)
        const sinY = Math.sin(yaw)
        const cosT = Math.cos(tilt)
        const sinT = Math.sin(tilt)
        const row = MAX_STRINGS * 4
        const turn = (x: number, y: number, z: number): [number, number, number] => {
            const x1 = cosY * x + sinY * z
            const z1 = -sinY * x + cosY * z
            return [cosT * x1 - sinT * y, sinT * x1 + cosT * y, z1]
        }
        const steps = 72
        ctx.lineJoin = 'round'
        for (const front of [false, true]) {
            const alpha = (front ? look.strings : look.backStrings * 0.8) / 100 * reveal
            if (alpha <= 0.005) continue
            ctx.strokeStyle = rgba(front ? c.strings : c.corona, alpha * (front ? 0.85 : 0.6))
            ctx.lineWidth = Math.max(0.5, s.lineWidth * (front ? 1 : 0.8))
            ctx.beginPath()
            for (let i = 0; i < n; i++) {
                const b = turn(circles[row + i * 4], circles[row + i * 4 + 1], circles[row + i * 4 + 2])
                const d = turn(circles[row * 2 + i * 4], circles[row * 2 + i * 4 + 1], circles[row * 2 + i * 4 + 2])
                let pen = false
                for (let j = 0; j <= steps; j++) {
                    const t = (j / steps) * Math.PI * 2
                    const x = Math.cos(t) * b[0] + Math.sin(t) * d[0]
                    const y = Math.cos(t) * b[1] + Math.sin(t) * d[1]
                    const z = Math.cos(t) * b[2] + Math.sin(t) * d[2]
                    if (z > 0 !== front) {
                        pen = false
                        continue
                    }
                    if (pen) ctx.lineTo(cx + x * R, cy + y * R)
                    else ctx.moveTo(cx + x * R, cy + y * R)
                    pen = true
                }
            }
            ctx.stroke()
        }

        // Day and night: shade the side facing away from the sun.
        const sx = Math.cos(sun)
        const sy = Math.sin(sun)
        const shade = ctx.createLinearGradient(cx + sx * R * 0.9, cy + sy * R * 0.9, cx - sx * R * 0.9, cy - sy * R * 0.9)
        const night = 1 - clamp(s.advanced.ambient, 0, 100) / 100
        shade.addColorStop(0, rgba(c.planet, 0))
        shade.addColorStop(0.45, rgba(c.planet, 0.2 * night))
        shade.addColorStop(1, rgba(c.planet, 0.86 * night))
        ctx.save()
        ctx.beginPath()
        ctx.arc(cx, cy, R, 0, Math.PI * 2)
        ctx.clip()
        ctx.fillStyle = shade
        ctx.fillRect(cx - R, cy - R, R * 2, R * 2)
        ctx.restore()

        // Sun glare.
        if (look.glare > 0) {
            const gx = cx + R * sx
            const gy = cy + R * sy
            const reachG = 190 * k * unit
            const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, reachG)
            const a = (look.glare / 100) * reveal
            g.addColorStop(0, rgba(c.sun, a))
            g.addColorStop(0.18, rgba(c.sun, a * 0.45))
            g.addColorStop(1, rgba(c.sun, 0))
            ctx.fillStyle = g
            ctx.fillRect(gx - reachG, gy - reachG, reachG * 2, reachG * 2)
        }
    }

    const frame = (now: number) => {
        raf = 0
        if (!visible || document.hidden) return
        if (last && now - last < Math.max(33, cost * 3) && !reduce) {
            raf = requestAnimationFrame(frame)
            return
        }
        const began = performance.now()
        const dt = last ? clamp((now - last) / 1000, 0, 0.05) : 0
        last = now
        const s = live.current
        if (!reduce) {
            yaw += SPIN_RATE * (clamp(s.speed, 0, 10) / 5) * dt
            const grow = s.rise ? RISE_EASE(clamp((performance.now() - start) / (Math.max(0.2, s.riseDuration) * 1000), 0, 1)) : 1
            reveal = grow
        } else reveal = 1
        const ds = Math.atan2(Math.sin(sunGoal - sun), Math.cos(sunGoal - sun))
        sun += ds * (1 - Math.exp(-dt / SUN_EASE))
        draw()
        cost = performance.now() - began
        if (!reduce) raf = requestAnimationFrame(frame)
    }

    const wake = () => {
        if (raf || !visible || document.hidden) return
        last = 0
        raf = requestAnimationFrame(frame)
    }

    const resize = () => {
        W = Math.max(1, root.clientWidth)
        H = Math.max(1, root.clientHeight)
        ratio = Math.min(window.devicePixelRatio || 1, 1.5)
        canvas.width = Math.round(W * ratio)
        canvas.height = Math.round(H * ratio)
        draw()
    }

    const onMove = (e: PointerEvent) => {
        const r = root.getBoundingClientRect()
        const x = e.clientX - r.left
        const y = e.clientY - r.top
        const s = live.current
        const base = clamp(s.planet.sunAngle, -180, 180) * DEG
        const follow = clamp(s.pointer.lightFollow, 0, 10) / 10
        if (x < 0 || y < 0 || x > r.width || y > r.height || follow === 0) {
            sunGoal = base
        } else {
            const unit = Math.max(1e-3, Math.min(H, W / REF_ASPECT) / REF_H)
            const k = clamp(s.scale, 40, 160) / 100
            const cx = W / 2 + (PLANET_X - REF_W / 2) * k * unit
            const cy = H / 2 + (PLANET_Y - REF_H / 2) * k * unit
            let a = Math.atan2(y - cy, x - cx)
            if (a > 0) a = a < Math.PI / 2 ? -0.08 : -Math.PI + 0.08
            a = clamp(a, -Math.PI + 0.08, -0.08)
            const d = Math.atan2(Math.sin(a - base), Math.cos(a - base))
            sunGoal = base + d * follow
        }
        wake()
    }

    const resizer = new ResizeObserver(resize)
    resizer.observe(root)
    const view = new IntersectionObserver((entries) => {
        visible = entries.some((entry) => entry.isIntersecting)
        wake()
    })
    view.observe(root)
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('visibilitychange', wake)
    resize()
    wake()
    return () => {
        cancelAnimationFrame(raf)
        resizer.disconnect()
        view.disconnect()
        window.removeEventListener('pointermove', onMove)
        document.removeEventListener('visibilitychange', wake)
    }
}

// ─── Component ───────────────────────────────────────────────────────────────

export function StringPlanet({
    background = '#06070b',
    stringColor = '#3fd0ff',
    coronaColor = '#7b6cff',
    sunColor = '#ffd3a1',
    glowColor = 'rgba(80, 120, 255, 0.35)',
    planetColor = '#090d18',
    sparkColor = '#e9fffa',
    surgeColorA = '#7df9ff',
    surgeColorB = '#ff8bd8',
    stringCount = 64,
    rayCount = 360,
    sunAngle = -118,
    lineWidth = 0.8,
    scale = 100,
    stringBrightness = 100,
    backStrings = 35,
    coronaBrightness = 0,
    glare = 0,
    atmosphere = 60,
    sparks = 30,
    dust = 35,
    offsetX = 0,
    offsetY = 0,
    angle = 0,
    tilt = 0,
    hover = 4,
    lightFollow = 6,
    spin = 5,
    surge = true,
    speed = 5,
    rise = true,
    riseDuration = 2.6,
    riseDelay = 0.15,
    rayReach = 520,
    sunWidth = 34,
    glowWidth = 7,
    ambient = 14,
    axisTilt = 23,
    sparkSize = 1.1,
    sparkBloom = 2.2,
    sparkSpacing = 160,
    sparkSpeed = 90,
    trailLength = 40,
    trailGlow = 70,
    shimmer = 1.1,
    pixelRatio = 1,
    className,
    style,
    children,
    ...props
}: StringPlanetProps) {
    const rootRef = useRef<HTMLDivElement>(null)
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const flatRef = useRef<HTMLCanvasElement>(null)
    const wakeRef = useRef<VoidFunction>(() => undefined)

    const settings = useMemo<Settings>(
        () => ({
            colors: {
                strings: parseColor(stringColor, '#3fd0ff'),
                corona: parseColor(coronaColor, '#7b6cff'),
                sun: parseColor(sunColor, '#ffd3a1'),
                glow: parseColor(glowColor, 'rgba(80, 120, 255, 0.35)'),
                planet: parseColor(planetColor, '#090d18'),
                sparks: parseColor(sparkColor, '#e9fffa'),
                surgeA: parseColor(surgeColorA, '#7df9ff'),
                surgeB: parseColor(surgeColorB, '#ff8bd8'),
            },
            background: parseColor(background, '#06070b'),
            planet: { strings: num(stringCount, 64), rays: num(rayCount, 360), sunAngle: num(sunAngle, -118) },
            lineWidth: num(lineWidth, 0.8),
            scale: num(scale, 100),
            look: {
                strings: num(stringBrightness, 100),
                backStrings: num(backStrings, 35),
                corona: num(coronaBrightness, 0),
                glare: num(glare, 0),
                atmosphere: num(atmosphere, 60),
                sparks: num(sparks, 30),
                dust: num(dust, 35),
            },
            placement: { x: num(offsetX, 0), y: num(offsetY, 0), angle: num(angle, 0), tilt: num(tilt, 0) },
            rise: rise !== false,
            riseDuration: num(riseDuration, 2.6),
            pointer: { hover: num(hover, 4), lightFollow: num(lightFollow, 6), spin: num(spin, 5), surge: surge !== false },
            speed: num(speed, 5),
            advanced: {
                rayReach: num(rayReach, 520),
                sunWidth: num(sunWidth, 34),
                glowWidth: num(glowWidth, 7),
                ambient: num(ambient, 14),
                axisTilt: num(axisTilt, 23),
                sparkSize: num(sparkSize, 1.1),
                sparkBloom: num(sparkBloom, 2.2),
                sparkSpacing: num(sparkSpacing, 160),
                sparkSpeed: num(sparkSpeed, 90),
                trailLength: num(trailLength, 40),
                trailGlow: num(trailGlow, 70),
                shimmer: num(shimmer, 1.1),
                riseDelay: num(riseDelay, 0.15),
                pixelRatio: num(pixelRatio, 1),
            },
        }),
        [background, stringColor, coronaColor, sunColor, glowColor, planetColor, sparkColor, surgeColorA, surgeColorB, stringCount, rayCount, sunAngle, lineWidth, scale, stringBrightness, backStrings, coronaBrightness, glare, atmosphere, sparks, dust, offsetX, offsetY, angle, tilt, hover, lightFollow, spin, surge, speed, rise, riseDuration, riseDelay, rayReach, sunWidth, glowWidth, ambient, axisTilt, sparkSize, sparkBloom, sparkSpacing, sparkSpeed, trailLength, trailGlow, shimmer, pixelRatio]
    )
    const settingsRef = useRef(settings)

    useEffect(() => {
        settingsRef.current = settings
        wakeRef.current()
    }, [settings])

    useEffect(() => {
        const root = rootRef.current
        const canvas = canvasRef.current
        if (!root || !canvas) return

        // ── GL state ────────────────────────────────────────────────────────
        let gl: WebGL2RenderingContext | null = null
        let prog: WebGLProgram | null = null
        const loc = {} as Record<UniformName, WebGLUniformLocation | null>
        const idx = {} as Record<UniformName, number>
        UNIFORMS.forEach((n, i) => (idx[n] = i * 4))
        const cache = new Float64Array(UNIFORMS.length * 4)
        let circleTex: WebGLTexture | null = null
        let circleCount = -1
        let circles = new Float32Array(0)
        const circlesView = new Float32Array(MAX_STRINGS * 3 * 4)
        let timerExt: { TIME_ELAPSED_EXT: number; GPU_DISJOINT_EXT: number } | null = null
        const queries: WebGLQuery[] = []
        const queryFree: WebGLQuery[] = []
        const queryLevel = new Map<WebGLQuery, number>()
        const tapPosData = new Float32Array(MAX_TAPS * 4)
        const tapDirData = new Float32Array(MAX_TAPS * 4)
        const rotData = new Float32Array(9)

        const f1 = (n: UniformName, a: number) => {
            const i = idx[n]
            if (cache[i] === a) return
            cache[i] = a
            gl!.uniform1f(loc[n], a)
        }
        const f2 = (n: UniformName, a: number, b: number) => {
            const i = idx[n]
            if (cache[i] === a && cache[i + 1] === b) return
            cache[i] = a
            cache[i + 1] = b
            gl!.uniform2f(loc[n], a, b)
        }
        const f3 = (n: UniformName, a: number, b: number, c: number) => {
            const i = idx[n]
            if (cache[i] === a && cache[i + 1] === b && cache[i + 2] === c) return
            cache[i] = a
            cache[i + 1] = b
            cache[i + 2] = c
            gl!.uniform3f(loc[n], a, b, c)
        }
        const f4 = (n: UniformName, a: number, b: number, c: number, d: number) => {
            const i = idx[n]
            if (cache[i] === a && cache[i + 1] === b && cache[i + 2] === c && cache[i + 3] === d) return
            cache[i] = a
            cache[i + 1] = b
            cache[i + 2] = c
            cache[i + 3] = d
            gl!.uniform4f(loc[n], a, b, c, d)
        }
        const col = (n: UniformName, c: RGBA) => f4(n, c[0], c[1], c[2], c[3])

        function initGL(): boolean {
            const g = canvas!.getContext("webgl2", {
                alpha: true,
                antialias: false,
                depth: false,
                stencil: false,
                premultipliedAlpha: false,
                preserveDrawingBuffer: false,
                powerPreference: "low-power",
            }) as WebGL2RenderingContext | null
            if (!g) return false
            const p = g.createProgram()
            if (!p) return false
            for (const [type, src] of [
                [g.VERTEX_SHADER, VERT],
                [g.FRAGMENT_SHADER, FRAG],
            ] as const) {
                const sh = g.createShader(type)
                if (!sh) return false
                g.shaderSource(sh, src)
                g.compileShader(sh)
                if (!g.getShaderParameter(sh, g.COMPILE_STATUS)) {
                    if (!g.isContextLost()) console.warn("StringPlanet: shader failed", g.getShaderInfoLog(sh))
                    return false
                }
                g.attachShader(p, sh)
                g.deleteShader(sh)
            }
            g.bindAttribLocation(p, 0, "position")
            g.linkProgram(p)
            if (!g.getProgramParameter(p, g.LINK_STATUS)) return false
            g.useProgram(p)
            for (const n of UNIFORMS) loc[n] = g.getUniformLocation(p, n)
            loc.u_tapPos = g.getUniformLocation(p, "u_tapPos[0]") ?? loc.u_tapPos
            loc.u_tapDir = g.getUniformLocation(p, "u_tapDir[0]") ?? loc.u_tapDir
            cache.fill(NaN)
            g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer())
            g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), g.STATIC_DRAW)
            g.enableVertexAttribArray(0)
            g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0)
            g.clearColor(0, 0, 0, 0)

            circleTex = g.createTexture()
            g.activeTexture(g.TEXTURE0)
            g.bindTexture(g.TEXTURE_2D, circleTex)
            g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.NEAREST)
            g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.NEAREST)
            g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE)
            g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE)
            g.uniform1i(loc.u_circles, 0)
            circleCount = -1

            timerExt = g.getExtension("EXT_disjoint_timer_query_webgl2") as typeof timerExt
            queries.length = 0
            queryFree.length = 0
            queryLevel.clear()
            gl = g
            prog = p
            return true
        }

        /** Rebuild the string table only when the string count changes. */
        function syncCircles() {
            const n = Math.round(clamp(settingsRef.current.planet.strings, 6, MAX_STRINGS))
            if (n === circleCount || !gl) return
            circleCount = n
            circles = buildCircles(n)
            gl.activeTexture(gl.TEXTURE0)
            gl.bindTexture(gl.TEXTURE_2D, circleTex)
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, MAX_STRINGS, 3, 0, gl.RGBA, gl.FLOAT, null)
        }

        /** Planet-frame vector → view space (the transpose of the view → planet turn). */
        function toView(x: number, y: number, z: number, out: Float32Array, at: number) {
            out[at] = rotData[0] * x + rotData[1] * y + rotData[2] * z
            out[at + 1] = rotData[3] * x + rotData[4] * y + rotData[5] * z
            out[at + 2] = rotData[6] * x + rotData[7] * y + rotData[8] * z
        }

        /** Turn the string table with the planet: 3 × N vectors on the CPU, not per pixel. */
        function uploadCircles() {
            const g = gl!
            const row = MAX_STRINGS * 4
            for (let r = 0; r < 3; r++) {
                for (let i = 0; i < circleCount; i++) {
                    const o = r * row + i * 4
                    toView(circles[o], circles[o + 1], circles[o + 2], circlesView, o)
                }
            }
            g.activeTexture(g.TEXTURE0)
            g.bindTexture(g.TEXTURE_2D, circleTex)
            g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, MAX_STRINGS, 3, g.RGBA, g.FLOAT, circlesView)
        }

        // ── Size ────────────────────────────────────────────────────────────
        let W = 0
        let H = 0
        let shown = 1
        let bufW = 0
        let bufH = 0
        let level = 0

        function bufferScale(): number {
            const dpr = Math.min(window.devicePixelRatio || 1, 2)
            const pr = clamp(settingsRef.current.advanced.pixelRatio, 0.5, 1)
            const want = dpr * pr * shown
            const k = Math.min(want, Math.sqrt(PIXEL_BUDGET / Math.max(1, W * H))) * LADDER[level]
            // Never below one device px per CSS px: the strings are hairlines.
            return Math.max(k, Math.min(want, 1))
        }

        function applySize() {
            if (!gl || !W || !H) return
            const k = bufferScale()
            const w = Math.max(1, Math.round(W * k))
            const h = Math.max(1, Math.round(H * k))
            if (w === bufW && h === bufH) return
            bufW = w
            bufH = h
            canvas!.width = w
            canvas!.height = h
        }

        function measureShown(rect: DOMRectReadOnly | DOMRect) {
            if (!W) return
            const s = clamp(rect.width / W, 1, 2)
            if (Math.abs(s - shown) / shown > 0.05) {
                shown = s
                requestDraw()
            }
        }

        // ── Frame → composition map (shared by the shader and the pointer) ──
        let unit = 1
        let offX = 0
        let offY = 0
        let cosA = 1
        let sinA = 0
        let sinT = 0
        let cosT = 1
        let dist = 1

        function updateMap() {
            const pl = settingsRef.current.placement
            const S = Math.min(H, W / REF_ASPECT)
            unit = Math.max(1e-3, S / REF_H)
            offX = (clamp(num(pl.x, 0), -50, 50) / 100) * W
            offY = (clamp(num(pl.y, 0), -50, 50) / 100) * H
            const a = clamp(num(pl.angle, 0), -180, 180) * DEG
            cosA = Math.cos(a)
            sinA = Math.sin(a)
            const t = clamp(num(pl.tilt, 0), -70, 70) * DEG
            sinT = Math.sin(t)
            cosT = Math.cos(t)
            dist = TILT_DISTANCE * Math.max(W, H, 1)
        }

        /** Frame CSS px → scene px; false if behind the tilt horizon. */
        const mapped = { x: 0, y: 0 }
        function toScene(fx: number, fy: number): boolean {
            const qx = fx - 0.5 * W - offX
            const qy = fy - 0.5 * H - offY
            const den = cosT * dist + qy * sinT
            if (den <= dist * 0.02) return false
            const y = (qy * dist) / den
            const lean = dist / (dist - y * sinT)
            const x = qx / lean
            mapped.x = (cosA * x + sinA * y) / unit + 0.5 * REF_W
            mapped.y = (-sinA * x + cosA * y) / unit + 0.5 * REF_H
            return true
        }

        // ── Planet state ────────────────────────────────────────────────────
        let clock = 0
        let reveal = 1
        let revealing = false
        let revealStop: VoidFunction | null = null
        let hover = 0
        let mouseX = -1e5
        let mouseY = -1e5
        let sunAngle = -118 * DEG
        let yaw = 0 // spin about the planet's axis
        let yawVel = 0 // drag momentum, rad/s
        let pitch = 0
        let turnX = 0 // eased turn toward the cursor
        let turnY = 0
        let motion = 0
        let cx = PLANET_X
        let cy = PLANET_Y
        let radius = PLANET_R
        const ptr = { x: 0, y: 0, inside: false }
        const drag = { active: false, moving: false, x: 0, y: 0, startX: 0, startY: 0, startT: 0, onPlanet: false }
        const taps = new Float64Array(MAX_TAPS * 9) // pos x, y, age, onPlanet, dir x, y, z, alive, nearest string
        let tapNext = 0
        const pendingTaps: number[] = []

        function updatePlanet() {
            const st = settingsRef.current
            const k = clamp(st.scale, 40, 160) / 100
            cx = REF_W * 0.5 + (PLANET_X - REF_W * 0.5) * k
            cy = REF_H * 0.5 + (PLANET_Y - REF_H * 0.5) * k + (1 - reveal) * RISE_DROP
            radius = PLANET_R * k
        }

        /** View → planet rotation: undo pitch, then the axis tilt, then the spin. */
        function updateRotation() {
            const st = settingsRef.current
            const tilt = clamp(st.advanced.axisTilt, -60, 60) * DEG
            const a = -(yaw + turnX)
            const b = -tilt
            const p = -(pitch + turnY)
            const ca = Math.cos(a), sa = Math.sin(a)
            const cb = Math.cos(b), sb = Math.sin(b)
            const cp = Math.cos(p), sp = Math.sin(p)
            // Ry(a) · Rz(b) · Rx(p)
            const m00 = ca * cb, m01 = -ca * sb * cp + sa * sp, m02 = ca * sb * sp + sa * cp
            const m10 = sb, m11 = cb * cp, m12 = -cb * sp
            const m20 = -sa * cb, m21 = sa * sb * cp + ca * sp, m22 = -sa * sb * sp + ca * cp
            // Column-major for uniformMatrix3fv.
            rotData[0] = m00; rotData[1] = m10; rotData[2] = m20
            rotData[3] = m01; rotData[4] = m11; rotData[5] = m21
            rotData[6] = m02; rotData[7] = m12; rotData[8] = m22
        }

        /** A tap at frame px: a surge on the planet (planet-frame point) or along the rays. */
        function addTap(fx: number, fy: number) {
            if (!toScene(fx, fy)) return
            const rx = mapped.x - cx
            const ry = mapped.y - cy
            const s = tapNext
            tapNext = (tapNext + 1) % MAX_TAPS
            const o = s * 9
            taps[o] = rx
            taps[o + 1] = ry
            taps[o + 2] = 0
            taps[o + 7] = 1
            const qx = rx / radius
            const qy = ry / radius
            const r2 = qx * qx + qy * qy
            if (r2 < 1) {
                const qz = Math.sqrt(1 - r2)
                taps[o + 3] = 1
                // Same rotation as the shader: planet point = M · view point.
                taps[o + 4] = rotData[0] * qx + rotData[3] * qy + rotData[6] * qz
                taps[o + 5] = rotData[1] * qx + rotData[4] * qy + rotData[7] * qz
                taps[o + 6] = rotData[2] * qx + rotData[5] * qy + rotData[8] * qz
                // Distance (scene px) from the tap to its nearest string.
                let best = Infinity
                for (let i = 0; i < circleCount; i++) {
                    const off = Math.abs(taps[o + 4] * circles[i * 4] + taps[o + 5] * circles[i * 4 + 1] + taps[o + 6] * circles[i * 4 + 2])
                    if (off < best) best = off
                }
                taps[o + 8] = Number.isFinite(best) ? best * radius : 0
            } else {
                taps[o + 3] = 0
            }
        }

        function step(dt: number) {
            const st = settingsRef.current
            const pt = st.pointer
            const pace = clamp(st.speed, 0, 10) / 5
            if (!reduced) clock += dt * pace
            updatePlanet()
            let moved = 0

            const live = ptr.inside && !reduced
            let px = 0
            let py = 0
            const onScene = live && toScene(ptr.x, ptr.y)
            if (onScene) {
                px = mapped.x
                py = mapped.y
                mouseX = px
                mouseY = py
            }

            // Hover pool.
            const wantHover = onScene && pt.hover > 0 ? 1 : 0
            const h0 = hover
            hover += (wantHover - hover) * (1 - Math.exp(-dt / HOVER_EASE))
            if (Math.abs(wantHover - hover) < 1e-3) hover = wantHover
            moved = Math.max(moved, Math.abs(hover - h0))

            // Sun: follows the cursor round the upper limb.
            const base = clamp(st.planet.sunAngle, -180, 180) * DEG
            let target = base
            const follow = clamp(pt.lightFollow, 0, 10) / 10
            if (onScene && follow > 0) {
                let a = Math.atan2(py - cy, px - cx)
                if (a > 0) a = a < Math.PI / 2 ? -0.08 : -Math.PI + 0.08 // keep it on the upper limb
                a = clamp(a, -Math.PI + 0.08, -0.08)
                let d = a - base
                d = Math.atan2(Math.sin(d), Math.cos(d))
                target = base + d * follow
            }
            const s0 = sunAngle
            let ds = target - sunAngle
            ds = Math.atan2(Math.sin(ds), Math.cos(ds))
            sunAngle += ds * (1 - Math.exp(-dt / SUN_EASE))
            if (Math.abs(ds) < 1e-4) sunAngle = target
            moved = Math.max(moved, Math.abs(sunAngle - s0) * 10)

            // Spin: idle turn, drag momentum, and a lean toward the cursor.
            const spinAmt = clamp(pt.spin, 0, 10) / 10
            if (!drag.moving) {
                yaw += (SPIN_RATE * pace + yawVel) * dt
                yawVel *= Math.pow(0.5, dt / SPIN_DECAY)
                if (Math.abs(yawVel) < 1e-3) yawVel = 0
                pitch += (0 - pitch) * (1 - Math.exp(-dt / PITCH_RETURN))
                if (Math.abs(pitch) < 1e-4) pitch = 0
            }
            const tx = onScene ? clamp((px - cx) / radius, -1.2, 1.2) * TURN_FOLLOW * spinAmt : 0
            const ty = onScene ? clamp((py - (cy - radius * 0.5)) / radius, -1, 1) * TURN_FOLLOW * 0.6 * spinAmt : 0
            const te = 1 - Math.exp(-dt / 0.5)
            const tx0 = turnX
            const ty0 = turnY
            turnX += (tx - turnX) * te
            turnY += (ty - turnY) * te
            if (Math.abs(tx - turnX) < 1e-4) turnX = tx
            if (Math.abs(ty - turnY) < 1e-4) turnY = ty
            moved = Math.max(moved, Math.abs(turnX - tx0) * 10, Math.abs(turnY - ty0) * 10, Math.abs(yawVel), Math.abs(pitch) > 0 ? 1e-3 : 0)
            updateRotation()

            // Surges age in real time, whatever the Speed.
            for (let i = 0; i < MAX_TAPS; i++) {
                const o = i * 9
                if (!taps[o + 7]) continue
                taps[o + 2] += dt
                if (taps[o + 2] > SURGE_LIFE) taps[o + 7] = 0
                else moved = 1
            }
            while (pendingTaps.length) {
                const fy = pendingTaps.pop()!
                const fx = pendingTaps.pop()!
                if (pt.surge) {
                    addTap(fx, fy)
                    moved = 1
                }
            }
            motion = moved
        }

        // ── Uniforms ────────────────────────────────────────────────────────
        function setUniforms() {
            const st = settingsRef.current
            const adv = st.advanced
            const lk = st.look
            const cl = st.colors
            const pl = st.planet
            const k = clamp(st.scale, 40, 160) / 100
            f2("u_frame", W, H)
            f1("u_density", bufW / Math.max(W, 1))
            f2("u_buf", bufW, bufH)
            f4("u_place", offX, offY, cosA, sinA)
            f3("u_tilt", sinT, cosT, dist)
            f1("u_unit", unit)
            f2("u_resolution", REF_W, REF_H)
            f1("u_time", clock)
            f3("u_planet", cx, cy, radius)
            f2("u_sun", sunAngle, clamp(adv.sunWidth, 5, 120) * DEG)
            const lx = Math.cos(sunAngle)
            const ly = Math.sin(sunAngle)
            const ll = Math.hypot(lx, ly, 0.45)
            f3("u_sunDir", lx / ll, ly / ll, -0.45 / ll)
            f1("u_lineWidth", clamp(st.lineWidth, 0.35, 4))
            f1("u_circleCount", circleCount)
            f2("u_rays", Math.round(clamp(pl.rays, 24, 360)), clamp(adv.rayReach, 60, 1600) * k)
            f4("u_lookA", clamp(lk.strings, 0, 100) / 100, clamp(lk.backStrings, 0, 100) / 100, clamp(lk.corona, 0, 100) / 100, clamp(lk.glare, 0, 100) / 100)
            f4("u_lookB", clamp(lk.atmosphere, 0, 100) / 100, clamp(lk.sparks, 0, 100) / 100, clamp(lk.dust, 0, 100) / 100, clamp(adv.ambient, 0, 100) / 100)
            f1("u_glowWidth", clamp(adv.glowWidth, 1, 30))
            col("u_bg", st.background)
            col("u_body", cl.planet)
            col("u_stringColor", cl.strings)
            col("u_coronaColor", cl.corona)
            col("u_sunColor", cl.sun)
            col("u_glowColor", cl.glow)
            col("u_sparkColor", cl.sparks)
            col("u_surgeA", cl.surgeA)
            col("u_surgeB", cl.surgeB)
            f4("u_spark", clamp(adv.sparkSize, 0.4, 4), clamp(adv.sparkBloom, 1, 12), clamp(adv.sparkSpacing, 40, 400), clamp(adv.sparkSpeed, 0, 300))
            f3("u_trail", clamp(adv.trailLength, 3, 160), clamp(adv.trailGlow, 0, 100) / 100, clamp(adv.shimmer, 0, 3))
            f4("u_mouse", mouseX, mouseY, hover * (clamp(st.pointer.hover, 0, 10) / 10), 150 * k)
            f1("u_reveal", reveal)
            f3("u_dust", clamp(lk.dust, 0, 100) / 100, clock * 2.2, 0)
            f2("u_dustShift", clock * 5, clock * 1.5)
            let n = 0
            for (let i = 0; i < MAX_TAPS; i++) {
                const o = i * 9
                if (!taps[o + 7]) continue
                tapPosData[n * 4] = taps[o]
                tapPosData[n * 4 + 1] = taps[o + 1]
                tapPosData[n * 4 + 2] = taps[o + 2]
                tapPosData[n * 4 + 3] = taps[o + 3]
                toView(taps[o + 4], taps[o + 5], taps[o + 6], tapDirData, n * 4)
                tapDirData[n * 4 + 3] = taps[o + 8]
                n++
            }
            f1("u_tapCount", n)
            if (n > 0) {
                gl!.uniform4fv(loc.u_tapPos, tapPosData)
                gl!.uniform4fv(loc.u_tapDir, tapDirData)
            }
        }

        // ── Quality ladder ──────────────────────────────────────────────────
        let gpuEma = -1
        let drawnCount = 0
        let slowFor = 0
        let goodFor = 0
        const banUntil = [0, 0, 0, 0]
        const banLen = [30000, 30000, 30000, 30000]

        function pollTimers() {
            if (!gl || !timerExt) return
            while (queries.length) {
                const q = queries[0]
                if (!gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) break
                queries.shift()
                const disjoint = gl.getParameter(timerExt.GPU_DISJOINT_EXT)
                const ns = gl.getQueryParameter(q, gl.QUERY_RESULT) as number
                const lv = queryLevel.get(q)
                queryFree.push(q)
                if (disjoint || lv !== level) continue
                gpuEma = gpuEma < 0 ? ns / 1e6 : gpuEma + (ns / 1e6 - gpuEma) * 0.15
            }
        }

        function ladder(dtMs: number, now: number, targetMs: number, lateness: number) {
            if (drawnCount < 30) return
            const useGpu = gpuEma >= 0
            // Leave room for the browser's own compositing in the frame.
            const slow = useGpu ? gpuEma > 0.75 * targetMs : lateness > 1.3
            const good = useGpu ? gpuEma < 0.45 * targetMs : lateness < 1.05
            slowFor = slow ? slowFor + dtMs : 0
            goodFor = good ? goodFor + dtMs : 0
            if (slowFor > 600 && level < LADDER.length - 1) {
                banUntil[level] = now + banLen[level]
                banLen[level] *= 2
                level++
                slowFor = goodFor = 0
                gpuEma = -1
                requestDraw()
            } else if (goodFor > 4000 && level > 0 && now > banUntil[level - 1]) {
                level--
                goodFor = slowFor = 0
                gpuEma = -1
                requestDraw()
            }
        }

        // ── Draw ────────────────────────────────────────────────────────────
        let ready = false

        function paint() {
            const g = gl
            if (!g || !prog || g.isContextLost() || !W || !H) return
            applySize()
            updateMap()
            updatePlanet()
            updateRotation()
            syncCircles()
            uploadCircles()
            setUniforms()
            let q: WebGLQuery | null = null
            if (timerExt && queries.length < 4) {
                q = queryFree.pop() ?? g.createQuery()
                if (q) {
                    g.beginQuery(timerExt.TIME_ELAPSED_EXT, q)
                    queryLevel.set(q, level)
                }
            }
            g.viewport(0, 0, bufW, bufH)
            g.drawArrays(g.TRIANGLES, 0, 6)
            if (q && timerExt) {
                g.endQuery(timerExt.TIME_ELAPSED_EXT)
                queries.push(q)
            }
            if (!ready) {
                ready = true
                canvas!.style.opacity = "1"
            }
        }

        // ── Loop & pacing ───────────────────────────────────────────────────
        let raf = 0
        let visible = true
        let reduced = false
        let lastTick = 0
        let lastDrawn = 0
        let period = 1000 / 60
        let every = 1
        // Display cadence = the shortest rAF gap of the last second or so; a
        // GPU-bound frame stretches the gaps and must not read as a 30 Hz screen.
        const gaps = new Float64Array(72)
        let gapN = 0
        const drawnGaps = new Float64Array(9)
        let drawnN = 0
        let pointerPending = false
        let scrollPending = false
        let lastClientX = NaN
        let lastClientY = NaN
        let drawPending = true

        const sorted = new Float64Array(9)
        const median = (a: Float64Array, n: number) => {
            const m = Math.min(n, a.length)
            if (!m) return 0
            for (let i = 0; i < m; i++) {
                const v = a[i]
                let j = i - 1
                while (j >= 0 && sorted[j] > v) {
                    sorted[j + 1] = sorted[j]
                    j--
                }
                sorted[j + 1] = v
            }
            return sorted[m >> 1]
        }

        function busy(): boolean {
            const st = settingsRef.current
            if (!reduced && st.speed > 0) return true
            return drawPending || pointerPending || scrollPending || revealing || drag.active || motion > 1e-4
        }

        function schedule() {
            if (raf || !visible || document.hidden || !prog) return
            raf = requestAnimationFrame(frame)
        }

        function requestDraw() {
            drawPending = true
            schedule()
        }

        let rect: DOMRect | null = null
        function readPointer() {
            if (!pointerPending && !scrollPending) return
            pointerPending = scrollPending = false
            if (!Number.isFinite(lastClientX)) return
            const r = root!.getBoundingClientRect()
            rect = r
            measureShown(r)
            if (!r.width || !r.height) return
            const u = (lastClientX - r.left) / r.width
            const v = (lastClientY - r.top) / r.height
            const inside = u >= 0 && u < 1 && v >= 0 && v < 1
            if (!inside && !drag.active) {
                ptr.inside = false
                return
            }
            const fx = u * W
            const fy = v * H
            if (drag.active) {
                const dx = fx - drag.x
                const dy = fy - drag.y
                if (!drag.moving && Math.hypot(fx - drag.startX, fy - drag.startY) > TAP_SLOP) drag.moving = drag.onPlanet
                if (drag.moving) {
                    const st = settingsRef.current
                    const spinAmt = clamp(st.pointer.spin, 0, 10) / 5
                    const rCss = Math.max(radius * unit, 40)
                    const now = performance.now()
                    const dtd = Math.max((now - dragT) / 1000, 1 / 240)
                    const dYaw = (dx / rCss) * spinAmt
                    yaw += dYaw
                    yawVel = yawVel * 0.6 + (dYaw / dtd) * 0.4
                    pitch = clamp(pitch + (dy / rCss) * spinAmt, -0.8, 0.8)
                    dragT = now
                }
                drag.x = fx
                drag.y = fy
            }
            ptr.x = fx
            ptr.y = fy
            ptr.inside = inside
        }
        let dragT = 0

        function frame(now: number) {
            raf = 0
            if (!prog || !visible || document.hidden) return
            const gap = lastTick ? now - lastTick : 0
            lastTick = now
            if (gap > 0 && gap < 100) {
                gaps[gapN++ % gaps.length] = gap
                let low = 1e9
                for (let i = 0, m = Math.min(gapN, gaps.length); i < m; i++) if (gaps[i] > 4 && gaps[i] < low) low = gaps[i]
                if (low < 1e9) period = low < period ? low : period + (low - period) * 0.1
                const x = 16.7 / period
                if (x < every - 0.1 || x >= every + 1.1) every = Math.max(1, Math.floor(x + 0.1))
            }
            const sinceDrawn = now - lastDrawn
            if (lastDrawn && !drawPending && sinceDrawn < (every - 0.5) * period) {
                raf = requestAnimationFrame(frame)
                return
            }
            const dtMs = lastDrawn ? Math.min(sinceDrawn, 50) : 0
            if (lastDrawn && sinceDrawn < 100) drawnGaps[drawnN++ % drawnGaps.length] = sinceDrawn
            lastDrawn = now
            drawPending = false

            readPointer()
            step(dtMs / 1000)
            pollTimers()
            paint()
            drawnCount++
            if (drawnCount % 30 === 0 && W) measureShown(root!.getBoundingClientRect())
            const targetMs = Math.max(every * period, 16)
            ladder(dtMs, now, Math.min(targetMs, 33.4), median(drawnGaps, drawnN) / Math.max(targetMs, 1))

            if (busy()) raf = requestAnimationFrame(frame)
        }

        wakeRef.current = () => requestDraw()

        // ── Entrance ────────────────────────────────────────────────────────
        function startEntrance() {
            const st = settingsRef.current
            if (!st.rise || reduced) {
                reveal = 1
                return
            }
            reveal = 0
            revealing = true
            revealStop = tween(
                Math.max(0.2, st.riseDuration),
                clamp(st.advanced.riseDelay, 0, 5),
                (v) => {
                    reveal = v
                    requestDraw()
                },
                () => {
                    reveal = 1
                    revealing = false
                    requestDraw()
                }
            )
        }

        // ── Events ──────────────────────────────────────────────────────────
        /** Frame px of a client point, using the rect read this frame or a fresh one. */
        function framePoint(clientX: number, clientY: number): [number, number] | null {
            const r = root!.getBoundingClientRect()
            rect = r
            if (!r.width || !r.height) return null
            const u = (clientX - r.left) / r.width
            const v = (clientY - r.top) / r.height
            if (u < 0 || u >= 1 || v < 0 || v >= 1) return null
            return [u * W, v * H]
        }
        const onMove = (e: PointerEvent) => {
            if (e.clientX === lastClientX && e.clientY === lastClientY) return // Chrome re-sends after layout
            lastClientX = e.clientX
            lastClientY = e.clientY
            pointerPending = true
            schedule()
        }
        const onDown = (e: PointerEvent) => {
            if (reduced || (e.pointerType === "mouse" && e.button !== 0)) return
            const f = framePoint(e.clientX, e.clientY)
            lastClientX = e.clientX
            lastClientY = e.clientY
            pointerPending = true
            if (f) {
                updateMap()
                let onPlanet = false
                if (toScene(f[0], f[1])) onPlanet = Math.hypot(mapped.x - cx, mapped.y - cy) < radius
                drag.active = true
                drag.moving = false
                drag.onPlanet = onPlanet && clamp(settingsRef.current.pointer.spin, 0, 10) > 0
                drag.x = drag.startX = f[0]
                drag.y = drag.startY = f[1]
                drag.startT = performance.now()
                dragT = drag.startT
                if (drag.onPlanet) yawVel = 0
            }
            schedule()
        }
        const onUp = (e: PointerEvent) => {
            if (drag.active) {
                const quick = performance.now() - drag.startT < TAP_TIME
                // Held still before letting go: it was put there, not thrown.
                if (drag.moving && performance.now() - dragT > 80) yawVel = 0
                if (!drag.moving && quick && e.type === "pointerup") pendingTaps.push(drag.startX, drag.startY)
                drag.active = false
                drag.moving = false
                requestDraw()
            }
            if (e.pointerType !== "mouse") {
                ptr.inside = false // lifting a finger ends the hover
                schedule()
            }
        }
        const onLeave = () => {
            if (!ptr.inside) return
            ptr.inside = false
            schedule()
        }
        const onOut = (e: PointerEvent) => {
            if (!e.relatedTarget) onLeave()
        }
        const onScroll = () => {
            if (!ptr.inside && !Number.isFinite(lastClientX)) return
            scrollPending = true
            schedule()
        }
        const onVisibility = () => {
            if (document.hidden) {
                cancelAnimationFrame(raf)
                raf = 0
            } else {
                lastTick = 0
                lastDrawn = 0
                requestDraw()
            }
        }
        const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
        reduced = mq.matches
        const onMotionPref = () => {
            reduced = mq.matches
            if (reduced) {
                ptr.inside = false
                revealStop?.()
                reveal = 1
                revealing = false
            }
            requestDraw()
        }
        const onLost = (e: Event) => {
            e.preventDefault()
            cancelAnimationFrame(raf)
            raf = 0
            prog = null
        }
        const onRestored = () => {
            bufW = bufH = 0
            if (initGL()) {
                paint()
                requestDraw()
            }
        }

        // ── Boot ────────────────────────────────────────────────────────────
        if (!initGL()) {
            // No WebGL2: draw the planet with Canvas 2D instead.
            const flatCanvas = flatRef.current
            if (!flatCanvas) return
            canvas.style.display = "none"
            flatCanvas.style.display = "block"
            return runFlat(flatCanvas, root, settingsRef)
        }

        canvas.addEventListener("webglcontextlost", onLost)
        canvas.addEventListener("webglcontextrestored", onRestored)
        window.addEventListener("pointermove", onMove, { passive: true })
        window.addEventListener("pointerdown", onDown, { passive: true })
        window.addEventListener("pointerup", onUp, { passive: true })
        window.addEventListener("pointercancel", onUp, { passive: true })
        window.addEventListener("pointerout", onOut, { passive: true })
        window.addEventListener("blur", onLeave)
        window.addEventListener("scroll", onScroll, { passive: true, capture: true })
        document.addEventListener("visibilitychange", onVisibility)
        mq.addEventListener?.("change", onMotionPref)

        if (reduced) clock = 4
        sunAngle = clamp(settingsRef.current.planet.sunAngle, -180, 180) * DEG
        startEntrance()

        const ro = new ResizeObserver((entries) => {
            const r = entries[entries.length - 1].contentRect
            if (r.width === W && r.height === H) return
            W = r.width
            H = r.height
            measureShown(root.getBoundingClientRect())
            if (W && H) paint()
            requestDraw()
        })
        ro.observe(root)

        const io = new IntersectionObserver((entries) => {
            const e = entries[entries.length - 1]
            visible = e.isIntersecting
            if (visible) {
                measureShown(e.boundingClientRect)
                lastTick = 0
                lastDrawn = 0
                requestDraw()
            } else {
                cancelAnimationFrame(raf)
                raf = 0
            }
        })
        io.observe(root)

        return () => {
            cancelAnimationFrame(raf)
            raf = 0
            revealStop?.()
            ro.disconnect()
            io.disconnect()
            canvas.removeEventListener("webglcontextlost", onLost)
            canvas.removeEventListener("webglcontextrestored", onRestored)
            window.removeEventListener("pointermove", onMove)
            window.removeEventListener("pointerdown", onDown)
            window.removeEventListener("pointerup", onUp)
            window.removeEventListener("pointercancel", onUp)
            window.removeEventListener("pointerout", onOut)
            window.removeEventListener("blur", onLeave)
            window.removeEventListener("scroll", onScroll, { capture: true })
            document.removeEventListener("visibilitychange", onVisibility)
            mq.removeEventListener?.("change", onMotionPref)
            wakeRef.current = () => {}
            const g = gl
            if (g && !g.isContextLost()) g.getExtension("WEBGL_lose_context")?.loseContext()
            gl = null
            prog = null
            void rect
        }
    }, [])

    return (
        <div
            {...props}
            ref={rootRef}
            style={{ background, touchAction: 'pan-y', ...style }}
            className={cn('relative isolate overflow-hidden', className)}
        >
            <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 block h-full w-full" style={{ opacity: 0 }} />
            <canvas ref={flatRef} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 hidden h-full w-full" />
            {children}
        </div>
    )
}
