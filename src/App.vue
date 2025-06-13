<template>
  <v-scale-screen width="1920" height="1080" delay="200">
    <keep-alive>
      <CesiumView />
    </keep-alive>
  </v-scale-screen>
</template>

<script setup>
import CesiumView from './views/CesiumView.vue'
import VScaleScreen from 'v-scale-screen'
</script>
<style></style>
