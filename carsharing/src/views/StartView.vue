<template>
  <div class="app-wrapper">
    <div class="start-container">
      <img src="@/assets/main-car.png" alt="Carsharing" class="bg-img" />
      
      <div class="dark-overlay"></div>
      <div class="side-overlay"></div>

      <div class="content-flex-layout">
        <header class="header-area">
          <img src="@/assets/shark-drive.png" alt="Logo" class="top-logo" />
        </header>

        <div class="spacer"></div>

        <footer class="bottom-area">
          <h1 class="welcome-text">Привет, {{ userName }}!</h1>
          <p class="luxury-text">
            Остался один клик<br>до роскоши
          </p>
          
          <button @click="goToMap" class="start-btn">
            <span class="btn-text">Поехали</span>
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
const userName = ref('гость')

onMounted(async () => {
  vkBridge.send('VKWebAppInit')
  try {
    const userData = await vkBridge.send('VKWebAppGetUserInfo')
    if (userData && userData.first_name) {
      userName.value = userData.first_name
    }
  } catch (error) {
    console.error('Ошибка VK Bridge:', error)
  }
})

const goToMap = () => router.push('/map')
</script>

<style scoped>
@font-face {
  font-family: 'Gros Ventre';
  src: url('@/assets/fonts/GrosVentre.ttf') format('truetype');
  font-weight: 600;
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

.start-container {
  position: relative;
  width: 100%;
  max-width: 500px;
  height: 100vh;
  background-color: #191C21; 
  overflow: hidden;
  z-index: 1;
}

.bg-img {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 125%; 
  object-fit: cover; 
  object-position: center top;
  transform: translateY(-25%); 
  z-index: 1;
}

/* НИЖНИЙ ГРАДИЕНТ */
.dark-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to bottom, 
    transparent 0%, 
    transparent 20%, 
    rgba(25, 28, 33, 0.4) 50%, 
    rgba(25, 28, 33, 0.8) 75%, 
    #191C21 95%,
    #191C21 100% 
  );
  z-index: 2;
}

/* БОКОВЫЕ ГРАДИЕНТЫ: Усиливаем края для эффекта виньетки */
.side-overlay {
  position: absolute;
  inset: 0;
  background: 
    linear-gradient(to right, #191c21b3 0%, transparent 25%, transparent 75%, #191c21b3 100%),
    radial-gradient(circle at center, transparent 40%, rgba(25, 28, 33, 0.5) 100%);
  z-index: 3;
}

.content-flex-layout {
  position: relative;
  z-index: 10;
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 0 10%;
  box-sizing: border-box;
}

.header-area {
  padding-top: calc(40px + env(safe-area-inset-top));
  display: flex;
  justify-content: flex-start;
}

.top-logo {
  width: 135px;
  height: auto;
  opacity: 0.9;
}

.spacer {
  flex: 1; 
}

.bottom-area {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: left;
  padding-bottom: calc(90px + env(safe-area-inset-bottom)); 
}

.welcome-text {
  font-family: 'Gros Ventre', sans-serif;
  font-size: 24px;
  color: white;
  margin-bottom: 5px;
}

.luxury-text {
  font-family: 'Gros Ventre', sans-serif;
  font-size: 32px;
  color: white;
  line-height: 1.1;
  margin-bottom: 45px; /* Четкий отступ до кнопки */
}

.start-btn {
  width: 100%;
  max-width: 280px;
  height: 58px;
  background-color: #4DA3DE;
  border-radius: 100px;
  border: none;
  display: flex;
  justify-content: center;
  align-items: center;
  align-self: center; /* Кнопка по центру */
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
}

.btn-text {
  font-family: 'Gros Ventre', sans-serif;
  font-size: 20px;
  color: white;
  text-transform: uppercase;
}

.start-btn:active {
  transform: scale(0.96);
}
</style>