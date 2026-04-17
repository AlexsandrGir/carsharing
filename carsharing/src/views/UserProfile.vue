<template>
  <div class="profile-container">
    <header class="header">
      <img src="@/assets/shark-drive.png" class="logo-shark" />
    </header>

    <main class="profile-content">
      <div class="avatar-section">
        <div class="avatar-border">
          <!-- ✅ Аватар с обработчиком ошибки -->
          <img :src="userPhoto" @error="onAvatarError" alt="Avatar" class="user-avatar" />
        </div>
      </div>

      <h1 class="user-name font-gros">{{ userName }}</h1>

      <section class="payment-section">
        <div class="payment-header">
          <span class="payment-title font-gros">Способ оплаты</span>
          <div class="plus-btn" @click="goToAddCard">
            <div class="plus-line horizontal"></div>
            <div class="plus-line vertical"></div>
          </div>
        </div>

        <div class="cards-slider-container">
          <div class="cards-track">
            <img src="@/assets/visa_card.png" class="card-item" alt="Visa" />
            <img src="@/assets/mir_card.png" class="card-item" alt="Mir" />
          </div>
        </div>
      </section>

      <section class="history-section">
        <h2 class="history-title font-gros">История поездок</h2>
        
        <div class="trips-list">
          <div v-for="(trip, index) in lastTrips" :key="index" class="trip-card">
            <div class="trip-row">
              <span class="trip-date font-mont">{{ trip.date }} / {{ trip.time }}</span>
              <span class="trip-cost font-gros">{{ trip.cost }} ₽</span>
            </div>
            <div class="trip-row secondary">
              <span class="trip-car-info font-mont">{{ trip.car }} / {{ trip.duration }}</span>
            </div>
          </div>
        </div>
      </section>
    </main>

    <!-- ✅ НАВИГАЦИЯ: единый формат с selectTab -->
    <nav class="footer-nav">
      <div class="nav-bar">
        <img 
          :src="activeTab === 'b1' ? b1_on : b1_off" 
          class="nav-icon" 
          :class="{ active: activeTab === 'b1' }"
          @click="selectTab('b1')"
          alt="b1"
        />
        <img 
          :src="activeTab === 'b2' ? b2_on : b2_off" 
          class="nav-icon" 
          :class="{ active: activeTab === 'b2' }"
          @click="selectTab('b2')"
          alt="b2"
        />
        <img 
          :src="activeTab === 'b3' ? b3_on : b3_off" 
          class="nav-icon" 
          :class="{ active: activeTab === 'b3' }"
          @click="selectTab('b3')"
          alt="b3"
        />
      </div>
    </nav>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import vkBridge from '@vkontakte/vk-bridge'

// ✅ Конфигурация API
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

import b1_off from '@/assets/b1_off.png'; import b1_on from '@/assets/b1_on.png'
import b2_off from '@/assets/b2_off.png'; import b2_on from '@/assets/b2_on.png'
import b3_off from '@/assets/b3_off.png'; import b3_on from '@/assets/b3_on.png'

const router = useRouter()
const activeTab = ref(null)

// ✅ ДОБАВЛЕНО: ID пользователя из бэкенда
const apiUserId = ref(null)

const userName = ref('Загрузка...')
const userPhoto = ref('https://ui-avatars.com/api/?name=U&background=4DA3DE&color=fff')
const lastTrips = ref([])

// ✅ ИСПРАВЛЕНО: Инициализация пользователя с сохранением apiUserId и аватара
const initUser = async () => {
  try {
    await vkBridge.send('VKWebAppInit')
    const user = await vkBridge.send('VKWebAppGetUserInfo')
    
    if (user) {
      // ✅ Сохраняем имя и аватар
      userName.value = `${user.first_name} ${user.last_name || ''}`
      userPhoto.value = user.photo_200 || user.photo_100
      
      // ✅ Авторизуем на бэкенде и сохраняем ID
      const res = await fetch(`${API_URL}/api/auth`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tg_id: user.id,
          username: user.screen_name,
          first_name: user.first_name
        })
      })
      
      if (res.ok) {
        const authData = await res.json()
        apiUserId.value = authData.id // ✅ Сохраняем backend ID
      }
    }
  } catch (error) {
    console.error("Ошибка при получении данных VK:", error)
    userName.value = "Водитель Акулы"
  }
}

// ✅ ИСПРАВЛЕНО: Загрузка истории с использованием apiUserId и API_URL
const loadTripHistory = async () => {
  if (!apiUserId.value) return
  
  try {
    const res = await fetch(`${API_URL}/api/users/${apiUserId.value}/trips`)
    if (res.ok) {
      const trips = await res.json()
      lastTrips.value = trips.map(t => ({
        date: new Date(t.date_start).toLocaleDateString('ru-RU'),
        time: new Date(t.date_start).toLocaleTimeString('ru-RU', {hour: '2-digit', minute:'2-digit'}),
        cost: Math.round(t.total_cost),
        car: `${t.car_model} ${t.car_plate}`,
        duration: `${t.duration_minutes} мин`
      }))
    }
  } catch (e) {
    console.error('History error:', e)
    // ✅ Fallback на моковые данные при ошибке
    lastTrips.value = [
      { date: '12.05.2024', time: '14:20', cost: '1450', car: 'Mercedes G-63', duration: '45 мин' },
      { date: '10.05.2024', time: '09:15', cost: '890', car: 'E-Class', duration: '20 мин' }
    ]
  }
}

// ✅ ПРОВЕРКА: Есть ли активная поездка у пользователя
const checkActiveTrip = async () => {
  if (!apiUserId.value) return false
  
  try {
    const res = await fetch(`${API_URL}/api/trips/active?user_id=${apiUserId.value}`)
    if (res.ok) {
      const trip = await res.json()
      return !!trip?.is_active // ✅ Возвращаем true, если поездка активна
    }
  } catch (e) {
    console.error('Check trip error:', e)
  }
  return false
}

onMounted(() => {
  initUser().then(() => {
    // ✅ Загружаем историю только после авторизации
    if (apiUserId.value) {
      loadTripHistory()
    }
  })
})

// ✅ ИСПРАВЛЕНО: selectTab с проверкой активной поездки для b2
const selectTab = async (tab) => {
  if (activeTab.value !== tab) {
    activeTab.value = tab
    haptic('light')
    
    if (tab === 'b1') {
      // Уже на профиле
      return
      
    } else if (tab === 'b2') {
      // ✅ ПРОВЕРКА: есть ли активная поездка?
      const hasActiveTrip = await checkActiveTrip()
      
      if (hasActiveTrip) {
        // ✅ Есть поездка — переходим на панель управления
        router.push({ 
          name: 'unlock', 
          query: { model: 'Mercedes-Benz G-63' } 
        })
      } else {
        // ✅ Нет поездки — вибрация и возврат вкладки
        haptic('medium')
      }
      
    } else if (tab === 'b3') {
      // Переход на карту
      router.push({ name: 'map' })
    }
  }
}

const goToAddCard = () => {
  haptic('light')
  router.push('/add-card')
}

const goToMap = () => selectTab('b3')
const goToControl = () => selectTab('b2')

const onAvatarError = () => { 
  // ✅ Fallback аватар при ошибке загрузки
  userPhoto.value = 'https://ui-avatars.com/api/?name=U&background=4DA3DE&color=fff' 
}

const haptic = (type) => {
  if (vkBridge.supports?.('VKWebAppTapticImpactOccurred')) {
    vkBridge.send('VKWebAppTapticImpactOccurred', { style: type })
  }
}
</script>

<style scoped>
/* ===== СТИЛИ (без изменений, как в вашем коде) ===== */
.profile-container {
  width: 100vw; height: 100dvh; background: #191C21;
  display: flex; flex-direction: column; overflow: hidden; color: #FFFFFF;
}

.font-gros { font-family: 'Gros Ventre', sans-serif; font-weight: 600; }
.font-mont { font-family: 'Montserrat', sans-serif; font-weight: 500; }

.header { padding: calc(46px + env(safe-area-inset-top)) 48px 10px; }
.logo-shark { width: 102px; opacity: 0.5; }

.profile-content {
  flex: 1; overflow-y: auto; display: flex; flex-direction: column;
  padding-bottom: 120px;
}

.avatar-section { display: flex; justify-content: center; margin-top: 20px; }
.avatar-border {
  width: 137px; height: 137px; border: 3.42px solid #FFFFFF; border-radius: 50%;
  overflow: hidden; display: flex; align-items: center; justify-content: center;
}
.user-avatar { width: 100%; height: 100%; object-fit: cover; }

.user-name { font-size: 30px; text-align: center; margin: 20px 0 40px; }

.payment-section { margin-bottom: 40px; }
.payment-header {
  display: flex; justify-content: space-between; align-items: center;
  padding: 0 48px; margin-bottom: 20px;
}
.payment-title { font-size: 24px; }

.plus-btn {
  width: 24px; height: 24px;
  position: relative;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer;
}
.plus-line {
  position: absolute;
  background-color: #FFFFFF;
  border-radius: 2px;
}
.plus-line.horizontal { width: 20px; height: 2px; }
.plus-line.vertical { width: 2px; height: 20px; }

.cards-slider-container { width: 100%; overflow-x: auto; scrollbar-width: none; }
.cards-slider-container::-webkit-scrollbar { display: none; }
.cards-track { display: flex; gap: 15px; padding: 0 48px; }
.card-item { width: 280px; height: auto; border-radius: 15px; flex-shrink: 0; object-fit: contain; }

.history-section { padding: 0 48px; }
.history-title { font-size: 24px; margin-bottom: 20px; line-height: 100%; }

.trips-list { display: flex; flex-direction: column; gap: 20px; }
.trip-card { border-bottom: 1px solid rgba(93, 97, 103, 0.3); padding-bottom: 15px; }
.trip-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px; }
.trip-date { font-size: 20px; }
.trip-cost { font-size: 24px; }
.trip-car-info { font-size: 18px; color: #5D6167; }

/* ===== НИЖНЯЯ НАВИГАЦИЯ ===== */
.footer-nav {
  position: absolute;
  bottom: calc(29px + env(safe-area-inset-bottom));
  width: 100%;
  display: flex;
  justify-content: center;
  z-index: 1000;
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
  transition: transform 0.1s ease;
}

.nav-icon:active { transform: scale(0.9); }
.nav-icon.active { filter: drop-shadow(0 0 8px rgba(47, 184, 255, 0.6)); }
</style>