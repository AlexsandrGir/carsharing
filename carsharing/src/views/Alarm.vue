<template>
  <div class="app-wrapper">
    <div class="alarm-container">
      
      <!-- Полупрозрачный логотип сверху слева -->
      <img src="@/assets/shark-drive.png" alt="Shark Drive" class="header-logo" />

      <!-- Картинка тревоги -->
      <img src="@/assets/alarm.png" alt="Alarm" class="alarm-image" />

      <!-- Контент -->
      <main class="alarm-content">
        <h1 class="alert-title">Внимание!</h1>
        
        <p class="alert-subtitle">Сработала противоугонная система</p>
        
        <p class="alert-description">
          Все функции и возможности автомобиля, включая движение, открывание и закрывание дверей, заблокированы системой
        </p>
        
        <p class="alert-warning">Аренда приостановлена!</p>
        
        <p class="alert-help">
          Для разблокировки автомобиля необходимо связаться с поддержкой
        </p>

        <button class="support-btn" @click="contactSupport">
          <span class="btn-text">Поддержка</span>
        </button>
      </main>

    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import vkBridge from '@vkontakte/vk-bridge'

const router = useRouter()

const contactSupport = () => {
  haptic('medium')
  // Здесь можно открыть чат, телефон или форму
  console.log('Contact support clicked')
  
  // Пример: открыть телеграм поддержки
  // window.open('https://t.me/sharkdrive_support', '_blank')
}

const haptic = (type) => {
  if (vkBridge.supports?.('VKWebAppTapticImpactOccurred')) {
    vkBridge.send('VKWebAppTapticImpactOccurred', { style: type })
  }
}
</script>

<style scoped>
/* ===== APP WRAPPER: центрирование на десктопе ===== */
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

/* ===== КОНТЕЙНЕР: как в остальных экранах (440px) ===== */
.alarm-container {
  position: relative;
  width: 100%;
  max-width: 440px; /* ✅ Единая ширина */
  height: 100dvh;
  background: #191C21; /* ✅ Фон по ТЗ */
  overflow: hidden;
  z-index: 1;
  box-shadow: 0 0 50px rgba(0, 0, 0, 0.8);
}

/* ===== ЛОГОТИП: сверху слева, полупрозрачный ===== */
.header-logo {
  position: absolute;
  top: 25px;
  left: 25px;
  width: 85px;
  height: auto;
  opacity: 0.5; /* ✅ Полупрозрачность */
  z-index: 10;
}

/* ===== КАРТИНКА ТРЕВОГИ ===== */
/* Figma: width: 243, height: 142, top: 225px, left: 97px */
.alarm-image {
  position: absolute;
  top: 225px;
  left: 50%;
  transform: translateX(-50%); /* ✅ Центрируем по горизонтали */
  width: 243px;
  height: auto;
  object-fit: contain;
  z-index: 5;
}

/* ===== КОНТЕНТ: абсолютное позиционирование по фигме ===== */
.alarm-content {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  padding: 0 24px;
  box-sizing: border-box;
  z-index: 10;
}

/* "Внимание!" */
/* Figma: top: 394px, left: 146px, font: Montserrat Medium 30px */
.alert-title {
  position: absolute;
  top: 394px;
  left: 50%;
  transform: translateX(-50%); /* ✅ Центрируем */
  font-family: 'Montserrat', sans-serif;
  font-weight: 500; /* Medium */
  font-size: 30px;
  line-height: 100%;
  color: #FFFFFF;
  margin: 0;
  white-space: nowrap;
}

/* "Сработала противоугонная система" */
/* Figma: top: 429px, left: 50px, font: Montserrat Regular 16px, centered */
.alert-subtitle {
  position: absolute;
  top: 429px;
  left: 50%;
  transform: translateX(-50%);
  width: 340px;
  font-family: 'Montserrat', sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 100%;
  color: #FFFFFF;
  margin: 0;
  text-align: center;
}

/* Описание блокировки */
/* Figma: top: 492px, left: 52px, width: 340px, height: 80px */
.alert-description {
  position: absolute;
  top: 492px;
  left: 50%;
  transform: translateX(-50%);
  width: 340px;
  font-family: 'Montserrat', sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 125%; /* ✅ Чуть больше для читаемости многострочного текста */
  color: rgba(255, 255, 255, 0.9);
  margin: 0;
  text-align: center;
}

/* "Аренда приостановлена!" - Bold */
/* Figma: top: 598px, left: 52px, font: Montserrat Bold 16px */
.alert-warning {
  position: absolute;
  top: 598px;
  left: 50%;
  transform: translateX(-50%);
  width: 340px;
  font-family: 'Montserrat', sans-serif;
  font-weight: 700; /* Bold */
  font-size: 16px;
  line-height: 100%;
  color: #FFFFFF;
  margin: 0;
  text-align: center;
}

/* "Для разблокировки..." */
/* Figma: top: 648px, left: 52px, width: 340px, height: 40px */
.alert-help {
  position: absolute;
  top: 648px;
  left: 50%;
  transform: translateX(-50%);
  width: 340px;
  font-family: 'Montserrat', sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 125%;
  color: rgba(255, 255, 255, 0.85);
  margin: 0;
  text-align: center;
}

/* ===== КНОПКА "ПОДДЕРЖКА" ===== */
/* Figma: top: 755px, left: 117.5px (центр), width: 205px, height: 42px */
.support-btn {
  position: absolute;
  top: 755px;
  left: 50%;
  transform: translateX(-50%);
  width: 205px;
  height: 42px;
  background: #4DA3DE;
  border-radius: 31px;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  box-shadow: 0 4px 15px rgba(77, 163, 222, 0.3);
  z-index: 20;
}

.support-btn:active {
  transform: translateX(-50%) scale(0.98);
  transition: transform 0.1s ease;
}

.btn-text {
  font-family: 'Gros Ventre', sans-serif;
  font-weight: 600;
  font-size: 20px;
  color: #FFFFFF;
  text-transform: uppercase;
}

/* ===== АДАПТИВ: низкие экраны ===== */
@media (max-height: 850px) {
  /* Масштабируем всё содержимое пропорционально */
  .alarm-image {
    top: 180px;
    width: 200px;
  }
  .alert-title { top: 340px; font-size: 26px; }
  .alert-subtitle { top: 370px; font-size: 14px; }
  .alert-description { top: 420px; font-size: 14px; line-height: 120%; }
  .alert-warning { top: 520px; font-size: 14px; }
  .alert-help { top: 560px; font-size: 14px; }
  .support-btn { top: 640px; width: 180px; }
}

/* ===== АДАПТИВ: десктоп ===== */
@media (min-width: 441px) {
  .alarm-container {
    max-width: 440px;
    box-shadow: 0 0 60px rgba(0, 0, 0, 0.9);
  }
}
</style>