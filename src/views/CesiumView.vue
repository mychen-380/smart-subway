<template>
  <div id="cesium-viewer">
    <slot />
  </div>
</template>

<script setup>
import * as Cesium from 'cesium'
import { onMounted, markRaw } from 'vue'
import {
  initViewer,
  setScene,
  loadTilesets,
  handleDefaultModelEffect,
  flyToDefaultView,
} from '@/cesiumTools/sceneManager'
import { useLineData } from '@/store'

const lineDataStore = useLineData()

//初始化cesium实例
Cesium.Ion.defaultAccessToken =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiJhOWQzZjRiZS0xYmMyLTRiZmMtYjY4Yy0xNzBiYzUwZmMzODgiLCJpZCI6MzA0MzgyLCJpYXQiOjE3NDc3MzI5OTl9.r34QLnFKSLobsYiFCeSKJJ8ugnCBAfp7ayNQLfeCW8U'

onMounted(async () => {
  const viewer = initViewer('cesium-viewer')

  lineDataStore.setViewer(markRaw(viewer))
  setScene(viewer)

  // 先飞行到默认视角，不等待模型加载
  flyToDefaultView(viewer)

  const modelUrls = [
    {
      url: 'http://localhost:666/public/wuhan/tileset.json',
      options: {},
    },
  ]
  // 加载多个3dtiles
  await loadTilesets(viewer, modelUrls, (tilesets) => {
    if (tilesets && tilesets[0]) {
      handleDefaultModelEffect(tilesets[0])
      lineDataStore.setTileset(markRaw(tilesets[0]))
    }
  })
})
</script>
<style>
#cesium-viewer {
  width: 100%;
  height: 100%;
  pointer-events: all;
}
</style>
