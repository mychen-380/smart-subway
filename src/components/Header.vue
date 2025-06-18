<template>
  <div id="header">
    <div class="leftTool">
      <i class="iconfont metro-dingwei" style="color: #eb9a02"></i>
      <span style="margin-right: 20px; margin-left: 10px">武汉市</span>
      <span
        style="margin-right: 15px; margin-left: 15px; letter-spacing: 2px"
        >{{ currentDate }}</span
      >
      <span style="margin-right: 15px; margin-left: 15px">{{
        currentWeek
      }}</span>
      <span style="margin-right: 15px; margin-left: 15px">{{
        currentSecond
      }}</span>
    </div>
    <div class="title">地铁三维可视化管控平台</div>
    <div class="rightTool">
      <i :class="['iconfont', weatherIcon, 'icon']"></i>
      <span style="margin: 0 10px">{{ weather }}</span>
      <span>{{ temp }}℃</span>
    </div>
  </div>
</template>

<script setup>
// 导入日期处理库
import dayjs from 'dayjs'
// 导入 Vue 组合式 API
import { ref, onMounted, computed, onUnmounted } from 'vue'
// 导入天气获取 API
import { getWeather } from '@/api/line.js'

// 定义定时器引用
const timer = ref(null)
// 星期映射表：英文到中文的转换
const weekMap = {
  Monday: '星期一',
  Tuesday: '星期二',
  Wednesday: '星期三',
  Thursday: '星期四',
  Friday: '星期五',
  Saturday: '星期六',
  Sunday: '星期日',
}

// 初始化时间相关的响应式数据
let currentDate = ref(dayjs().format('YYYY/MM/DD')) // 当前日期
let currentWeek = ref(weekMap[dayjs().format('dddd')]) // 当前星期
let currentSecond = ref(dayjs().format('HH:mm:ss')) // 当前时间（24小时制）
// 初始化天气相关的响应式数据
const weather = ref('晴') // 天气状态
const temp = ref(0) // 温度

// 计算属性：根据天气状态返回对应的图标类名
const weatherIcon = computed(() => {
  return weatherMap[weather.value]
})

// 天气状态到图标类名的映射表
const weatherMap = {
  晴: 'metro-qingtian',
  雨: 'metro-yutian',
  雪: 'metro-xuetian',
  阴: 'metro-duoyun',
}

// 组件挂载时的处理
onMounted(async () => {
  // 设置定时器，每 100ms 更新一次时间显示
  timer.value = setInterval(() => {
    currentDate.value = dayjs().format('YYYY/MM/DD')
    currentWeek.value = weekMap[dayjs().format('dddd')]
    currentSecond.value = dayjs().format('HH:mm:ss')
  }, 100)

  // 获取天气数据
  const weather = await getWeather()
  console.log('获取天气信息:', weather)
  // 使用可选链操作符设置天气状态，如果获取失败则默认为晴
  weather.value = weather.lives[0]?.weather || '晴'
  temp.value = weather.lives[0]?.temperature || 0
})

// 组件卸载时的清理工作
onUnmounted(() => {
  // 清除定时器，避免内存泄漏
  timer.value && clearInterval(timer.value)
})
</script>
<style scoped lang="scss">
#header {
  width: 100%;
  height: 57px;
  position: absolute;
  top: 0;
  left: 0;
  background: url('../assets/uiResources/header.png');
  background-size: cover;
  display: flex;
  justify-content: center;
}

#timeline {
  width: 200px;
  height: 30px;
  pointer-events: all;
}

.title {
  font-family: '等线Bold';
  font-size: 26px;
  font-weight: bold;
  font-stretch: normal;
  letter-spacing: 2px;
  background: rgb(255, 255, 255);
  background-image: linear-gradient(
    180deg,
    rgba(255, 255, 255, 1) 9%,
    rgba(211, 156, 50, 1) 57%
  );
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  margin-top: 3px;
}

.leftTool {
  width: 26%;
  height: 70%;
  position: absolute;
  left: 0;
  top: 0;
  display: flex;
  align-items: center;
  color: #fff;
  padding-left: 20px;
  font-size: 15px;
}

.rightTool {
  width: 26%;
  height: 70%;
  position: absolute;
  right: 0;
  top: 0;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  font-size: 12px;
  color: #fff;
  margin-right: 20px;
}

.icon {
  font-family: '等线Bold';
  font-size: 16px;
  font-weight: bold;
  font-stretch: normal;
  background: rgb(255, 255, 255);
  background-image: linear-gradient(
    180deg,
    rgba(255, 255, 255, 1) 9%,
    rgba(211, 156, 50, 1) 57%
  );
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  margin-right: 10px;
}
</style>
