import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
  {
    path: '/current_route',
    component: () => import('../views/CurrentRoute.vue'),
  },
]

// 3. 创建路由实例并传递 `routes` 配置

const router = createRouter({
  // 内部提供了 history 模式的实现。为了简单起见，在这里使用 hash 模式。
  history: createWebHashHistory(),
  routes,
})

export default router
