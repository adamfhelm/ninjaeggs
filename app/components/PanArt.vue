<script setup lang="ts">
// A frying pan from above. Hatched eggs are in it, and the rest are outlines.
const props = withDefaults(defineProps<{ eggs?: number; hatched?: number; whole?: boolean }>(), { eggs: 0, hatched: 0 });

const SPOTS: Record<number, [number, number][]> = {
  1: [[92, 78]],
  2: [[64, 78], [120, 78]],
  3: [[62, 64], [122, 64], [92, 100]],
  4: [[62, 60], [122, 60], [62, 98], [122, 98]],
  5: [[50, 74], [92, 54], [134, 74], [68, 106], [116, 106]],
};
const spots = computed(() => SPOTS[props.eggs] ?? []);
const scale = computed(() => (props.eggs === 1 ? 1.5 : props.eggs > 3 ? 0.85 : 1));
</script>

<template>
  <svg class="pan-art" viewBox="0 0 250 156" aria-hidden="true">
    <rect x="160" y="66" width="86" height="24" rx="12" fill="#8a5a34" />
    <circle cx="232" cy="78" r="5" fill="#2b2150" />
    <ellipse cx="92" cy="78" rx="90" ry="70" fill="#7f70b8" />
    <ellipse cx="92" cy="78" rx="80" ry="61" fill="#3a2f66" />
    <g v-if="whole">
      <path d="M26 92 C30 44 66 32 96 34 C130 36 158 58 158 92 C150 108 36 108 26 92Z" fill="#ffc93f" />
      <path d="M26 92 C36 108 150 108 158 92 C150 99 36 99 26 92Z" fill="#e09a1c" />
      <path d="M48 70 C58 54 74 48 90 48" fill="none" stroke="#fff3c4" stroke-width="6" stroke-linecap="round" />
    </g>
    <template v-else>
      <g v-for="([x, y], i) in spots" :key="i" :transform="`translate(${x} ${y}) scale(${scale})`">
        <template v-if="i < hatched">
          <path d="M-24 2 C-26 -14 -10 -20 2 -17 C16 -20 27 -9 23 3 C24 15 10 19 0 16 C-12 20 -24 14 -24 2Z" fill="#fff" />
          <circle r="9" fill="#ffc93f" /><circle cx="-3" cy="-3" r="2.5" fill="#fff3c4" />
        </template>
        <ellipse v-else rx="22" ry="16" fill="none" stroke="#b9abe6" stroke-width="2.5" stroke-dasharray="5 5" />
      </g>
    </template>
  </svg>
</template>
