<template>
  <video
    id="videoElement"
    style="background-color: rgba(10, 0, 0, 0); height: 300px; width: 100%"
  ></video>
</template>

<script setup>
// import flvjs from 'flv.js'
import { onMounted } from 'vue'

const props = defineProps({
  src: {
    type: String,
    default: '/src/assets/sample-video.flv',
  },
})

onMounted(() => {
  console.log(flvjs)
  if (flvjs.isSupported()) {
    let videoElement = document.getElementById('videoElement')
    let flvPlayer = flvjs.createPlayer({
      type: 'flv',
      // url: 'http://yunxianchang.live.ujne7.com/vod-system-bj/TLaf2cc9d469939803949187b46da16c45.flv'
      url: props.src,
    })
    flvPlayer.attachMediaElement(videoElement)
    flvPlayer.load()
    flvPlayer.play()
  }
})
</script>
<style scoped></style>
