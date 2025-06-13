import { defineStore } from 'pinia'

export const useLineData = defineStore('lineData', {
  state: () => {
    return {
      lineData: [],
    }
  },
  getters: {
    Viewer() {
      return this.viewer
    },
    Tile() {
      return this.tileset
    },
    // 获取线路显示隐藏信息
    lineDisplay() {
      return this.lineData.map((item) => ({
        name: item.checked,
        id: item.id,
        name: item.name,
      }))
    },
    // 获取全部信息
    allData() {
      return this.lineData
    },
  },
  actions: {
    setData(data) {
      return new Promise((resolve, reject) => {
        this.lineData = data.length ? data : []
        resolve(data)
      })
    },
    setViewer(viewer) {
      return new Promise((resolve, reject) => {
        this.viewer = viewer
        resolve(viewer)
      })
    },
    setTileset(tileset) {
      return new Promise((resolve, reject) => {
        this.tileset = tileset
        resolve(tileset)
      })
    },
  },
})

export const useMeasureData = defineStore('measureData', {
  state: () => {
    return {
      measureData: [],
    }
  },
  getters: {
    // 获取全部信息
    allData() {
      return this.measureData
    },
  },
  actions: {
    setData(data) {
      return new Promise((resolve, reject) => {
        this.measureData = data.length ? data : []
        resolve(data)
      })
    },
  },
})
