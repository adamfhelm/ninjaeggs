<script setup lang="ts">
defineProps<{ egg: EggSummary }>();
</script>

<template>
  <dl class="price">
    <div><dt>Time</dt><dd>{{ egg.minutes }} minutes or less</dd></div>
    <div><dt>Cost</dt><dd>{{ egg.cost }}</dd><dd v-if="egg.costNote" class="quiet">{{ egg.costNote }}</dd></div>
  </dl>
</template>
