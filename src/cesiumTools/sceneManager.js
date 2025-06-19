import * as Cesium from 'cesium'
import { TencentImageryProvider } from './mapPlugin'
import { cartesian3ToDegreesHeight } from './core'
import { CoordTransform } from '@/cesiumTools/mapPlugin.js'
import Timeline from './TimeLine/timeline.js'

// 初始化地图场景
export const initViewer = (container) => {
  // 初始化cesium地图对象viewer
  const viewer = new Cesium.Viewer(container, {
    timeline: false,
    animation: false, // 是否显示动画控件
    baseLayerPicker: false, // 避免token
    infoBox: false, // 是否显示点击要素之后显示的信息
    selectionIndicator: false, //选中元素显示,默认true
    homeButton: false,
    fullscreenButton: false,
    geocoder: false,
    sceneModePicker: false,
    shouldAnimate: true,
    navigationHelpButton: false,
    // 指定上下文
    contextOptions: {
      // 支持使用老版本webgl进行着色器编写
      requestWebgl1: true,
      // 开启纹理采样异性过滤，不开的话，视角越倾斜，越模糊
      allowTextureFilterAnisotropic: true,
      webgl: {
        alpha: false,
        depth: true,
        stencil: false,
        antialias: true,
        powerPreference: 'high-performance',
        premultipliedAlpha: true,
        preserveDrawingBuffer: false,
        failIfMajorPerformanceCaveat: false,
      },
    },
  })

  const options = {
    style: 4, //style: img、1：经典
    crs: 'WGS84',
  }
  // 添加腾讯底图
  viewer.imageryLayers.add(
    new Cesium.ImageryLayer(new TencentImageryProvider(options))
  )
  return viewer
}

/**
 * 设置时间轴控件
 * @param {Cesium.Viewer} viewer - viewer对象。
 */
export const resetTimeLine = (viewer) => {
  const startTime = new Cesium.JulianDate.fromDate(new Date())
  const stopTime = Cesium.JulianDate.addDays(
    startTime,
    2,
    new Cesium.JulianDate()
  )
  viewer.clock.startTime = startTime
  viewer.clock.stopTime = stopTime
  if (!viewer.timelineSelf) {
    const container = document.createElement('div')
    container.className = 'cesium-viewer-timelineContainer'
    viewer.cesiumWidget.container.appendChild(container)
    const timeline = new Timeline(viewer, container, viewer.clock)
    timeline.addEventListener('settime', onTimelineScrubfunction, false)
    // 绑定事件线控件需要先将shouldAnimate暂停
    function onTimelineScrubfunction(e) {
      const clock = e.clock
      clock.currentTime = e.timeJulian
      clock.shouldAnimate = false
    }
    timeline.zoomTo(viewer.clock.startTime, viewer.clock.stopTime)
    viewer.timelineSelf = timeline
  } else {
    // 重设时间轴的范围
    viewer.clock.shouldAnimate = false
    viewer.timelineSelf.zoomTo(viewer.clock.startTime, viewer.clock.stopTime)
  }
}

//
/**
 * 设置后处理效果
 * @param {Cesium.Viewer} viewer - viewer对象。
 */
export const setScene = (viewer) => {
  resetTimeLine(viewer)
  viewer._cesiumWidget._creditContainer.style.display = 'none'
  viewer.postProcessStages.fxaa.enabled = true
  viewer.scene.globe.depthTestAgainstTerrain = true
  // 开启性能调试
  //viewer.scene.debugShowFramesPerSecond = true;
  viewer.scene.globe.shadows = Cesium.ShadowMode.ENABLED

  viewer.shadows = true
  viewer.shadowMap.size = 2048
  viewer.shadowMap.softShadows = false
  viewer.shadowMap.maximumDistance = 4000
  // 支持日照效果
  viewer.scene.sun.show = true
  viewer.scene.globe.enableLighting = true
  viewer.scene.fog.minimumBrightness = 0.5
  viewer.scene.fog.density = 2.0e-4 * 1.2
  viewer.scene.globe.atmosphereLightIntensity = 20
  viewer.scene.globe.atmosphereBrightnessShift = -0.01

  viewer.scene.postProcessStages.bloom.enabled = false
  viewer.scene.postProcessStages.bloom.uniforms.contrast = 119
  viewer.scene.postProcessStages.bloom.uniforms.brightness = -0.4
  viewer.scene.postProcessStages.bloom.uniforms.glowOnly = false
  viewer.scene.postProcessStages.bloom.uniforms.delta = 0.9
  viewer.scene.postProcessStages.bloom.uniforms.sigma = 3.78
  viewer.scene.postProcessStages.bloom.uniforms.stepSize = 5
  viewer.scene.postProcessStages.bloom.uniforms.isSelected = false

  viewer.scene.postProcessStages.ambientOcclusion.enabled = false
  viewer.scene.postProcessStages.ambientOcclusion.uniforms.intensity = 1.5
  viewer.scene.postProcessStages.ambientOcclusion.uniforms.bias = 0.4
  viewer.scene.postProcessStages.ambientOcclusion.uniforms.lengthCap = 0.45
  viewer.scene.postProcessStages.ambientOcclusion.uniforms.stepSize = 1.8
  viewer.scene.postProcessStages.ambientOcclusion.uniforms.blurStepSize = 1.0
}

// 多个3dtiles模型加载
// urls 多个3dtiles模型地址  loadCb 加载完成的回调
// urls<{url,options}>
export const loadTilesets = async (viewer, urls, loadCb) => {
  const tilesets = urls.map((item) => {
    const { url, options } = item
    let params = { url }

    if (typeof options === 'object') {
      Object.assign(params, options)
    }
    const tile = viewer.scene.primitives.add(new Cesium.Cesium3DTileset(params))
    return tile.readyPromise
  })
  let result = await Promise.all(tilesets)
  loadCb && loadCb(result)
}

export const handleDefaultModelEffect = (tile) => {
  // 处理模型着色
  tile.style = new Cesium.Cesium3DTileStyle({
    color: {
      conditions: [
        ['Number(${Elevation})<20', "color('rgb(25, 211, 226)',0.0)"],

        ['Number(${Elevation})>20', "color('rgb(25, 211, 226)',1)"],
        //['true', "color('rgb(42, 122, 237)',1)"]
      ],
      show: false,
    },
  })
  const customShader = new Cesium.CustomShader({
    uniforms: {
      maxHeight: {
        type: Cesium.UniformType.FLOAT,
        value: 660.0,
      },
      minHeight: {
        type: Cesium.UniformType.FLOAT,
        value: 520.0,
      },
      u_isDark: {
        type: Cesium.UniformType.BOOL,
        value: false,
      },
      u_TextureNight: {
        type: Cesium.UniformType.SAMPLER_2D,
        value: new Cesium.TextureUniform({
          url: '/src/assets/night.jpg',
        }),
      },
      u_TextureDay: {
        type: Cesium.UniformType.SAMPLER_2D,
        value: new Cesium.TextureUniform({
          url: '/src/assets/sky.jpg',
        }),
      },
      u_colorTexture: {
        type: Cesium.UniformType.SAMPLER_2D,
        value: new Cesium.TextureUniform({
          url: '/src/assets/color.png',
        }),
      },
    },
    mode: Cesium.CustomShaderMode.MODIFY_MATERIAL,
    lightingModel: Cesium.LightingModel.PBR,
    vertexShaderText: /*glsl*/ `
            void vertexMain(VertexInput vsInput, inout czm_modelVertexOutput vsOutput) {

            }
       `,
    fragmentShaderText: /*glsl*/ `
            vec3 getIBLReflection(vec3 positionEC,vec3 normalEC){
              // 在Cesium中，只需要positionEC
              vec3 eyeToSurfaceDir=normalize(positionEC);
              // 生成一个反射向量
              vec3 direction=reflect(eyeToSurfaceDir,normalEC);
              vec3 coord = normalize(vec3(czm_inverseViewRotation * direction));
              vec3 resCol=vec3(0.);
              // 如果是夜晚，使用夜间的反射贴图
              if(u_isDark){
                resCol=texture2D(u_TextureNight,vec2(coord.x, (coord.z - coord.y) / 3.0)).rgb;
              }else{
                resCol=texture2D(u_TextureDay,vec2(coord.x, (coord.z - coord.y) / 3.0)).rgb;
              }
              return resCol;
            }

            // 夜景下，再添加光带特效
            vec3 getColorStripe(vec3 positionMC,float czm_h){
              vec3 col=vec3(0.1,0.2,0.2);
              float heightInterval=50.;
              float lineWidth=5.;
              // 对z轴坐标和高度取模，这样能实现条纹
              float modRes=mod(positionMC.y,heightInterval);
              float iTime=czm_frameNumber/120.;
              // 构造高亮块的颜色
              // 构造uv坐标，其中v坐标需要给一个时间，不断取颜色
              float textureX=fract(positionMC.x/50.);
              float textureY=fract(positionMC.y/50.)-iTime;
              vec3 highLightCol=texture2D(u_colorTexture,vec2(textureX,textureY)).rgb;
              // modRes小于lineWidth的时候，就说明要高亮
              if(modRes<lineWidth){
                  col=highLightCol;
              }else{
                  col*=czm_h;
              }
              return col;
            }

            void fragmentMain(FragmentInput fsInput,inout czm_modelMaterial material) {
                vec3 positionMC = fsInput.attributes.positionMC;
                vec3 positionEC=fsInput.attributes.positionEC;
                vec3 normalEC=fsInput.attributes.normalEC;
                // 环境光强度因子
                float ambientCoefficient = 0.3;
                // 漫反射光照因子
                float diffuseCoefficient = max(0.0, dot(normalEC, czm_sunDirectionEC));
                float _baseHeight = minHeight; // 物体的基础高度，需要修改成一个合适的建筑基础高度
                float _heightRange = maxHeight; // 高亮的范围(_baseHeight ~ _baseHeight + _heightRange)
                float _glowRange = maxHeight; // 光环的移动范围(高度)
                // 建筑基础色
                float czm_height = positionMC.y - _baseHeight -65.0;
                // 得到取值范围0-1的高度
                float czm_h=czm_height/_heightRange;
                float bottomColor= czm_height / _heightRange*2.0;
                vec3 resCol=material.diffuse;
                // 夜间效果
                if(u_isDark){
                  // 房顶给固定颜色增加立体感
                  if(czm_height<29.0) {
                    resCol *= vec3(bottomColor);
                  }else{
                    resCol *= vec3(czm_h); // 渐变
                  }
                  // 动态光环
                  float iTime=fract(czm_frameNumber/240.0);
                  iTime=abs(fract(iTime)*2.0-1.0);
                  float czm_diff=step(0.002,abs(czm_h-iTime));
                  float birghtness=(1.0-czm_diff)*10.0;
                  // 获取IBL反射贴图(夜景)
                  vec3 IBLCol=getIBLReflection(positionEC,normalEC);
                  resCol=mix(resCol,IBLCol,0.5);
                  vec3 colorStripe=getColorStripe(positionMC,czm_h);
                  // 给到一个动态光环
                  resCol += (resCol * birghtness);
                  resCol +=colorStripe*3.;
                }else{
                  // 白天，添加一个phong光照模型
                  vec3 IBLCol=getIBLReflection(positionEC,normalEC); 
                  resCol *= vec3(czm_h);
                  resCol=mix(resCol,IBLCol,0.5);
                  // 添加上基本的光照模型
                  resCol *= min(diffuseCoefficient + ambientCoefficient, 1.0);
                }
                material.diffuse=resCol;
                material.alpha=1.0;
            }
         `,
  })
  tile.customShader = customShader
}

// 自定义primitive实现昼夜水面
export const renderWater = async (viewer) => {
  const src = '/src/assets/water.json'
  const data = await new Cesium.GeoJsonDataSource.load(src)
  // data是一个entityDataSource
  const entities = data.entities.values
  // 构造primitive
  const instances = []
  entities.forEach((ent) => {
    // 获取到每个水面多边形的坐标
    const hierarchy = ent.polygon.hierarchy.getValue()
    let positions = hierarchy.positions
    // 坐标系对应问题，使用工具进行矫正
    positions = positions.map((position) => {
      const [lng, lat] = cartesian3ToDegreesHeight(position)
      const newPos = CoordTransform.GCJ02ToWGS84(lng, lat)
      // 新的坐标转笛卡尔
      return new Cesium.Cartesian3.fromDegrees(newPos[0], newPos[1], 0)
    })

    const instance = new Cesium.GeometryInstance({
      geometry: new Cesium.PolygonGeometry({
        polygonHierarchy: new Cesium.PolygonHierarchy(positions),
        extrudedHeight: 5,
        height: 1,
      }),
    })
    instances.push(instance)
  })
  const appearance = new Cesium.MaterialAppearance({
    material: new Cesium.Material({
      fabric: {
        type: 'WaterSelf',
        uniforms: {
          baseWaterColor: new Cesium.Color(0.0, 0.5, 0.9, 0.8),
          blendColor: new Cesium.Color(0.0, 1.0, 0.699, 1.0),
          specularMap: Cesium.Material.DefaultImageId,
          normalMap: '/src/assets/waterNormals.jpg',
          frequency: 3000.0,
          animationSpeed: 0.05,
          amplitude: 1.0,
          specularIntensity: 0.7,
          fadeFactor: 1.0,
          u_isDark: false,
        },
        source: /*glsl*/ `
          #define TAU 6.28318530718
          #define MAX_ITER 5

          uniform sampler2D specularMap;
          uniform sampler2D normalMap;
          uniform vec4 baseWaterColor;
          uniform vec4 blendColor;
          uniform float frequency;
          uniform float animationSpeed;
          uniform float amplitude;
          uniform float specularIntensity;
          uniform float fadeFactor;

          struct Water{
            vec3 waterCol;
            float alpha;
            vec3 normal;
            float specular;
            float shininess;
          };
          // cesium源码中的water.glsl
          Water getWaterNormalCol(czm_materialInput materialInput){
            Water water;
            float time = czm_frameNumber * animationSpeed;
            // fade is a function of the distance from the fragment and the frequency of the waves
            float fade = max(1.0, (length(materialInput.positionToEyeEC) / 10000000000.0) * frequency * fadeFactor);
            float specularMapValue = texture2D(specularMap, materialInput.st).r;
            // note: not using directional motion at this time, just set the angle to 0.0;
            vec4 noise = czm_getWaterNoise(normalMap, materialInput.st * frequency, time, 0.0);
            vec3 normalTangentSpace = noise.xyz * vec3(1.0, 1.0, (1.0 / amplitude));
            // fade out the normal perturbation as we move further from the water surface
            normalTangentSpace.xy /= fade;
            // attempt to fade out the normal perturbation as we approach non water areas (low specular map value)
            normalTangentSpace = mix(vec3(0.0, 0.0, 50.0), normalTangentSpace, specularMapValue);
            
            normalTangentSpace = normalize(normalTangentSpace);
            
            // get ratios for alignment of the new normal vector with a vector perpendicular to the tangent plane
            float tsPerturbationRatio = clamp(dot(normalTangentSpace, vec3(0.0, 0.0, 1.0)), 0.0, 1.0);
            float alpha=mix(blendColor.a, baseWaterColor.a, specularMapValue) * specularMapValue;
            vec3 col=mix(blendColor.rgb, baseWaterColor.rgb, specularMapValue);
            col+= (0.1 * tsPerturbationRatio);
            water.waterCol=col;
            water.alpha=alpha;
            water.normal= normalize(materialInput.tangentToEyeMatrix * normalTangentSpace);
            water.specular=specularIntensity;
            water.shininess=10.0;
            return water;
          }
          // 搬运自shaderToy
          vec3 getNightWaterCol(czm_materialInput materialInput){
            vec2 uv=materialInput.st;
            uv*=5.0;
            #ifdef SHOW_TILING
	          vec2 p = mod(uv*TAU*2.0, TAU)-250.0;
            #else
            vec2 p = mod(uv*TAU, TAU)-250.0;
            #endif
	          vec2 i = vec2(p);
	          float c = 1.0;
	          float inten = .005;
            float iTime = czm_frameNumber * animationSpeed;
            float time = iTime * .5+23.0;
	          for (int n = 0; n < MAX_ITER; n++) 
	          {
	          	float t = time * (1.0 - (3.5 / float(n+1)));
	          	i = p + vec2(cos(t - i.x) + sin(t + i.y), sin(t - i.y) + cos(t + i.x));
	          	c += 1.0/length(vec2(p.x / (sin(i.x+t)/inten),p.y / (cos(i.y+t)/inten)));
	          }
	          c /= float(MAX_ITER);
	          c = 1.17-pow(c, 1.4);
	          vec3 colour = vec3(pow(abs(c), 8.0));
              colour = clamp(colour + vec3(0.0, 0.35, 0.5), 0.0, 1.0);
          
	          #ifdef SHOW_TILING
	          // Flash tile borders...
	          vec2 pixel = 2.0 / gl_FragCoord.xy;
	          uv *= 2.0;
	          float f = floor(mod(iTime*.5, 2.0)); 	// Flash value.
	          vec2 first = step(pixel, uv) * f;		   	// Rule out first screen pixels and flash.
	          uv  = step(fract(uv), pixel);				// Add one line of pixels per tile.
	          colour = mix(colour, vec3(1.0, 1.0, 0.0), (uv.x + uv.y) * first.x * first.y); // Yellow line
	          #endif
            return colour;
          }

          czm_material czm_getMaterial(czm_materialInput materialInput)
          {
              czm_material material = czm_getDefaultMaterial(materialInput);
              // 获取cesium官方提供的水面材质
              Water water=getWaterNormalCol(materialInput);
              vec3 waterNight=getNightWaterCol(materialInput);
              if(u_isDark){
                material.diffuse = waterNight;
                material.alpha=1.0;
              }else{
                // fade out water effect as specular map value decreases
                material.alpha = water.alpha;
                material.diffuse=water.waterCol;
                material.normal =water.normal;
                material.specular = water.specular;
                material.shininess = water.shininess;
              }
              return material;
          }

                  `,
      },
    }),
  })
  return viewer.scene.primitives.add(
    new Cesium.GroundPrimitive({
      geometryInstances: instances,
      appearance,
    })
  )
}

/**
 * 实现早晚变化效果
 * @param {Cesium.Viewer} viewer - viewer对象。
 * @param {Cesium.Cesium3DTileset} tileset 当前的3d瓦片
 * @param {Cesium.Primitive} waterPrimitive 水面的primitive
 */
export const handleUpdateScene = (viewer, tileset, waterPrimitive) => {
  let _angle = 0
  // 更新场景
  const updateScene = () => {
    // 从世界坐标原点到太阳的单位向量
    const sunDirection = Cesium.Cartesian3.normalize(
      viewer.scene.sun._boundingVolume.center,
      new Cesium.Cartesian3()
    )
    // 世界坐标到相机的单位向量
    const cameraDirection = Cesium.Cartesian3.normalize(
      viewer.camera.position,
      new Cesium.Cartesian3()
    )
    // 点乘相机到太阳光两个向量，确定夹角,如果夹角余弦小于0，说明到了晚上，渲染夜间效果
    const angle = parseFloat(
      Cesium.Cartesian3.dot(cameraDirection, sunDirection).toFixed(3)
    )
    if (angle === _angle) return false
    viewer.postProcessStages.bloom.enabled = false
    viewer.scene.postProcessStages.ambientOcclusion.enabled = true
    tileset.customShader.uniforms.u_isDark.value = false
    const value = Cesium.Math.clamp(angle, 0, 1)
    const imageryLayer = viewer.imageryLayers.get(0)
    if (imageryLayer) {
      imageryLayer.brightness = value + 0.3
    }
    if (waterPrimitive) {
      waterPrimitive.appearance.material.uniforms.u_isDark =
        angle < 0 ? true : false
    }
    if (angle < 0) {
      viewer.postProcessStages.bloom.enabled = true
      viewer.scene.postProcessStages.ambientOcclusion.enabled = false
      tileset.customShader.uniforms.u_isDark.value = true
    }
    _angle = angle
  }
  viewer.scene.postRender.addEventListener(() => updateScene())
}

// 视角飞到全局
export const flyToDefaultView = (viewer) => {
  viewer.camera.flyTo({
    destination: Cesium.Cartesian3.fromDegrees(113.95, 30.19, 34000),
    duration: 2,
    orientation: {
      heading: Cesium.Math.toRadians(35.0),
      pitch: Cesium.Math.toRadians(-37.0),
      roll: 0.0,
    },
  })
}
