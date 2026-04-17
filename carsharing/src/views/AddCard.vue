<template>
  <div class="add-card-container">
    <img 
      src="@/assets/back.png" 
      class="back-btn-img" 
      @click="goBack" 
      alt="Back" 
    />

    <main class="add-card-content">
      <h1 class="title font-gros">Добавить способ оплаты</h1>
      
      <img src="@/assets/add_card.png" class="add-card-illustration" alt="Add Card" />

      <div class="info-text-block font-mont">
        <p>Для привязки нового счета мы спишем 11₽ и сразу же их вернем</p>
        <p class="secondary-text">После успешного добавления карты<br/>Вы сможете выбрать ее в настройках профиля</p>
      </div>
    </main>

    <!-- ✅ НАВИГАЦИЯ: динамические иконки + клики -->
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

// ✅ Импорты иконок навигации
import b1_on from '@/assets/b1_on.png'
import b1_off from '@/assets/b1_off.png'
import b2_on from '@/assets/b2_on.png'
import b2_off from '@/assets/b2_off.png'
import b3_on from '@/assets/b3_on.png'
import b3_off from '@/assets/b3_off.png'

const router = useRouter()
const activeTab = ref('b1')

// ✅ ДОБАВЛЕНО: ID пользователя из бэкенда
const apiUserId = ref(null)

const goBack = () => {
  haptic('light')
  router.back()
}

// ✅ Инициализация пользователя (получение apiUserId)
const initUser = async () => {
  try {
    await vkBridge.send('VKWebAppInit')
    const user = await vkBridge.send('VKWebAppGetUserInfo')
    
    if (user) {
      // ✅ Авторизуем на бэкенде и сохраняем ID
      const res = await fetch(`${API_URL}/api/auth`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tg_id: user.id,
          username: user.screen_name || '',
          first_name: user.first_name || ''
        })
      })
      
      if (res.ok) {
        const authData = await res.json()
        apiUserId.value = authData.id
      }
    }
  } catch (error) {
    console.error('Auth error:', error)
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

// ✅ Единая функция переключения вкладок с проверкой для b2
const selectTab = async (tab) => {
  if (activeTab.value !== tab) {
    activeTab.value = tab
    haptic('light')
    
    if (tab === 'b1') {
      router.push({ name: 'error' })
      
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
        activeTab.value = 'b1' // Возвращаем выделение на текущую вкладку
      }
      
    } else if (tab === 'b3') {
      router.push({ name: 'map' })
    }
  }
}

const haptic = (type) => {
  if (vkBridge.supports?.('VKWebAppTapticImpactOccurred')) {
    vkBridge.send('VKWebAppTapticImpactOccurred', { style: type })
  }
}

// ✅ Инициализация при монтировании
onMounted(() => {
  initUser()
})
</script>

<style scoped>
.add-card-container {
  width: 100vw;
  height: 100dvh;
  background: #191C21;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  color: #FFFFFF;
  position: relative;
}

.font-gros { font-family: 'Gros Ventre', sans-serif; font-weight: 600; }
.font-mont { font-family: 'Montserrat', sans-serif; font-weight: 400; }

.back-btn-img {
  position: absolute;
  top: 50px;
  left: 50px;
  width: 40px;
  height: 40px;
  cursor: pointer;
  z-index: 10;
}

.back-btn-img:active {
  opacity: 0.7;
  transform: scale(0.9);
}

.add-card-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 225px;
}

.title {
  width: 291px;
  font-size: 24px;
  text-align: center;
  line-height: 100%;
  margin-bottom: 40px;
}

.add-card-illustration {
  width: 340px; 
  height: auto;
  margin-bottom: 50px;
  object-fit: contain;
}

.info-text-block {
  width: 340px;
  font-size: 16px;
  line-height: 120%;
  text-align: center;
  color: #FFFFFF;
}

.secondary-text {
  margin-top: 24px;
  opacity: 0.8;
}

/* ===== НИЖНЯЯ НАВИГАЦИЯ: единый стандарт ===== */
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

.nav-icon:active {
  transform: scale(0.9);
}

/* ✅ Свечение активной иконки */
.nav-icon.active {
  filter: drop-shadow(0 0 8px rgba(47, 184, 255, 0.6));
}
</style>