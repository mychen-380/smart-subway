import axios from 'axios'
const api = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL, // 所有请求的公共地址部分
  headers: { 'Content-Type': 'application/json;charset=UTF-8' },
  timeout: 30000, // 请求超时时间
})

api.interceptors.request.use(
  (config) => {
    // config 请求的所有信息
    return config // 将配置完成的config对象返回出去 如果不返回 请求讲不会进行
  },
  (err) => {
    // 请求发生错误时的相关处理 抛出错误
    Promise.reject('请求失败：', err)
  }
)

api.interceptors.response.use(
  (response) => {
    const data = response.data
    console.log(data)
    if (data.code === 200 || data.info === 'OK') {
      return data
    } else {
      return Promise.reject(data)
    }
  },
  (err) => {
    return Promise.reject(err.response)
  }
)

export default api
