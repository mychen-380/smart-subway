<template>
  <v-scale-screen width="1920" height="1080" delay="200">
    <!--keep-alive用于缓存CesiumView组件，避免切换时销毁重建，提高性能-->
    <keep-alive>
      <CesiumView />
    </keep-alive>
    <HomePage />
  </v-scale-screen>
</template>

<script setup>
import CesiumView from './views/CesiumView.vue'
import VScaleScreen from 'v-scale-screen'
import HomePage from './views/HomePage.vue'
</script>
<style></style>
