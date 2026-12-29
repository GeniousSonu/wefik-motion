<script setup>
import { nextTick, ref } from 'vue'
import { flow } from '@/lib/wefik/wasp-flow'

const list = ref(null)
const loaves = ref(['Rye', 'Sourdough', 'Focaccia'])

function turn() {
  flow(
    () => {
      loaves.value = [...loaves.value].reverse()
      return nextTick()
    },
    { root: list.value },
  )
}
</script>

<template>
  <button @click="turn">Turn round</button>
  <ul ref="list">
    <li v-for="loaf in loaves" :key="loaf">{{ loaf }}</li>
  </ul>
</template>
