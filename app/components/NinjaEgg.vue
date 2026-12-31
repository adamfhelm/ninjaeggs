<template>
  <div class="ninja-egg" :class="rootClass" :style="rootStyle">
    <svg
      class="ninja-egg__svg"
      viewBox="0 0 512 512"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      :aria-label="label"
    >
      <defs>
        <!-- The master silhouette. Every piece is cut from this one path. -->
        <clipPath :id="uid + '-clip-egg'"><path :d="EGG" /></clipPath>
        <!-- Slightly larger, so cloth bands sit proud of the shell -->
        <clipPath :id="uid + '-clip-cloth'">
          <path :d="EGG" transform="translate(256 262) scale(1.028) translate(-256 -262)" />
        </clipPath>
        <!-- Trims the rim light, which is the silhouette stroked, to each piece -->
        <clipPath :id="uid + '-clip-bottom'"><path :d="BOTTOM" /></clipPath>
        <clipPath :id="uid + '-clip-body'"><path :d="shape.BODY" /></clipPath>
        <clipPath :id="uid + '-clip-hood'"><path :d="shape.HOOD" /></clipPath>
        <clipPath :id="uid + '-clip-face'"><path :d="shape.FACE" /></clipPath>
        <clipPath :id="uid + '-clip-eye'"><ellipse rx="24.5" ry="28.5" /></clipPath>

        <!-- All in user space, so the lighting runs unbroken across the pieces -->
        <radialGradient :id="uid + '-outfit'" gradientUnits="userSpaceOnUse" cx="196" cy="150" r="330">
          <stop offset="0" class="c-outfit-hi" />
          <stop offset=".45" class="c-outfit" />
          <stop offset="1" class="c-outfit-lo" />
        </radialGradient>
        <linearGradient :id="uid + '-lapel'" gradientUnits="userSpaceOnUse" x1="150" y1="290" x2="330" y2="410">
          <stop offset="0" class="c-outfit-hi" />
          <stop offset=".5" class="c-outfit" />
          <stop offset="1" class="c-outfit-lo" />
        </linearGradient>
        <linearGradient :id="uid + '-cavity'" gradientUnits="userSpaceOnUse" x1="256" y1="336" x2="256" y2="396">
          <stop offset="0" class="c-outfit-lo" />
          <stop offset="1" class="c-outfit" />
        </linearGradient>
        <linearGradient :id="uid + '-rim'" gradientUnits="userSpaceOnUse" x1="104" y1="140" x2="408" y2="400">
          <stop offset="0" class="c-rim" stop-opacity=".95" />
          <stop offset=".45" class="c-rim" stop-opacity=".12" />
          <stop offset="1" class="c-rim" stop-opacity=".6" />
        </linearGradient>
        <linearGradient :id="uid + '-cloth'" gradientUnits="userSpaceOnUse" x1="104" y1="0" x2="408" y2="0">
          <stop offset="0" class="c-accent-lo" />
          <stop offset=".16" class="c-accent" />
          <stop offset=".36" class="c-accent-hi" />
          <stop offset=".66" class="c-accent" />
          <stop offset="1" class="c-accent-lo" />
        </linearGradient>
        <linearGradient :id="uid + '-ribbon'" x1="0" y1="0" x2=".5" y2="1">
          <stop offset="0" class="c-accent-hi" />
          <stop offset=".5" class="c-accent" />
          <stop offset="1" class="c-accent-lo" />
        </linearGradient>
        <radialGradient :id="uid + '-skin'" gradientUnits="userSpaceOnUse" cx="236" cy="256" r="160">
          <stop offset="0" class="c-skin-hi" />
          <stop offset=".55" class="c-skin" />
          <stop offset="1" class="c-skin-lo" />
        </radialGradient>
        <radialGradient :id="uid + '-face-shade'" gradientUnits="userSpaceOnUse" cx="236" cy="256" r="170">
          <stop offset=".5" stop-color="#3a1420" stop-opacity="0" />
          <stop offset="1" stop-color="#3a1420" stop-opacity=".35" />
        </radialGradient>
        <radialGradient :id="uid + '-blush'">
          <stop offset="0" class="c-blush" stop-opacity=".75" />
          <stop offset="1" class="c-blush" stop-opacity="0" />
        </radialGradient>
        <radialGradient :id="uid + '-iris'" cx=".5" cy=".85" r=".8">
          <stop offset="0" class="c-iris" />
          <stop offset="1" class="c-ink" />
        </radialGradient>
        <linearGradient :id="uid + '-metal'" x1="0" y1="0" x2=".35" y2="1">
          <stop offset="0" class="c-metal-hi" />
          <stop offset=".45" class="c-metal" />
          <stop offset=".56" class="c-metal-hi" />
          <stop offset="1" class="c-metal-lo" />
        </linearGradient>
        <linearGradient :id="uid + '-gloss'" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#fff" stop-opacity=".5" />
          <stop offset="1" stop-color="#fff" stop-opacity="0" />
        </linearGradient>
        <radialGradient :id="uid + '-shadow'">
          <stop offset="0" stop-color="#000" stop-opacity=".5" />
          <stop offset=".6" stop-color="#000" stop-opacity=".22" />
          <stop offset="1" stop-color="#000" stop-opacity="0" />
        </radialGradient>
        <radialGradient :id="uid + '-gold'">
          <stop offset=".45" stop-color="#ffc93c" stop-opacity=".75" />
          <stop offset=".72" stop-color="#ffb01f" stop-opacity=".28" />
          <stop offset="1" stop-color="#ff9d00" stop-opacity="0" />
        </radialGradient>
        <radialGradient :id="uid + '-rays'" gradientUnits="userSpaceOnUse" cx="256" cy="262" r="256">
          <stop offset=".5" stop-color="#ffe28a" stop-opacity=".7" />
          <stop offset="1" stop-color="#ffd152" stop-opacity="0" />
        </radialGradient>
        <radialGradient :id="uid + '-streak'">
          <stop offset=".4" class="c-aura" stop-opacity=".8" />
          <stop offset=".72" class="c-aura" stop-opacity=".28" />
          <stop offset="1" class="c-aura" stop-opacity="0" />
        </radialGradient>
      </defs>

      <!-- Behind the character -->
      <g class="aura" :style="{ opacity: streakGlow }">
        <ellipse class="aura__pulse" cx="256" cy="262" rx="232" ry="252" :fill="url('streak')" />
      </g>
      <g class="aura" :style="{ opacity: complete ? 1 : 0 }">
        <path class="aura__rays" :d="RAYS" :fill="url('rays')" />
        <ellipse class="aura__pulse" cx="256" cy="262" rx="238" ry="254" :fill="url('gold')" />
      </g>
      <g class="ground" :style="{ opacity: 0.45 + current * 0.11 }">
        <ellipse class="ground__shadow" cx="256" cy="462" rx="132" ry="17" :fill="url('shadow')" />
      </g>
      <path class="ghost" :d="EGG" :style="{ opacity: complete ? 0 : 0.4 }" />

      <!-- One wrapper per effect, so none of them overrides another's transform -->
      <g class="fx-jump"><g class="fx-spin"><g class="fx-shake"><g class="fx-impact"><g class="fx-breathe">
        <g class="contour" :style="{ opacity: complete ? 1 : 0 }">
          <path :d="EGG" stroke-width="22" opacity=".3" />
          <path :d="EGG" stroke-width="10" opacity=".85" />
        </g>

        <!-- 1. Bottom shell -->
        <g :id="uid + '-bottom-shell'" class="piece" data-piece="bottom-shell" :class="pieceClass(0)" :style="pieceStyle(0)">
          <g class="piece__float">
            <g :clip-path="url('clip-egg')">
              <path d="M96 356Q256 326 416 356V470H96Z" :fill="url('cavity')" />
              <path :d="BOTTOM" :fill="url('outfit')" />
              <path class="edge" d="M96 357Q256 409 416 357" stroke-width="4" opacity=".7" />
              <g class="rim" :clip-path="url('clip-bottom')" :stroke="url('rim')">
                <path :d="EGG" stroke-width="22" opacity=".16" />
                <path :d="EGG" stroke-width="9" opacity=".4" />
              </g>
            </g>
          </g>
        </g>

        <!-- 3. Face and eyes: tucked under the hood and the mask -->
        <g :id="uid + '-face'" class="piece" data-piece="face" :class="pieceClass(2)" :style="pieceStyle(2)">
          <g class="piece__float">
            <!-- A face painted from a photo: one sheet, moved to show the right frame -->
            <g v-if="faceSheet" :clip-path="url('clip-face')">
              <image :href="faceSheet" x="106" y="176" width="600" height="800" preserveAspectRatio="none" :transform="sheetOffset" />
              <path :d="shape.FACE" :fill="url('face-shade')" />
            </g>
            <g v-else>
              <path
                :d="shape.FACE"
                :fill="url('skin')"
              />
              <ellipse class="blush" cx="163" cy="277" rx="25" ry="16" :fill="url('blush')" :style="{ opacity: face.blush }" />
              <ellipse class="blush" cx="349" cy="277" rx="25" ry="16" :fill="url('blush')" :style="{ opacity: face.blush }" />

              <g v-for="(eye, i) in face.eyes" :key="i" :transform="i ? 'translate(312 251)' : 'translate(200 251)'">
                <g class="eye-gaze" :style="{ transform: eye.gaze, opacity: face.closed ? 0 : 1 }">
                  <g class="eye-blink">
                    <ellipse class="sclera" rx="19.5" ry="23.5" />
                    <g class="eye-inner" :style="{ transform: eye.inner }">
                      <ellipse rx="22" ry="26" class="ink" />
                      <g class="eye-iris">
                        <ellipse cy="5" rx="17.5" ry="19" :fill="url('iris')" />
                        <ellipse cy="1" rx="10" ry="12" class="ink" />
                      </g>
                      <circle cx="-7" cy="-10" r="7.5" fill="#fff" />
                      <circle cx="8" cy="11" r="3.6" fill="#fff" opacity=".85" />
                    </g>
                    <!-- A little larger than the eye, so a lid covers its outline too -->
                    <g :clip-path="url('clip-eye')">
                      <g class="lid" :style="{ transform: eye.lid }">
                        <rect x="-40" y="-85" width="80" height="52" class="lid-skin" />
                        <path d="M-40 -33H40" class="lash" />
                      </g>
                      <ellipse class="lid lid-skin" cy="51" rx="36" ry="22" :style="{ transform: eye.low }" />
                    </g>
                  </g>
                </g>
                <path class="brow" d="M-13 -34Q0 -40 13 -34" :style="{ transform: eye.brow }" />
                <path class="eye-smile" d="M-20 9Q0 -25 20 9" :style="{ opacity: face.closed ? 1 : 0 }" />
              </g>

              <path
                class="sweat"
                d="M362 224C368 233 371 238 371 243A9 9 0 0 1 353 243C353 238 356 233 362 224Z"
                :style="{ opacity: face.sweat }"
              />
            </g>
          </g>
        </g>

        <!-- 4. Upper shell and hood -->
        <g :id="uid + '-hood'" class="piece" data-piece="hood" :class="pieceClass(3)" :style="pieceStyle(3)">
          <g class="piece__float">
            <g :clip-path="url('clip-egg')">
              <path :d="shape.HOOD + shape.OPENING" fill-rule="evenodd" :fill="url('outfit')" />
              <path :d="shape.OPENING" fill="none" stroke="#000" stroke-width="9" opacity=".22" />
              <path class="edge" :d="shape.OPENING" stroke-width="3.5" opacity=".75" />
              <g class="rim" :clip-path="url('clip-hood')" :stroke="url('rim')">
                <path :d="EGG" stroke-width="24" opacity=".16" />
                <path :d="EGG" stroke-width="10" opacity=".42" />
              </g>
              <path d="M168 142C182 108 212 88 246 85C262 84 262 95 248 99C220 106 199 122 186 147C179 159 163 155 168 142Z" :fill="url('gloss')" />
            </g>
          </g>
        </g>

        <!-- 2. Ninja body and waist sash -->
        <g :id="uid + '-body'" class="piece" data-piece="body" :class="pieceClass(1)" :style="pieceStyle(1)">
          <g class="piece__float">
            <g :clip-path="url('clip-egg')">
              <path :d="shape.BODY" :fill="url('outfit')" />
              <g :clip-path="url('clip-body')">
                <path d="M424 292C350 304 262 334 170 372L256 410L424 380Z" :fill="url('outfit')" />
                <path class="edge" d="M424 292C350 304 262 334 170 372" stroke-width="3" opacity=".7" />
                <path d="M88 297C162 309 250 339 342 377" fill="none" stroke="#000" stroke-width="9" opacity=".22" />
                <path d="M88 292C162 304 250 334 342 372L256 412L88 380Z" :fill="url('lapel')" />
                <path class="edge" d="M88 292C162 304 250 334 342 372" stroke-width="3" />
              </g>
              <path class="edge" :d="shape.MASK_EDGE" stroke-width="5" />
              <g class="rim" :clip-path="url('clip-body')" :stroke="url('rim')">
                <path :d="EGG" stroke-width="22" opacity=".16" />
                <path :d="EGG" stroke-width="9" opacity=".4" />
              </g>
            </g>
            <g :clip-path="url('clip-cloth')">
              <g :transform="shape.beltDrop">
                <path d="M90 334Q256 388 422 334V368Q256 422 90 368Z" fill="#000" opacity=".25" />
                <path d="M90 328Q256 382 422 328V360Q256 414 90 360Z" :fill="url('cloth')" />
                <path class="cloth-light" d="M90 330Q256 384 422 330" />
                <path class="cloth-fold" d="M90 347Q190 380 280 379M422 344Q360 366 312 373" />
              </g>
            </g>
            <g :transform="shape.beltDrop">
              <g class="sash-tails">
                <path d="M290 378C284 398 273 414 260 427C268 433 277 436 287 436C296 418 303 400 306 382Z" :fill="url('ribbon')" />
                <path d="M298 378C305 400 317 416 333 427C341 423 347 417 351 410C334 402 321 390 312 374Z" :fill="url('ribbon')" />
              </g>
              <path d="M296 372C272 343 243 348 242 367C241 389 270 391 296 377Z" :fill="url('ribbon')" />
              <path d="M302 372C324 341 354 343 356 362C357 385 328 390 302 377Z" :fill="url('ribbon')" />
              <path class="cloth-fold" d="M290 373Q271 362 256 366M308 372Q326 359 342 361" />
              <rect x="283" y="359" width="32" height="30" rx="12" :fill="url('ribbon')" />
              <path class="cloth-light" d="M291 366Q299 362 307 365" />
            </g>
          </g>
        </g>

        <!-- 5. Headband and emblem -->
        <g :id="uid + '-headband'" class="piece" data-piece="headband" :class="pieceClass(4)" :style="pieceStyle(4)">
          <g class="piece__float">
            <g class="tail tail--low">
              <path d="M392 204C420 210 438 234 462 242C478 247 488 260 490 276C466 282 440 276 423 257C411 243 403 229 390 220Z" :fill="url('ribbon')" />
              <path class="cloth-fold" d="M404 216Q428 246 464 260" />
            </g>
            <g class="tail tail--high">
              <path d="M392 198C418 172 444 186 467 166C479 156 492 156 504 146C503 176 496 198 475 210C450 224 424 213 394 216Z" :fill="url('ribbon')" />
              <path class="cloth-fold" d="M408 204Q446 206 478 182" />
            </g>
            <g :clip-path="url('clip-cloth')">
              <path d="M88 203Q256 91 424 203V253Q256 141 88 253Z" fill="#000" opacity=".25" />
              <path d="M88 196Q256 84 424 196V246Q256 134 88 246Z" :fill="url('cloth')" />
              <path class="cloth-light" d="M88 199Q256 87 424 199" />
              <path class="cloth-fold" d="M88 232Q150 191 204 180M424 230Q364 190 314 180M424 214Q390 192 356 180" />
            </g>
            <ellipse cx="397" cy="208" rx="13" ry="17" transform="rotate(-18 397 208)" :fill="url('ribbon')" />

            <path d="M210 150Q256 134 302 150Q310 153 310 161V184Q310 194 300 191Q256 178 212 191Q202 194 202 184V161Q202 153 210 150Z" fill="#000" opacity=".3" />
            <path class="plate" d="M210 145Q256 129 302 145Q310 148 310 156V179Q310 189 300 186Q256 173 212 186Q202 189 202 179V156Q202 148 210 145Z" :fill="url('metal')" />
            <path d="M211 149Q256 133 301 149" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".9" />
            <g class="rivets">
              <circle cx="212" cy="155" r="3" /><circle cx="300" cy="155" r="3" />
              <circle cx="212" cy="177" r="3" /><circle cx="300" cy="177" r="3" />
            </g>
            <!-- Four-point throwing star: a dark base with one lit facet on each point -->
            <g class="star">
              <path d="M256 121C259 146 271 156 296 159C271 162 259 172 256 197C253 172 241 162 216 159C241 156 253 146 256 121Z" class="star__base" />
              <path d="M256 121C253 146 241 156 216 159H256ZM296 159C271 162 259 172 256 197V159Z" class="star__lit" />
              <circle cx="256" cy="159" r="8" class="gem" />
              <circle cx="253.5" cy="156.5" r="2.5" fill="#fff" opacity=".9" />
            </g>
          </g>
        </g>
      </g></g></g></g></g>

      <g v-for="p in particles" :key="p.id" :transform="p.at">
        <path v-if="p.star" class="particle" d="M0 -12Q2 -2 12 0Q2 2 0 12Q-2 2 -12 0Q-2 -2 0 -12Z" :style="p.style" />
        <circle v-else class="particle" r="5.5" :style="p.style" />
      </g>
    </svg>
  </div>
</template>

<script>
import { ninjaEggThemeVars } from "~/assets/ninja-egg-themes.js";

/* ---------- Master geometry (viewBox 0 0 512 512) ---------- */

const EGG = "M256 72C344 72 408 186 408 290C408 392 340 452 256 452C172 452 104 392 104 290C104 186 168 72 256 72Z";
// Face opening in the hood
const OPENING =
  "M136 258C136 226 150 216 176 211Q256 194 336 211C362 216 376 226 376 258C376 290 358 304 330 304H182C154 304 136 290 136 258Z";
const FACE = "M112 262C112 214 150 184 256 184C362 184 400 214 400 262C400 300 366 318 256 318C146 318 112 300 112 262Z";
// Top of the mask, with a small rise over the nose
const MASK_EDGE = "M96 270C130 290 170 300 206 296C228 293 240 286 256 286C272 286 284 293 306 296C342 300 382 290 416 270";
// Neighbouring pieces overlap by 16px or more, so no seam can open between them
const BOTTOM = "M96 356Q256 408 416 356V470H96Z";
const BODY = MASK_EDGE + "V372Q256 428 96 372Z";
const HOOD = "M90 60H422V298Q256 342 90 298Z";

const MASKED = { FACE, OPENING, MASK_EDGE, BODY, HOOD, beltDrop: "" };
// With a face sheet the mask is pulled down to the collar, so a beard, mouth and hair show
const COLLAR = "M96 296C146 330 200 347 256 347C312 347 366 330 416 296";
const UNMASKED = {
  FACE: "M112 262C112 214 150 184 256 184C362 184 400 214 400 262C400 332 350 370 256 370C162 370 112 332 112 262Z",
  OPENING: "M134 262C134 228 150 216 176 211Q256 194 336 211C362 216 378 228 378 262C378 322 330 356 256 356C182 356 134 322 134 262Z",
  MASK_EDGE: COLLAR,
  BODY: COLLAR + "V372Q256 428 96 372Z",
  HOOD: "M90 60H422V326Q256 408 90 326Z",
  beltDrop: "translate(0 13)",
};

const RAYS = Array.from({ length: 14 }, (_, i) => {
  const point = (deg, r) => {
    const a = (deg * Math.PI) / 180;
    return (256 + r * Math.cos(a)).toFixed(1) + " " + (262 + r * Math.sin(a)).toFixed(1);
  };
  const mid = (i * 360) / 14;
  const spread = i % 2 ? 3.5 : 6;
  return "M256 262L" + point(mid - spread, 256) + "L" + point(mid + spread, 256) + "Z";
}).join("");

/* ---------- Pieces, in the order they are earned ---------- */

// `center` is the assembled position (and transform origin); `apart` is where the
// piece floats beforehand. `delay` is in ms, and `pieceDelays` overrides it.
const PIECES = [
  { id: "bottom-shell", center: [256, 396], apart: [256, 430], rotate: -7, scale: 0.74, delay: 0, float: 3.4 },
  { id: "body", center: [256, 350], apart: [400, 288], rotate: 9, scale: 0.56, delay: 0, float: 2.8 },
  { id: "face", center: [256, 250], apart: [98, 240], rotate: -9, scale: 0.62, delay: 0, float: 3.1 },
  { id: "hood", center: [256, 192], apart: [126, 100], rotate: -12, scale: 0.58, delay: 0, float: 3.8 },
  { id: "headband", center: [296, 185], apart: [392, 84], rotate: 8, scale: 0.6, delay: 0, float: 2.5 },
];
const COUNT = PIECES.length;

/* ---------- Timing (ms) ---------- */

const ASSEMBLE = 620;
const STAGGER = 170; // between pieces when progress jumps by more than one
const CONTACT = 0.5; // share of ASSEMBLE at which a piece first touches down
const SHAKE = 300;
const CELEBRATE = 1300;
const BLINK = 170;

/* ---------- Expressions ---------- */

// How far the eyes travel to follow the pointer, across and down
const LOOK = [9, 6];

// Per eye: x/y gaze, s size, inner pupil size, lid drop, tilt (positive lowers the
// inner corner, as in a frown), low = cheek pushing up, brow = [rise, tilt].
const eye = (o) => Object.assign({ x: 0, y: 0, s: 1, inner: 1, lid: 0, tilt: 0, low: 0, brow: [0, 0] }, o);
const both = (o) => [eye(o), eye(o)];

const EXPRESSIONS = {
  happy: { blush: 1, eyes: both({ low: 9, brow: [0, -6] }) },
  thinking: {
    blush: 0.5,
    eyes: [eye({ x: 6, y: -4, lid: 18, brow: [-3, 10] }), eye({ x: 6, y: -5, s: 1.04, brow: [2, -10] })],
  },
  determined: { blush: 0.4, eyes: both({ y: 2, lid: 22, tilt: 17, low: 4, brow: [-7, 20] }) },
  disappointed: { blush: 0.35, sweat: 1, eyes: both({ y: 5, s: 0.94, lid: 20, tilt: -17, brow: [1, -20] }) },
  surprised: { blush: 0.7, eyes: both({ s: 1.1, inner: 0.62, brow: [2, -6] }) },
  celebrating: { blush: 1, closed: true, eyes: both({ brow: [1, -8] }) },
};

// Frames of a `faceSheet`: a 3:4 image, 2 columns by 4 rows, read left to right.
const FRAMES = ["happy", "thinking", "determined", "disappointed", "surprised", "celebrating", "blink", "wink"];

const clampProgress = (value) => Math.max(0, Math.min(COUNT, Math.floor(Number(value) || 0)));

let instances = 0;
let particleId = 0;

export default {
  name: "NinjaEgg",

  props: {
    /** Pieces earned so far, 0 to 5 */
    progress: { type: Number, default: 0 },
    /** Fixed at five for now */
    totalPieces: { type: Number, default: COUNT, validator: (n) => n === COUNT },
    /** Width in px; shrinks to fit a narrower container */
    size: { type: Number, default: 320 },
    /** A key of ninjaEggThemes */
    theme: { type: String, default: "classic" },
    expression: {
      type: String,
      default: "happy",
      validator: (name) => Object.keys(EXPRESSIONS).indexOf(name) !== -1,
    },
    /** Correct answers in a row; from 2 up the egg starts to glow */
    streak: { type: Number, default: 0 },
    /** false renders a still character */
    animated: { type: Boolean, default: true },
    /** The drawn eyes follow the pointer, or keyboard focus. Needs `animated`. */
    follow: { type: Boolean, default: true },
    /** Image URL of a face sheet (see FRAMES) that replaces the drawn face */
    faceSheet: { type: String, default: "" },
    /** Extra wait per piece in ms, e.g. { hood: 200 } */
    pieceDelays: { type: Object, default: () => ({}) },
  },

  emits: ["piece-assembled", "assembly-complete", "animation-complete", "update:progress"],

  data() {
    const current = clampProgress(this.progress);
    return {
      current, // pieces in place or on their way
      landed: PIECES.map((_, i) => i).filter((i) => i < current), // pieces that have arrived
      staggers: PIECES.map(() => 0),
      particles: [],
      mood: "", // short-lived expression that wins over the prop
      fx: { celebrate: false, shake: false, impact: false, blink: false },
      reducedMotion: false,
      instanceId: 0, // set after mounting, so server and client markup match
    };
  },

  computed: {
    // Prefix for every SVG id. Give the component an `id` to choose it yourself.
    // Before mounting, eggs of one theme share ids, which is safe: their defs match.
    uid() {
      return this.$attrs.id || "ninja-egg-" + (this.instanceId || this.theme);
    },
    motion() {
      return this.animated && !this.reducedMotion;
    },
    complete() {
      return this.landed.length === COUNT;
    },
    streakGlow() {
      if (this.streak < 2 || this.complete) return 0;
      return Math.min(0.9, 0.3 + (this.streak - 2) * 0.2);
    },
    face() {
      const face = EXPRESSIONS[this.mood || this.expression] || EXPRESSIONS.happy;
      return {
        blush: face.blush,
        sweat: face.sweat || 0,
        closed: !!face.closed,
        eyes: face.eyes.map((e, i) => {
          const side = i ? -1 : 1; // mirrors tilts for the right eye
          return {
            // --look-x and --look-y run from -1 to 1; lookAt() sets them
            gaze: `translate(calc(${e.x}px + var(--look-x, 0) * ${LOOK[0]}px), calc(${e.y}px + var(--look-y, 0) * ${LOOK[1]}px)) scale(${e.s})`,
            inner: `scale(${e.inner})`,
            lid: `translate(0px, ${e.lid}px) rotate(${e.tilt * side}deg)`,
            low: `translate(0px, ${-e.low}px)`,
            brow: `translate(0px, ${-e.brow[0]}px) rotate(${e.brow[1] * side}deg)`,
          };
        }),
      };
    },
    shape() {
      return this.faceSheet ? UNMASKED : MASKED;
    },
    sheetOffset() {
      const frame = this.fx.blink ? "blink" : this.mood || this.expression;
      const index = Math.max(0, FRAMES.indexOf(frame));
      return `translate(${(index % 2) * -300} ${Math.floor(index / 2) * -200})`;
    },
    rootClass() {
      return {
        "is-still": !this.motion,
        "is-complete": this.complete,
        "is-small": this.size <= 96,
        "is-celebrating": this.fx.celebrate,
        "is-shaking": this.fx.shake,
        "is-hit": this.fx.impact,
        "is-blinking": this.fx.blink,
      };
    },
    rootStyle() {
      return Object.assign({ width: this.size + "px" }, ninjaEggThemeVars(this.theme));
    },
    label() {
      return this.complete
        ? "Ninja egg, complete"
        : "Ninja egg, " + this.current + " of " + COUNT + " pieces assembled";
    },
  },

  watch: {
    progress(value) {
      this.setProgress(value);
    },
    expression() {
      this.clearMood();
    },
    motion() {
      this.scheduleBlink();
      this.watchPointer();
    },
    follow() {
      this.watchPointer();
    },
  },

  created() {
    // Shared constants for the template; plain properties, so not reactive
    Object.assign(this, { EGG, BOTTOM, RAYS });
    this.timers = [];
  },

  mounted() {
    this.instanceId = ++instances;
    if (window.matchMedia) {
      this.motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
      this.onMotionChange = () => {
        this.reducedMotion = this.motionQuery.matches;
      };
      this.onMotionChange();
      if (this.motionQuery.addEventListener) this.motionQuery.addEventListener("change", this.onMotionChange);
    }
    this.scheduleBlink();
    this.watchPointer();
  },

  // Vue 2 calls the first, Vue 3 the second
  beforeDestroy() {
    this.teardown();
  },
  beforeUnmount() {
    this.teardown();
  },

  methods: {
    /* ---------- Public ---------- */

    /** Jump, flip and confetti. Runs by itself when the fifth piece lands. */
    celebrate() {
      this.setMood("celebrating", CELEBRATE + 1300);
      this.burst([256, 250], 30, 1.7);
      this.play("celebrate", CELEBRATE, () => this.$emit("animation-complete", { name: "celebrate" }));
    },

    /** Wrong answer: a shake and a short look of disappointment. Keeps every piece. */
    shake() {
      this.setMood("disappointed", 1500);
      this.play("shake", SHAKE, () => this.$emit("animation-complete", { name: "shake" }));
    },

    /** Takes the egg apart. Bind progress with .sync (Vue 2) or v-model:progress (Vue 3). */
    reset() {
      this.setProgress(0);
      this.$emit("update:progress", 0);
    },

    blink() {
      this.play("blink", BLINK);
    },

    /* ---------- Assembly ---------- */

    setProgress(value) {
      const from = this.current;
      const to = clampProgress(value);
      if (to === from) return;

      if (to > from) {
        for (let i = from; i < to; i++) this.assemble(i, (i - from) * STAGGER);
      } else {
        this.takeApart(to);
      }
      this.current = to;
    },

    assemble(index, stagger) {
      const piece = PIECES[index];
      const own = this.pieceDelays[piece.id];
      const delay = this.motion ? stagger + (own === undefined ? piece.delay : own) : 0;
      const duration = this.motion ? ASSEMBLE : 0;
      const tag = "piece-" + index;

      this.staggers = this.staggers.map((ms, i) => (i === index ? delay : ms));
      this.settleFloat(piece.id, delay);
      this.cancel("reset");

      if (this.motion) {
        this.later(tag, delay + duration * CONTACT, () => {
          this.burst(piece.center, 12, 1);
          this.play("impact", 340);
        });
      }
      this.later(tag, delay + duration, () => {
        this.landed = this.landed.concat(index);
        this.$emit("piece-assembled", { index, id: piece.id, progress: this.landed.length });
        this.$emit("animation-complete", { name: "assembly", id: piece.id });
        if (this.complete) {
          this.$emit("assembly-complete");
          this.celebrate();
        }
      });
    },

    takeApart(to) {
      for (let i = to; i < COUNT; i++) this.cancel("piece-" + i);
      this.stop("celebrate");
      this.stop("impact");
      this.clearMood();
      this.staggers = PIECES.map(() => 0);
      this.landed = this.landed.filter((i) => i < to);
      this.cancel("reset");
      this.later("reset", this.motion ? ASSEMBLE : 0, () => this.$emit("animation-complete", { name: "reset" }));
    },

    // Dropping the float animation would make the piece jump, so ease out of it
    // from wherever it currently is.
    settleFloat(id, delay) {
      const el = this.$el.querySelector(`[data-piece="${id}"] .piece__float`);
      if (!this.motion || !el || !el.animate) return;
      const transform = window.getComputedStyle(el).transform;
      if (transform === "none") return;
      el.animate([{ transform }, { transform: "none" }], {
        duration: ASSEMBLE * CONTACT,
        delay,
        fill: "backwards",
        easing: "ease-out",
      });
    },

    pieceClass(index) {
      return { "is-assembled": index < this.current };
    },

    pieceStyle(index) {
      const p = PIECES[index];
      return {
        "--x": p.apart[0] - p.center[0] + "px",
        "--y": p.apart[1] - p.center[1] + "px",
        "--r": p.rotate + "deg",
        "--s": p.scale,
        "--float": p.float + "s",
        transformOrigin: p.center[0] + "px " + p.center[1] + "px",
        transitionDelay: this.staggers[index] + "ms",
      };
    },

    /* ---------- Effects ---------- */

    // Runs a CSS keyframe effect by toggling its class, restarting it if needed
    play(name, ms, done) {
      const tag = "fx-" + name;
      this.stop(name);
      if (!this.motion) {
        if (done) this.later(tag, 0, done);
        return;
      }
      this.later(tag, 0, () => {
        this.$el.getBoundingClientRect(); // commit the removed class first
        this.fx[name] = true;
        this.later(tag, ms, () => {
          this.fx[name] = false;
          if (done) done();
        });
      });
    },

    stop(name) {
      this.cancel("fx-" + name);
      this.fx[name] = false;
    },

    setMood(name, ms) {
      this.cancel("mood");
      this.mood = name;
      this.later("mood", ms, () => {
        this.mood = "";
      });
    },

    clearMood() {
      this.cancel("mood");
      this.mood = "";
    },

    burst(center, count, power) {
      if (!this.motion) return;
      const colors = ["#ffd45e", "#fff3c4", "var(--egg-accent-hi)", "var(--egg-gem)"];
      const batch = Array.from({ length: count }, (_, i) => {
        const angle = ((i + Math.random() * 0.7) / count) * Math.PI * 2;
        const reach = (55 + Math.random() * 45) * power;
        const x = center[0] + Math.cos(angle) * 125;
        const y = center[1] + Math.sin(angle) * 62 * power;
        return {
          id: ++particleId,
          star: i % 2 === 0,
          at: `translate(${x.toFixed(1)} ${y.toFixed(1)})`,
          style: {
            "--px": (Math.cos(angle) * reach).toFixed(1) + "px",
            "--py": (Math.sin(angle) * reach - 14 * power).toFixed(1) + "px",
            "--ps": (0.7 + Math.random() * 0.7).toFixed(2),
            fill: colors[i % colors.length],
            animationDuration: Math.round(520 + 200 * power + Math.random() * 160) + "ms",
          },
        };
      });
      const last = batch[batch.length - 1].id;
      const first = batch[0].id;
      this.particles = this.particles.concat(batch);
      this.later("particles", 1100, () => {
        this.particles = this.particles.filter((p) => p.id < first || p.id > last);
      });
    },

    // Every 2 to 6 seconds, now and then twice in a row
    scheduleBlink() {
      this.cancel("blink-loop");
      if (!this.motion) return;
      this.later("blink-loop", 2000 + Math.random() * 4000, () => {
        this.blink();
        this.scheduleBlink();
        if (Math.random() < 0.2) this.later("blink-loop", 320, () => this.blink());
      });
    },

    /* ---------- Looking around ---------- */

    // Starts or stops following, to match `follow` and `motion`
    watchPointer() {
      this.stopWatching();
      if (!this.follow || !this.motion) return;
      const onPointer = (e) => this.lookAt(e.clientX, e.clientY);
      const onFocus = (e) => {
        if (!e.target.matches || !e.target.matches(":focus-visible")) return; // the pointer handles clicks
        const box = e.target.getBoundingClientRect();
        this.lookAt(box.left + box.width / 2, box.top + box.height / 2);
      };
      const onLeave = () => this.setLook(0, 0);
      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("pointerdown", onPointer, { passive: true });
      document.addEventListener("focusin", onFocus);
      document.documentElement.addEventListener("mouseleave", onLeave);
      this.unwatch = () => {
        window.removeEventListener("pointermove", onPointer);
        window.removeEventListener("pointerdown", onPointer);
        document.removeEventListener("focusin", onFocus);
        document.documentElement.removeEventListener("mouseleave", onLeave);
      };
    },

    stopWatching() {
      if (this.unwatch) this.unwatch();
      this.unwatch = null;
      cancelAnimationFrame(this.lookFrame);
      this.setLook(0, 0);
    },

    // Takes a point on screen. At most one update a frame.
    lookAt(x, y) {
      cancelAnimationFrame(this.lookFrame);
      this.lookFrame = requestAnimationFrame(() => {
        const face = this.$el.querySelector('[data-piece="face"]');
        if (!face) return;
        const box = face.getBoundingClientRect();
        const dx = x - (box.left + box.width / 2);
        const dy = y - (box.top + box.height / 2);
        const distance = Math.hypot(dx, dy);
        const reach = Math.min(1, distance / (box.width || 1)); // looks fully aside from a face away
        this.setLook((dx / (distance || 1)) * reach, (dy / (distance || 1)) * reach);
      });
    },

    // Straight to CSS, so moving the pointer doesn't re-render the egg
    setLook(x, y) {
      if (!this.$el || !this.$el.style) return;
      this.$el.style.setProperty("--look-x", x.toFixed(3));
      this.$el.style.setProperty("--look-y", y.toFixed(3));
    },

    /* ---------- Timers ---------- */

    later(tag, ms, fn) {
      const timer = { tag };
      timer.id = setTimeout(() => {
        this.timers = this.timers.filter((t) => t !== timer);
        fn();
      }, ms);
      this.timers.push(timer);
    },

    cancel(tag) {
      this.timers = this.timers.filter((t) => {
        if (t.tag !== tag) return true;
        clearTimeout(t.id);
        return false;
      });
    },

    teardown() {
      this.stopWatching();
      this.timers.forEach((t) => clearTimeout(t.id));
      this.timers = [];
      if (this.motionQuery && this.motionQuery.removeEventListener) {
        this.motionQuery.removeEventListener("change", this.onMotionChange);
      }
    },

    url(name) {
      return "url(#" + this.uid + "-" + name + ")";
    },
  },
};
</script>

<style scoped>
.ninja-egg {
  display: inline-block;
  max-width: 100%;
  vertical-align: top;
  line-height: 0;
}
/* Effects may paint outside the box, but the box itself never changes size */
.ninja-egg__svg {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 1;
  overflow: visible;
}

/* ---------- Theme colours ---------- */
stop {
  transition: stop-color 0.35s;
}
.c-outfit-hi { stop-color: var(--egg-outfit-hi); }
.c-outfit { stop-color: var(--egg-outfit); }
.c-outfit-lo { stop-color: var(--egg-outfit-lo); }
.c-rim { stop-color: var(--egg-rim); }
.c-accent-hi { stop-color: var(--egg-accent-hi); }
.c-accent { stop-color: var(--egg-accent); }
.c-accent-lo { stop-color: var(--egg-accent-lo); }
.c-skin-hi { stop-color: var(--egg-skin-hi); }
.c-skin { stop-color: var(--egg-skin); }
.c-skin-lo { stop-color: var(--egg-skin-lo); }
.c-blush { stop-color: var(--egg-blush); }
.c-iris { stop-color: var(--egg-iris); }
.c-ink { stop-color: var(--egg-ink); }
.c-metal-hi { stop-color: var(--egg-metal-hi); }
.c-metal { stop-color: var(--egg-metal); }
.c-metal-lo { stop-color: var(--egg-metal-lo); }
.c-aura { stop-color: var(--egg-aura); }

.edge { fill: none; stroke: var(--egg-outfit-hi); stroke-linecap: round; }
.rim { fill: none; }
.cloth-light { fill: none; stroke: #fff; stroke-width: 3; stroke-linecap: round; opacity: 0.28; }
.cloth-fold { fill: none; stroke: var(--egg-accent-lo); stroke-width: 3; stroke-linecap: round; opacity: 0.6; }
.plate { stroke: var(--egg-metal-lo); stroke-width: 1.5; }
.rivets { fill: var(--egg-metal-lo); }
.star__base { fill: #1d1b26; stroke: #1d1b26; stroke-width: 3; stroke-linejoin: round; }
.star__lit { fill: #5d5a70; }
.gem { fill: var(--egg-gem); stroke: #1d1b26; stroke-width: 2; }
.ink { fill: var(--egg-ink); }
.sclera { fill: #fff; stroke: var(--egg-ink); stroke-width: 5; }
.lid-skin { fill: var(--egg-skin); }
.lash { fill: none; stroke: var(--egg-ink); stroke-width: 6; }
.brow { fill: none; stroke: var(--egg-ink); stroke-width: 5.5; stroke-linecap: round; transform-origin: 0 -36px; }
.eye-smile { fill: none; stroke: var(--egg-ink); stroke-width: 8.5; stroke-linecap: round; }
.sweat { fill: #8fd3f7; stroke: #fff; stroke-width: 2; }
.contour { fill: none; stroke: #ffc53a; transition: opacity 0.5s; }
.ghost { fill: none; stroke: var(--egg-rim); stroke-width: 3; stroke-linecap: round; stroke-dasharray: 2 13; transition: opacity 0.4s; }

/* ---------- Pieces ---------- */
.piece {
  transform: translate(var(--x), var(--y)) rotate(var(--r)) scale(var(--s));
  transition: transform 620ms cubic-bezier(0.34, 1.5, 0.64, 1);
}
.piece.is-assembled {
  transform: translate(0, 0) rotate(0deg) scale(1);
}
.piece__float {
  animation: egg-float var(--float) ease-in-out infinite;
}
.piece.is-assembled .piece__float {
  animation: none;
}
@keyframes egg-float {
  0%, 100% { transform: translate(0, 0); }
  25% { transform: translate(4px, -9px); }
  75% { transform: translate(-4px, 9px); }
}

/* ---------- Face ---------- */
.eye-gaze, .eye-inner, .eye-iris, .lid, .brow { transition: transform 0.2s ease-out, opacity 0.12s; }
.eye-iris { transform: translate(calc(var(--look-x, 0) * 4px), calc(var(--look-y, 0) * 4px)); }
.eye-smile, .blush, .sweat { transition: opacity 0.15s; }
.lid { transform-origin: 0 -33px; }
.is-blinking .eye-blink { animation: egg-blink 170ms ease-in-out; }
@keyframes egg-blink {
  45%, 60% { transform: translate(0, 6px) scale(1.06, 0.14); }
}

/* ---------- Ambient ---------- */
.aura { transition: opacity 0.6s; }
.ground { transition: opacity 0.4s; }
.aura__pulse {
  transform-origin: 256px 262px;
  animation: egg-pulse 2.6s ease-in-out infinite;
}
.aura__rays {
  transform-origin: 256px 262px;
  animation: egg-rays 28s linear infinite;
}
.tail { transform-origin: 396px 208px; }
.tail--high { animation: egg-tail 2.7s ease-in-out infinite; }
.tail--low { animation: egg-tail 3.3s -1.1s ease-in-out infinite reverse; }
.is-complete .fx-breathe {
  transform-origin: 256px 452px;
  animation: egg-breathe 3s ease-in-out infinite;
}
@keyframes egg-pulse {
  50% { transform: scale(0.94); opacity: 0.75; }
}
@keyframes egg-rays {
  to { transform: rotate(360deg); }
}
@keyframes egg-tail {
  0%, 100% { transform: rotate(-3deg) scale(1, 0.97); }
  50% { transform: rotate(5deg) scale(0.97, 1.05); }
}
@keyframes egg-breathe {
  50% { transform: scale(1.012, 0.985); }
}

/* ---------- Effects ---------- */
.is-hit .fx-impact {
  transform-origin: 256px 452px;
  animation: egg-impact 340ms ease-out;
}
@keyframes egg-impact {
  30% { transform: scale(1.035, 0.965); }
  65% { transform: scale(0.988, 1.014); }
}
.is-shaking .fx-shake {
  transform-origin: 256px 452px;
  animation: egg-shake 300ms ease-in-out;
}
@keyframes egg-shake {
  15% { transform: translate(-13px, 0) rotate(-3deg); }
  35% { transform: translate(12px, 0) rotate(3deg); }
  55% { transform: translate(-9px, 0) rotate(-2deg); }
  75% { transform: translate(6px, 0) rotate(1.2deg); }
}
.is-celebrating .fx-jump {
  transform-origin: 256px 452px;
  animation: egg-jump 1300ms linear;
}
.is-celebrating .fx-spin {
  transform-origin: 256px 266px;
  animation: egg-spin 1300ms linear;
}
.is-celebrating .ground__shadow {
  transform-origin: 256px 462px;
  animation: egg-shadow 1300ms linear;
}
@keyframes egg-jump {
  0% { transform: translate(0, 0) scale(1, 1); animation-timing-function: ease-out; }
  14% { transform: translate(0, 0) scale(1.09, 0.86); animation-timing-function: ease-out; }
  36% { transform: translate(0, -84px) scale(0.97, 1.04); animation-timing-function: ease-in; }
  56% { transform: translate(0, 0) scale(0.98, 1.03); animation-timing-function: ease-out; }
  64% { transform: translate(0, 0) scale(1.1, 0.87); animation-timing-function: ease-out; }
  76% { transform: translate(0, -24px) scale(0.98, 1.03); animation-timing-function: ease-in; }
  88% { transform: translate(0, 0) scale(1.035, 0.965); animation-timing-function: ease-out; }
  100% { transform: translate(0, 0) scale(1, 1); }
}
@keyframes egg-spin {
  0%, 16% { transform: rotate(0deg); animation-timing-function: ease-in-out; }
  55%, 100% { transform: rotate(360deg); }
}
@keyframes egg-shadow {
  14%, 56%, 64% { transform: scale(1.05); opacity: 1; }
  36% { transform: scale(0.6); opacity: 0.45; }
  76% { transform: scale(0.88); opacity: 0.8; }
}
.particle {
  animation: egg-particle 700ms cubic-bezier(0.15, 0.7, 0.4, 1) both;
}
@keyframes egg-particle {
  0% { transform: translate(0, 0) scale(0.2); opacity: 0; }
  15% { opacity: 1; }
  60% { opacity: 1; }
  100% { transform: translate(var(--px), var(--py)) rotate(120deg) scale(var(--ps)); opacity: 0; }
}

/* ---------- Small sizes: drop detail that would turn to mush ---------- */
.is-small .rivets,
.is-small .cloth-fold { display: none; }
.is-small .star { transform-origin: 256px 159px; transform: scale(1.12); }

/* ---------- Still: animated=false or prefers-reduced-motion ---------- */
.is-still *,
.is-still .piece {
  animation: none !important;
  transition-property: opacity, stop-color !important;
}
@media (prefers-reduced-motion: reduce) {
  .ninja-egg *,
  .ninja-egg .piece {
    animation: none !important;
    transition-property: opacity, stop-color !important;
  }
}
</style>
