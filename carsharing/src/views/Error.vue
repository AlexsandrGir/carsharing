<template>
  <div class="app-wrapper">
    <div class="error-container">
      
      <!-- Полупрозрачный логотип сверху слева -->
      <img src="@/assets/shark-drive.png" alt="Shark Drive Logo" class="header-logo" />

      <!-- Картинка ошибки по центру (чуть выше середины) -->
      <main class="error-content">
        <img src="@/assets/error.png" alt="Error" class="error-image" />
      </main>

    </div>
  </div>
</template>

<script setup>
// Компонент статический, логика не требуется
</script>

<style scoped>
/* Обертка для центрирования на десктопе */
.app-wrapper {
  width: 100%;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #000;
  overflow: hidden;
}

/* Основной контейнер страницы */
.error-container {
  position: relative;
  width: 100%;
  max-width: 440px; /* ✅ Единая ширина с другими экранами */
  height: 100dvh;
  background: #191C21; /* ✅ Фон по ТЗ */
  overflow: hidden;
  box-shadow: 0 0 50px rgba(0, 0, 0, 0.8);
}

/* Логотип: сверху слева, полупрозрачный */
.header-logo {
  position: absolute;
  top: clamp(20px, 5vh, 40px);
  left: 25px;
  width: 85px; /* ✅ Как в MainControl и TripComplete */
  height: auto;
  opacity: 0.5; /* ✅ Полупрозрачность */
  z-index: 10;
}

/* Контейнер для центрирования картинки */
.error-content {
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  padding-bottom: 12%; /* ✅ Сдвигает визуальный центр чуть выше середины */
  box-sizing: border-box;
}

.error-image {
  width: 85%;
  max-width: 320px;
  height: auto;
  object-fit: contain;
  display: block;
}

/* Адаптив для высоких экранов */
@media (max-height: 700px) {
  .header-logo { top: 15px; width: 70px; }
  .error-content { padding-bottom: 8%; }
  .error-image { max-width: 260px; }
}
</style>