<template>
  <div class="app-wrapper">
    <div class="start-container">
      <img src="@/assets/main-car.png" alt="Car background" class="bg-img" />
      <div class="dark-overlay"></div>
      
      <!-- ✅ Градиент: тёмный сверху, прозрачный снизу -->
      <div class="top-gradient"></div>

      <div class="content-flex-layout">
        <header class="header-area">
          <img src="@/assets/shark-drive.png" alt="Logo" class="top-logo" />
          <button class="next-btn" @click="goToMap" aria-label="На карту">
            <img src="@/assets/next.png" alt="Next" />
          </button>
        </header>

        <main class="main-content">
          <h1 class="thank-you-text">{{ userName }}, спасибо за поездку!</h1>
          <p class="review-prompt">Вы можете помочь нам стать лучше<br>и оставить отзыв о поездке</p>
        </main>

        <footer class="footer-area">
          <button class="review-btn" @click="leaveReview">
            <span class="btn-text">Оставить отзыв</span>
          </button>
        </footer>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import vkBridge from '@vkontakte/vk-bridge'

const router = useRouter()
const userName = ref('Гость')

onMounted(async () => {
  await vkBridge.send('VKWebAppInit')
  try {
    const userData = await vkBridge.send('VKWebAppGetUserInfo')
    if (userData?.first_name) {
      userName.value = userData.first_name
    }
  } catch (error) {
    console.error('Ошибка VK:', error)
  }
})

const goToMap = () => {
  haptic('light')
  router.push({ name: 'map' })
}

const leaveReview = () => {
  haptic('medium')
  console.log('Leave review clicked')
}

const haptic = (type) => {
  if (vkBridge.supports?.('VKWebAppTapticImpactOccurred')) {
    vkBridge.send('VKWebAppTapticImpactOccurred', { style: type })
  }
}
</script>

<style scoped>
@font-face {
  font-family: 'Gros Ventre';
  src: url('@/assets/fonts/GrosVentre.ttf') format('truetype');
  font-weight: 700;
  font-display: swap;
}

.app-wrapper {
  position: relative;
  width: 100%;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  background-color: #000;
}

.app-wrapper::before {
  content: "";
  position: absolute;
  top: -10%; left: -10%;
  width: 120%; height: 120%;
  background-image: url('@/assets/main-car.png');
  background-size: cover;
  background-position: center;
  filter: blur(40px) brightness(0.3);
  transform: scale(1.1);
  z-index: 0;
}

.start-container {
  position: relative;
  width: 100%;
  max-width: 440px;
  height: 100dvh;
  background-color: #191C21;
  overflow: hidden;
  z-index: 1;
  box-shadow: 0 0 50px rgba(0, 0, 0, 0.8);
}

.bg-img {
  position: absolute; inset: 0;
  width: 100%; height: 100%;
  object-fit: cover;
  z-index: 1;
}

.dark-overlay {
  position: absolute; inset: 0;
  background: linear-gradient(to bottom, transparent 40%, #191C21 80%);
  z-index: 2;
}

.top-gradient {
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 200px;
  background: linear-gradient(180deg, #191C21 0%, rgba(25, 28, 33, 0) 100%);
  z-index: 3;
  pointer-events: none;
}

.content-flex-layout {
  position: relative;
  z-index: 10;
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 0 24px;
  padding-top: env(safe-area-inset-top);
  padding-bottom: env(safe-area-inset-bottom);
  box-sizing: border-box;
}

.header-area {
  position: relative;
  width: 100%;
  padding-top: 45px;
  display: flex;
  align-items: center;
}

.top-logo {
  width: 85px;
  height: auto;
  opacity: 0.6;
}

/* ✅ КНОПКА ПЕРЕХОДА: опущена ещё ниже */
.next-btn {
  position: absolute;
  top: 75px; /* ✅ Было: 50px → стало: 75px */
  right: 0;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.25);
  background: transparent;
  cursor: pointer;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.next-btn img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}

.next-btn:active { transform: scale(0.95); transition: transform 0.1s ease; }

/* ✅ ТЕКСТ: опущен ниже */
.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  padding: 0 8px;
  margin-top: 90px; /* ✅ Было: 50px → стало: 90px */
}

.thank-you-text {
  font-family: 'Gros Ventre', sans-serif;
  font-weight: 700;
  font-size: 30px;
  line-height: 80%;
  color: #FFFFFF;
  margin: 0 0 16px 0;
}

.review-prompt {
  font-family: 'Montserrat', sans-serif;
  font-weight: 400;
  font-size: 18px;
  line-height: 130%;
  color: rgba(255, 255, 255, 0.85);
  margin: 0;
}

.footer-area {
  padding-bottom: 40px;
  display: flex;
  justify-content: center;
}

.review-btn {
  width: 260px;
  height: 42px;
  background: #4DA3DE;
  border-radius: 31px;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 15px rgba(77, 163, 222, 0.3);
}

.review-btn:active { transform: scale(0.98); transition: transform 0.1s ease; }

.btn-text {
  font-family: 'Gros Ventre', sans-serif;
  font-weight: 700;
  font-size: 18px;
  color: #FFFFFF;
  text-transform: uppercase;
}

/* ✅ АДАПТИВ: пропорционально уменьшаем отступы на низких экранах */
@media (max-height: 750px) {
  .next-btn { top: 60px; }
  .main-content { margin-top: 70px; }
  .thank-you-text { font-size: 26px; }
  .review-prompt { font-size: 16px; }
}

@media (min-width: 441px) {
  .start-container { box-shadow: 0 0 60px rgba(0, 0, 0, 0.9); }
}
</style>