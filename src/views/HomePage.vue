<template>
  <div class="home">
    <Header></Header>
  </div>
</template>

<script setup>
import Header from '../components/Header.vue'
</script>

<style scoped>
.home {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 10;
}
</style>
