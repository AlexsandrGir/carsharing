<template>
  <div class="unlock-container" :class="{ 'final-bg': isFinalState }">
    
    <transition name="fade">
      <div v-if="isUnlocked" class="model-title-container">
        <span class="brand-line">Mercedes-Benz</span>
        <span class="model-line">{{ modelSubName }}</span>
      </div>
    </transition>

    <transition name="fade">
      <div v-if="!isFinalState" class="neon-bg"></div>
    </transition>

    <div class="car-wrapper" :class="{ 'car-final': isFinalState }">
      <img :src="blackCarImage" class="car-img car-base" />
      <img 
        :src="colorCarImage" 
        class="car-img car-overlay" 
        :class="{ 'show-color': isUnlocked }" 
      />
    </div>

    <div class="status-text-wrapper">
      <span class="status-text">{{ statusText }}</span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import vkBridge from '@vkontakte/vk-bridge'

import blackFront from '@/assets/black_front.png'
import blackFrontAmg from '@/assets/black_front_amg.png'
import front from '@/assets/front.png'
import frontAmg from '@/assets/front_amg.png'

const route = useRoute()
const router = useRouter()

const isUnlocked = ref(false)
const isFinalState = ref(false)
const fullCarModel = ref(route.query.model || 'Mercedes-Benz G-63 AMG')

const modelSubName = computed(() => {
  return fullCarModel.value.replace(/Mercedes-Benz/gi, '').trim()
})

const isAMG = computed(() => fullCarModel.value.toLowerCase().includes('amg'))
const blackCarImage = computed(() => isAMG.value ? blackFrontAmg : blackFront)
const colorCarImage = computed(() => isAMG.value ? frontAmg : front)

// Автоматическая анимация при входе
onMounted(() => {
  // 1. Начало: легкая вибрация
  if (vkBridge.supports('VKWebAppTapticImpactOccurred')) {
    vkBridge.send('VKWebAppTapticImpactOccurred', { style: 'medium' });
  }

  // 2. Через 800мс "зажигаем" фары и цвет
  setTimeout(() => {
    isUnlocked.value = true
    if (vkBridge.supports('VKWebAppTapticImpactOccurred')) {
      vkBridge.send('VKWebAppTapticImpactOccurred', { style: 'heavy' });
    }
  }, 800)
  
  setTimeout(() => {
    goToMain()
  }, 2000)
})

const goToMain = () => {
  router.push({
    path: '/control', // Убедись, что путь совпадает с роутом MainControl.vue
    query: { model: fullCarModel.value }
  })
}
</script>

<style scoped>
.unlock-container {
  width: 100vw;
  height: 100dvh;
  background: #000000;
  position: relative;
  overflow: hidden;
  transition: background 0.5s ease-in-out;
  display: flex;
  justify-content: center;
}

.final-bg {
  background: #191C21 !important;
}

.neon-bg {
  position: absolute;
  width: 80vw;
  height: 30vh;
  top: 15vh;
  left: 50%;
  transform: translateX(-50%);
  background: radial-gradient(
    circle, 
    rgba(77, 163, 222, 0.2) 0%, 
    rgba(77, 163, 222, 0) 75%
  );
  filter: blur(70px);
  z-index: 1;
}

.model-title-container {
  position: absolute;
  width: 90%;
  top: 15vh;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  z-index: 10;
  text-align: center;
}

.brand-line {
  font-family: 'Montserrat', sans-serif;
  font-weight: 700;
  font-size: 28px;
  color: #FFFFFF;
  letter-spacing: 1px;
}

.model-line {
  font-family: 'Gros Ventre';
  font-weight: 400;
  font-size: 20px;
  color: #FFFFFF;
  margin-top: 5px;
}

.car-wrapper {
  position: absolute;
  width: 280px;
  height: auto;
  top: 50vh;
  left: 50%;
  transform: translate(-50%, -50%);
  transition: all 1.2s cubic-bezier(0.34, 1.56, 0.64, 1);
  z-index: 5;
}

.car-final {
  width: 380px;
  top: 52vh;
}

.car-img {
  width: 100%;
  height: auto;
  object-fit: contain;
  position: relative;
}

.car-overlay {
  position: absolute;
  top: 0;
  left: 0;
  opacity: 0;
  transition: opacity 0.8s ease-in-out;
}

.show-color {
  opacity: 1;
}

/* Статус-текст снизу */
.status-text-wrapper {
  position: absolute;
  bottom: 10vh;
  width: 100%;
  text-align: center;
  z-index: 20;
}

.status-text {
  font-family: 'Montserrat', sans-serif;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.5);
  text-transform: uppercase;
  letter-spacing: 2px;
}

/* Анимации перехода */
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.8s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}
</style>