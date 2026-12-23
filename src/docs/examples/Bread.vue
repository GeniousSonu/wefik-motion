<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { enter, scope } from '@/lib/wefik/wasp'

const list = ref(null)
let made

onMounted(() => {
  made = scope(() => enter('li', 'rise', { stagger: 0.08 }), list.value)
})
onUnmounted(() => made.revert())
</script>

<template>
  <ul ref="list">
    <li>Sourdough</li>
    <li>Rye</li>
  </ul>
</template>
