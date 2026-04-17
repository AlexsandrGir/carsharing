<template>
  <div class="app-wrapper">
    <div class="control-container">
      
      <header class="top-nav">
        <img src="@/assets/shark-drive.png" class="header-logo" alt="Logo" />
        <div class="profile-icon" @click="goToProfile">
          <img :src="userPhoto" @error="onAvatarError" alt="Profile" />
        </div>
      </header>

      <section class="car-section">
        <img :src="currentCarImage" class="car-image" alt="Car" />
        
        <div class="car-info">
            <div class="car-brand">{{ carBrand }}</div>
            <div class="car-model">{{ carModel }}</div>
            <div class="plate-number">{{ plateNumber }}</div>
        </div>

        <div class="action-buttons">
          <button class="action-btn" @click="toggleLock" aria-label="Lock">
            <img :src="isLocked ? lockOn : lockOff" />
          </button>
          <button class="action-btn" @click="toggleTrunk" aria-label="Trunk">
            <img :src="isTrunkOpen ? bagageOn : bagageOff" />
          </button>
          <button class="action-btn" @click="toggleB6" aria-label="B6">
            <img :src="toggles.b6 ? b6_on : b6_off" />
          </button>
        </div>
      </section>

      <main class="control-card">
        <div class="card-grid">
          
          <div class="left-controls">
            <button class="rect-btn" @click="toggleB4" aria-label="B4">
              <img :src="toggles.b4 ? b4_on : b4_off" alt="B4" />
            </button>
            <button class="rect-btn" @click="toggleB5" aria-label="B5">
              <img :src="toggles.b5 ? b5_on : b5_off" alt="B5" />
            </button>
            <button class="rect-btn" @click="toggleTimeMode" aria-label="Timer">
              <img :src="isWaiting ? timepanelOn : timepanelOff" alt="Timer" />
            </button>
          </div>

          <div class="right-panel">
            <div class="timers-row">
              <div class="timer-box" :class="{ active: !isWaiting }">
                <span class="timer-label">В ПУТИ</span>
                <span class="timer-value">{{ formattedDriveTime }}</span>
              </div>
              <div class="timer-box" :class="{ active: isWaiting }">
                <span class="timer-label">ОЖИДАНИЕ</span>
                <span class="timer-value">{{ formattedWaitTime }}</span>
              </div>
            </div>
            
            <div class="fuel-panel">
              <div class="fuel-header">
                <img src="@/assets/fuel-icon.png" class="fuel-icon" alt="Fuel" />
              </div>
              <div class="fuel-info">
                <span class="fuel-current">{{ currentFuel }}</span>
                <span class="fuel-unit">л</span>
                <span class="fuel-total">/{{ maxFuel }}</span>
              </div>
              <div class="fuel-progress">
                <div class="fuel-fill" :style="{ width: fuelPercentage + '%' }"></div>
              </div>
            </div>
          </div>
        </div>

        <div class="widgets-row">
          <button class="widget-btn bell" @click="triggerAlarm" aria-label="Bell">
            <img src="@/assets/bell.png" alt="Bell" class="widget-full-img" />
          </button>
          
          <div class="temp-widget">
            <button class="temp-btn down" @click="decreaseTemp" aria-label="Decrease temperature">
              <span class="triangle left"></span>
            </button>
            <div class="temp-display">
              <div class="temp-interior">
                <span class="temp-value">{{ interiorTemp }}°</span>
              </div>
              <div class="temp-exterior">
                <span class="temp-outdoor">+{{ exteriorTemp }}°</span>
                <span class="outdoor-label">за окном</span>
              </div>
            </div>
            <button class="temp-btn up" @click="increaseTemp" aria-label="Increase temperature">
              <span class="triangle right"></span>
            </button>
          </div>
          
          <button class="widget-btn nav" @click="openNavPicker" aria-label="Navigator">
            <img src="@/assets/navigator.png" alt="Navigator" class="widget-full-img" />
          </button>
        </div>
      </main>

      <nav class="footer-nav">
        <div class="nav-bar">
          <img 
            :src="getAsset('b1', activeTab === 'b1' ? 'on' : 'off')" 
            class="nav-icon" 
            :class="{ active: activeTab === 'b1' }"
            @click="selectTab('b1')"
            alt="b1"
          />
          <img 
            :src="getAsset('b2', activeTab === 'b2' ? 'on' : 'off')" 
            class="nav-icon" 
            :class="{ active: activeTab === 'b2' }"
            @click="selectTab('b2')"
            alt="b2"
          />
          <img 
            :src="getAsset('b3', activeTab === 'b3' ? 'on' : 'off')" 
            class="nav-icon" 
            :class="{ active: activeTab === 'b3' }"
            @click="selectTab('b3')"
            alt="b3"
          />
        </div>
      </nav>

    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import vkBridge from '@vkontakte/vk-bridge'

// ===== CONFIG =====
// ✅ Замените на реальный адрес вашего бэкенда
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'


// ===== ASSETS IMPORTS =====
import car1 from '@/assets/car1.png'
import car2 from '@/assets/car2.png'
import lockOn from '@/assets/lock_on.png'
import lockOff from '@/assets/lock_off.png'
import bagageOn from '@/assets/bagage_on.png'
import bagageOff from '@/assets/bagage_off.png'
import timepanelOn from '@/assets/timepanel_on.png'
import timepanelOff from '@/assets/timepanel_off.png'
import b1_on from '@/assets/b1_on.png'
import b1_off from '@/assets/b1_off.png'
import b2_on from '@/assets/b2_on.png'
import b2_off from '@/assets/b2_off.png'
import b3_on from '@/assets/b3_on.png'
import b3_off from '@/assets/b3_off.png'
import b4_on from '@/assets/b4_on.png'
import b4_off from '@/assets/b4_off.png'
import b5_on from '@/assets/b5_on.png'
import b5_off from '@/assets/b5_off.png'
import b6_on from '@/assets/b6_on.png'
import b6_off from '@/assets/b6_off.png'

const router = useRouter()
const route = useRoute()

// ===== STATE =====
const syncTimeout = ref(null); // ✅ Объявляем как ref для реактивности
const apiUserId = ref(null)
const activeTripId = ref(null) // ✅ ID активной поездки с бэкенда
const isSynced = ref(false);
const carData = ref(null) // Данные машины из бэкенда

const fullCarName = ref(route.query.model || 'Mercedes-Benz G-63 AMG')
const plateNumber = ref('A 777 AA 77')
const currentFuel = ref(Number(route.query.fuel) || 70)
const maxFuel = ref(96)
const interiorTemp = ref(23)
const exteriorTemp = ref(18) // ✅ Температура на улице из БД
const userPhoto = ref('https://ui-avatars.com/api/?name=U&background=4DA3DE&color=fff')

const isLocked = ref(false)
const isTrunkOpen = ref(false)
const isWaiting = ref(false)
const activeTab = ref('b2')
const toggles = ref({ b4: false, b5: false, b6: false })
const showNavPicker = ref(false)

// Таймеры (локальные для отображения)
const driveSeconds = ref(0)
const waitSeconds = ref(0)

let mainInterval = null
let syncInterval = null // ✅ Интервал синхронизации с бэкендом

// ===== HELPERS =====
const formatSeconds = (total) => {
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

const getAsset = (name, state) => {
  const assets = {
    b1: { on: b1_on, off: b1_off },
    b2: { on: b2_on, off: b2_off },
    b3: { on: b3_on, off: b3_off },
    b4: { on: b4_on, off: b4_off },
    b5: { on: b5_on, off: b5_off },
    b6: { on: b6_on, off: b6_off },
  }
  return assets[name]?.[state] || null
}

// ===== COMPUTED =====
const carBrand = computed(() => {
  const name = fullCarName.value
  const spaceIndex = name.indexOf(' ')
  return spaceIndex > 0 ? name.substring(0, spaceIndex) : name
})

const carModel = computed(() => {
  const name = fullCarName.value
  const spaceIndex = name.indexOf(' ')
  return spaceIndex > 0 ? name.substring(spaceIndex + 1) : ''
})

// ✅ Единое вычисляемое свойство для времени в пути
const formattedDriveTime = computed(() => {
  // Если есть данные из бэкенда — используем их, иначе локальные
  const totalSeconds = carData.value?.drive_seconds ?? driveSeconds.value
  return formatSeconds(totalSeconds)
})

const formattedWaitTime = computed(() => {
  const totalSeconds = carData.value?.wait_seconds ?? waitSeconds.value
  return formatSeconds(totalSeconds)
})

const currentCarImage = computed(() => 
  fullCarName.value.toLowerCase().includes('amg') ? car2 : car1
)

const fuelPercentage = computed(() => {
  const fuel = carData.value?.fuel ?? currentFuel.value
  return Math.min(100, (fuel / maxFuel.value) * 100)
})

// ===== ACTIONS =====
const triggerAlarm = () => {
  haptic('medium')
  router.push({ name: 'alarm' })
}

const toggleLock = () => { isLocked.value = !isLocked.value; haptic('medium') }
const toggleTrunk = () => { isTrunkOpen.value = !isTrunkOpen.value; haptic('light') }
const toggleB6 = () => { toggles.value.b6 = !toggles.value.b6; haptic('light') }
const toggleB4 = () => { toggles.value.b4 = !toggles.value.b4; haptic('light') }
const toggleB5 = () => { toggles.value.b5 = !toggles.value.b5; haptic('light') }
const toggleTimeMode = () => { isWaiting.value = !isWaiting.value; haptic('medium') }

const increaseTemp = () => { if (interiorTemp.value < 30) { interiorTemp.value++; haptic('light') } }
const decreaseTemp = () => { if (interiorTemp.value > 16) { interiorTemp.value--; haptic('light') } }

const openNavPicker = () => { haptic('light'); showNavPicker.value = true }

// ✅ Исправленная навигация без дубликатов
const selectTab = (tab) => { 
  if (activeTab.value !== tab) {
    activeTab.value = tab
    haptic('light')
    
    if (tab === 'b1') {
      router.push({ name: 'error' })
    } else if (tab === 'b3') {
      router.push({ name: 'map' })
    }
    // b2 — текущая страница, ничего не делаем
  }
  if (tab === 'b3') {
  router.push({
    name: 'map',
    query: {
      // ✅ Передаём текущие значения таймеров
      drive_seconds: driveSeconds.value,
      wait_seconds: waitSeconds.value,
      trip_id: activeTripId.value,
      car_id: carData.value?.id
    }
  });
}
}

const launchMap = (type) => {
  showNavPicker.value = false
  const coords = '55.7558,37.6173'
  const urls = {
    '2gis': `dgis://2gis.ru/routeSearch/rsType/car/to/${coords}`,
    'yandex': `yandexmaps://maps.yandex.ru/?pt=${coords}&z=12&l=map`,
    'google': `https://www.google.com/maps/dir/?api=1&destination=${coords}`
  }
  window.open(urls[type], '_blank')
}

const goToProfile = () => { 
  haptic('light')
  router.push({ name: 'profile' })
}

const onAvatarError = () => { 
  userPhoto.value = 'https://ui-avatars.com/api/?name=U&background=4DA3DE&color=fff' 
}

const haptic = (type) => {
  if (vkBridge.supports?.('VKWebAppTapticImpactOccurred')) {
    vkBridge.send('VKWebAppTapticImpactOccurred', { style: type })
  }
}

// ===== BACKEND INTEGRATION =====

// Авторизация пользователя
const initUser = async () => {
  try {
    const userData = await vkBridge.send('VKWebAppGetUserInfo')
    if (userData?.photo_100) {
      userPhoto.value = userData.photo_100;
    }
    const response = await fetch(`${API_URL}/api/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tg_id: userData.id,
        username: userData.screen_name,
        first_name: userData.first_name
      })
    })
    
    if (!response.ok) throw new Error('Auth failed')
    
    const authData = await response.json()
    apiUserId.value = authData.id
    return authData
  } catch (e) {
    console.error('Auth error:', e)
    return null
  }
}

// Загрузка данных машины
const fetchCarData = async () => {
  const model = route.query.model || 'Mercedes-Benz G-63'
  
  try {
    const res = await fetch(`${API_URL}/api/cars`)
    if (!res.ok) throw new Error('Failed to fetch cars')
    
    const cars = await res.json()
    
    // Ищем машину по модели (упрощённая логика)
    const found = cars.find(c => c.model.toLowerCase().includes(model.toLowerCase().split(' ')[0]))
    
    if (found) {
      carData.value = found
      // ✅ Обновляем UI данными из БД
      plateNumber.value = found.license_plate
      currentFuel.value = found.fuel
      interiorTemp.value = found.temp_interior
      exteriorTemp.value = found.temp_outside
      fullCarName.value = found.model
      
      // ✅ Если у машины есть активная поездка — загружаем таймеры
      if (found.drive_seconds !== undefined) {
        driveSeconds.value = found.drive_seconds
        waitSeconds.value = found.wait_seconds || 0
      }
    }
  } catch (e) {
    console.error('Fetch car error:', e)
  }
}

// Синхронизация таймеров с бэкендом
const syncWithBackend = async () => {
  // ✅ Защита: не синхронизируем, если нет обязательных данных
  if (!activeTripId.value || !apiUserId.value || !carData.value?.id) {
    return;
  }
  
  // ✅ Защита: не отправляем отрицательные или нечисловые значения
  const driveSec = Math.max(0, Math.floor(driveSeconds.value || 0));
  const waitSec = Math.max(0, Math.floor(waitSeconds.value || 0));
  
  try {
    const response = await fetch(`${API_URL}/api/trips/update`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        trip_id: activeTripId.value,
        drive_seconds: driveSec,
        wait_seconds: waitSec,
        fuel_level: Math.max(0, currentFuel.value || 0)
      })
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      console.error('Sync failed:', error);
    }
  } catch (e) {
    // ✅ Не ломаем приложение при ошибке сети
    console.warn('Sync error (non-critical):', e.message);
  }
};


// ===== LIFECYCLE =====
const initTrip = async () => {
  const { trip_id, car_id, drive_seconds, wait_seconds } = route.query;

  // 1. Приоритет данным из URL (они самые свежие на момент перехода)
  if (drive_seconds !== undefined) {
    driveSeconds.value = Number(drive_seconds);
  }
  if (wait_seconds !== undefined) {
    waitSeconds.value = Number(wait_seconds);
  }

  if (trip_id) {
    activeTripId.value = Number(trip_id);
  }

  // 2. Фоновое уточнение данных из БД
  if (activeTripId.value && apiUserId.value) {
    try {
      const res = await fetch(`${API_URL}/api/trips/${activeTripId.value}`);
      if (res.ok) {
        const trip = await res.json();
        
        // Обновляем только если в БД значение больше (защита от перезаписи старым нулем)
        if (trip.drive_seconds > driveSeconds.value) {
          driveSeconds.value = trip.drive_seconds;
        }
        if (trip.wait_seconds > waitSeconds.value) {
          waitSeconds.value = trip.wait_seconds;
        }
      }
    } catch (e) {
      console.warn("Could not sync with backend on init", e);
    }
  }
};
onMounted(async () => {
  await vkBridge.send('VKWebAppInit');
  await initUser();
  await fetchCarData();
  await initTrip();
  
  // ✅ Запускаем ТОЛЬКО интервал (более надёжно)
  mainInterval = setInterval(() => {
    if (isWaiting.value) {
      waitSeconds.value++;
    } else {
      driveSeconds.value++;
    }
  }, 1000);
  
  // ✅ Синхронизация каждые 5 секунд через интервал
  syncInterval = setInterval(() => {
    if (activeTripId.value) {
      syncWithBackend();
    }
  }, 5000);
});

// watch([driveSeconds, waitSeconds, currentFuel], () => {
//   // Синхронизируем при изменении любых из этих значений
//   // Но не чаще раза в 3 секунды (debounce)
//   if (syncTimeout) clearTimeout(syncTimeout);
//   syncTimeout = setTimeout(syncWithBackend, 3000);
// }, { deep: true });


// Не забудьте очистить в onUnmounted:
onUnmounted(() => {
  if (mainInterval) clearInterval(mainInterval);
  if (syncInterval) clearInterval(syncInterval);
  if (syncTimeout.value) clearTimeout(syncTimeout.value); // ✅ Очистка
});
</script>

<style scoped>
/* ===== CSS VARIABLES ===== */
:root {
  --safe-top: env(safe-area-inset-top);
  --safe-bottom: env(safe-area-inset-bottom);
  --phone-width: 440px;
  --nav-gap: 40px;
  --nav-btn-size: 50px;
  --widget-gap: 12px;
}

* { box-sizing: border-box; margin: 0; padding: 0; text-decoration: none !important; }

/* ===== APP WRAPPER ===== */
.app-wrapper {
  width: 100%;
  min-height: 100vh;
  background: #191c21;
  display: flex;
  justify-content: center;
  align-items: flex-start;
}

.control-container {
  width: 100%;
  max-width: var(--phone-width);
  min-height: 100dvh;
  height: auto;
  background: #191c21;
  display: flex;
  flex-direction: column;
  color: #fff;
  position: relative;
  overflow: visible;
  font-family: 'Montserrat', sans-serif;
  margin: 0 auto;
}

/* ===== HEADER ===== */
.top-nav {
  position: absolute;
  top: clamp(20px, 5vh, 40px);
  left: 25px;
  right: 25px;
  z-index: 10;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-logo { width: 85px; opacity: 0.8; }
.profile-icon {
  width: 42px; height: 42px;
  border-radius: 50%; border: 2px solid #fff;
  overflow: hidden; background: #222;
}
.profile-icon img { width: 100%; height: 100%; object-fit: cover; }

/* ===== CAR SECTION ===== */
.car-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0 20px;
  margin-top: clamp(70px, 12vh, 100px);
}

.car-image {
  width: 100%;
  max-width: 362px;
  height: auto;
  object-fit: contain;
  margin-top: -10px;
}

.car-info {
  width: 100%;
  display: grid;
  grid-template-columns: 1fr auto;
  grid-template-rows: auto auto;
  padding: 2px 8px 0 8px;
  gap: 1px 12px;
  margin-top: -12px;
  margin-bottom: 8px;
}

.car-brand {
  grid-column: 1 / -1;
  font-size: clamp(15px, 5.5vw, 19px);
  font-weight: 500;
  line-height: 1.1;
  color: #fff;
  font-family: 'Montserrat', sans-serif;
}

.car-model {
  grid-column: 1;
  font-size: clamp(13px, 5vw, 17px);
  font-weight: 500;
  line-height: 1.1;
  color: #fff;
  font-family: 'Montserrat', sans-serif;
}

.plate-number {
  grid-column: 2;
  font-size: clamp(11px, 3vw, 14px);
  font-weight: 500;
  color: #5d6167;
  text-align: right;
  font-family: 'Montserrat', sans-serif;
}

/* ===== ACTION BUTTONS ===== */
.action-buttons {
  width: 100%;
  max-width: var(--phone-width);
  display: flex;
  justify-content: center;
  gap: 40px;
  margin-top: -10px;
  padding: 0 20px;
  box-sizing: border-box;
}

.action-btn {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: transparent;
  border: none;
  padding: 0;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.action-btn img {
  width: 50px;
  height: 50px;
  object-fit: contain;
  display: block;
}

/* ===== CONTROL CARD ===== */
.control-card {
  flex: 1;
  width: 100%;
  margin: 15px 0 0 0;
  background: #12151b;
  border-radius: 35px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 15px;
  border: none;
  padding-bottom: 110px;
}

.card-grid {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 12px;
  align-items: stretch;
}

.left-controls,
.right-panel {
  display: flex;
  flex-direction: column;
  gap: 18px;
  width: 100%;
}

.left-controls .rect-btn:last-child {
  margin-top: auto;
}

.rect-btn { width: 100%; height: 52px; background: none; border: none; cursor: pointer; }
.rect-btn img { width: 100%; height: 100%; object-fit: contain; }

.timers-row { display: flex; gap: 8px; }

.timer-box {
  flex: 1; 
  height: 88px;
  background: #191c21; 
  border-radius: 10px;
  display: flex; 
  flex-direction: column;
  align-items: center; 
  justify-content: center;
  border: 1px solid #2a2d32;
}
.timer-box.active { border-color: #2fb8ff; }
.timer-label { font-size: 12px; color: #5d6167; margin-bottom: 4px; }
.timer-box.active .timer-label { color: #2fb8ff; }
.timer-value { font-size: 22px; font-weight: 600; color: #5d6167; }
.timer-box.active .timer-value { color: #fff; }

/* ===== FUEL PANEL ===== */
.fuel-panel {
  width: 100%;
  height: 88px;
  background: #191c21;
  border-radius: 10px;
  padding: 10px;
  position: relative;
  border: 1px solid #2a2d32;
  box-sizing: border-box;
  margin-top: auto;
  align-self: stretch;
}

.fuel-header { position: absolute; top: 8px; left: 10px; }
.fuel-icon { width: 14px; opacity: 0.8; }

.fuel-info {
  position: absolute; 
  bottom: 35px; 
  right: 10px;
  display: flex; 
  align-items: baseline; 
  gap: 2px;
}
.fuel-current { font-size: 28px; color: #fff; font-weight: 600; }
.fuel-unit { font-size: 12px; color: #5d6167; }
.fuel-total { font-size: 14px; color: #2fb8ff; }

.fuel-progress {
  position: absolute; 
  bottom: 8px; 
  left: 10px; 
  right: 10px;
  height: 12px; 
  background: #2a2d32; 
  border-radius: 4px; 
  overflow: hidden;
}
.fuel-fill {
  height: 100%; 
  background: linear-gradient(180deg, #2fb8ff 0%, #1c6f99 100%);
  transition: width 0.3s ease;
}

/* ===== WIDGETS ROW ===== */
.widgets-row {   
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
}

.widget-btn.bell {
  width: 52px;
  flex-shrink: 0;
  background: #191c21; 
  border: none; 
  border-radius: 15px;
  display: flex; 
  align-items: center; 
  justify-content: center;
  cursor: pointer;
}

.temp-widget {
  flex: 1;
  min-width: 0;
  height: 87px;
  background: #191c21; 
  border-radius: 15px;
  display: flex; 
  align-items: center; 
  justify-content: space-between;
  padding: 0 10px;
}

.widget-btn.nav {
  width: 87px;
  flex-shrink: 0;
  background: #191c21; 
  border: none; 
  border-radius: 15px;
  display: flex; 
  align-items: center; 
  justify-content: center;
  cursor: pointer;
}

.widget-full-img { 
  width: 100%; 
  height: 100%; 
  object-fit: contain; 
}

/* ===== TEMP BUTTONS ===== */
.temp-btn {
  width: 32px;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 0;
}

.triangle.left {
  border-top: 8px solid transparent;
  border-bottom: 8px solid transparent;
  border-right: 12px solid #2fb8ff;
}

.triangle.right {
  border-top: 8px solid transparent;
  border-bottom: 8px solid transparent;
  border-left: 12px solid #ff4b4b;
}

.temp-display { display: flex; align-items: center; gap: 10px; }
.temp-value { font-size: 26px; font-weight: 500; color: #fff; }
.temp-exterior { display: flex; flex-direction: column; align-items: center; }
.temp-outdoor { font-size: 16px; color: #2fb8ff80; }
.outdoor-label { font-size: 8px; color: #2fb8ff80; }

/* ===== BOTTOM NAV ===== */
.footer-nav {
  position: absolute;
  bottom: calc(29px + env(safe-area-inset-bottom));
  width: 100%;
  display: flex;
  justify-content: center;
}

.nav-bar {
  background: #11151AE5;
  border-radius: 100px;
  padding: 0 20px;
  height: 52px;
  display: flex;
  gap: 40px;
  align-items: center;
}

.nav-icon {
  width: 50px;
  height: 50px;
  object-fit: contain;
  cursor: pointer;
}

.nav-icon:active {
  transform: scale(0.9);
  transition: transform 0.1s ease;
}
.nav-icon.active {
  filter: drop-shadow(0 0 8px rgba(47, 184, 255, 0.6));
}

/* ===== DESKTOP ADAPTIVE ===== */
@media (min-width: 441px) {
  .app-wrapper {
    align-items: center; 
    justify-content: center;
    height: 100vh;
    background: #000;
  }

  .control-container {
    height: 90vh !important;
    width: 440px;
    max-height: 900px;
    margin: 0 auto;
    border-radius: 40px;
    border: 4px solid #2a2d32;
    position: relative !important; 
    overflow: hidden !important; 
    display: flex;
    flex-direction: column;
    background: #191c21;
  }

  .top-nav {
    position: relative !important;
    top: 0 !important;
    padding: 25px 25px 10px 25px !important;
    display: flex;
    justify-content: space-between;
    align-items: center;
    z-index: 50;
    flex-shrink: 0;
  }

  .car-section {
    margin-top: 5px !important; 
    padding: 0 20px;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  .car-image {
    max-width: 320px !important;
    margin-top: 0 !important;
    transform: none !important;
  }

  .control-card {
    flex: 1;
    overflow-y: auto;
    margin-top: 10px;
    padding: 20px 20px 100px 20px !important;
    scrollbar-width: none;
  }
  .control-card::-webkit-scrollbar { display: none; }

  .footer-nav {
    position: absolute !important;
    bottom: 25px !important;
    left: 0;
    right: 0;
    width: 100%;
    z-index: 100;
    display: flex;
    justify-content: center;
    pointer-events: none;
  }

  .nav-bar {
    pointer-events: auto !important;
    background: #11151ae5 !important;
    backdrop-filter: blur(8px);
    height: 56px !important;
    padding: 0 30px !important;
    border-radius: 100px;
    display: flex;
    gap: 35px;
    align-items: center;
    border: 1px solid rgba(255,255,255,0.1);
  }

  .nav-icon {
    width: 44px !important;
    height: 44px !important;
    display: block !important;
  }
}
</style>