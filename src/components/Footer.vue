<template>
  <div id="footer">
    <ul>
      <li v-for="item in menus">
        <router-link
          :to="item.path"
          :class="[
            item.isActive ? 'active-item' : '',
            item.name === '首页' ? 'home' : '',
          ]"
          >{{ item.name }}</router-link
        >
      </li>
    </ul>
  </div>
</template>

<script setup>
// 导入路由实例
import router from '@/router'
// 导入菜单数据
import menusData from '@/store/menuData'

import { ref, watch } from 'vue'

// 创建菜单数据的响应式引用
const menus = ref(menusData)

// 监听路由变化，更新菜单项的激活状态
watch(router.currentRoute, (value) => {
  // 遍历并更新菜单项的激活状态
  menus.value = menus.value.map((n) => {
    if (n.path === value.path) {
      // 当前路由路径匹配时，设置为激活状态
      console.log('当前激活的菜单项:', n)
      n.isActive = true
    } else {
      // 其他菜单项设置为非激活状态
      n.isActive = false
    }
    return n
  })
})
</script>
<style scoped>
#footer {
  width: 100%;
  height: 73px;
  position: absolute;
  left: 50%;
  bottom: 0.521vw;
  transform: translateX(-50%);
  background: url('../assets/uiResources/footer.png');
  background-size: cover;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: all;
}

#footer ul .active-item {
  color: #ec9b02;
  font-size: 12px;
}

#footer ul {
  width: 28%;
  display: flex;
  align-items: center;
  justify-content: space-around;
  list-style: none;
  margin-top: 24px;
}

#footer ul a {
  color: #fff;
  font-size: 12px;
  text-decoration: none;
}

#footer ul li {
  color: #fff;
  cursor: pointer;
}

#footer ul a:hover {
  color: rgb(97, 89, 89);
}

#footer ul .home {
  display: inline-block;
  transform: translateY(-3px);
}
</style>
