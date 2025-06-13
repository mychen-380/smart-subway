<template>
  <div id="cesium-viewer">
    <slot />
  </div>
</template>

<script setup>
import * as Cesium from 'cesium'
import { onMounted, markRaw } from 'vue'
import app from '../main'
import {
  initViewer,
  setScene,
  loadTilesets,
  handleDefaultModelEffect,
  flyToDefaultView,
} from '@/cesiumTools/sceneManager'
import { useLineData } from '@/store'
import { getWeather } from '@/api/line.js'

const lineDataStore = useLineData()

//初始化cesium实例
Cesium.Ion.defaultAccessToken =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiJhOWQzZjRiZS0xYmMyLTRiZmMtYjY4Yy0xNzBiYzUwZmMzODgiLCJpZCI6MzA0MzgyLCJpYXQiOjE3NDc3MzI5OTl9.r34QLnFKSLobsYiFCeSKJJ8ugnCBAfp7ayNQLfeCW8U'

onMounted(async () => {
  const viewer = initViewer('cesium-viewer')
  const data = await getWeather()
  console.log(data)

  setScene(viewer)
  flyToDefaultView(viewer)
  const modelUrls = [
    {
      url: 'http://localhost:666/public/wuhan/tileset.json',
      options: {},
    },
  ]
  lineDataStore.setViewer(markRaw(viewer))
  // 加载多个3dtiles
  await loadTilesets(viewer, modelUrls, (tilesets) => {
    handleDefaultModelEffect(tilesets[0])
    lineDataStore.setTileset(markRaw(tilesets[0]))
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
