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
  handleUpdateScene,
  handleDefaultModelEffect,
  flyToDefaultView,
  renderWater,
} from '../cesiumTools/sceneManager.js'
import { getLine } from '../api/line.js'
import { useLineData } from '../store/index.js'
import { renderLines } from '../cesiumTools/effectController.js'

const lineDataStore = useLineData()

//初始化cesium实例
Cesium.Ion.defaultAccessToken =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiJlNGFmZmUyOS01NGEyLTRlMDktYWUzYS05OGZkOWIyNWM1MjAiLCJpZCI6MzA0MzgyLCJpYXQiOjE3NDc3MzI3MjN9.BXVAPhM2Z90Hea1ruLrNPS7GiMelXNwmii6Hsz76M_o'

onMounted(async () => {
  const viewer = initViewer('cesium-viewer')
  setScene(viewer)
  flyToDefaultView(viewer)
  const modelUrls = [
    {
      url: 'http://localhost:666/public/wuhan/tileset.json',
      options: {},
    },
  ]
  lineDataStore.setViewer(markRaw(viewer))
  // 加载线路数据
  const lineData = await getLine()
  lineDataStore.setData(lineData)
  // 渲染地铁线路
  if (Array.isArray(lineData)) {
    lineData.forEach((line) => {
      if (line.paths && line.paths.length > 1) {
        renderLines(viewer, {
          positions: line.paths,
          color: line.color,
          name: line.name || 'line',
        })
      }
    })
  }
  // 加载多个3dtiles
  await loadTilesets(viewer, modelUrls, async (tilesets) => {
    handleDefaultModelEffect(tilesets[0])
    lineDataStore.setTileset(markRaw(tilesets[0]))
    const waterPrimitive = await renderWater(viewer)
    // 添加一个事件，监听白天和夜晚
    handleUpdateScene(viewer, tilesets[0], waterPrimitive)
  })
})
</script>
<style>
#cesium-viewer {
  width: 100%;
  height: 100%;
  pointer-events: all;
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  z-index: 2;
}
</style>
