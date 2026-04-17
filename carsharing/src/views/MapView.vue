<template>
  <div class="map-wrapper" @mousedown="handleMapClick">
    
    <transition name="fade">
      <div v-if="isLoading" class="loading-screen">
        <img src="@/assets/shark-drive.png" class="loading-logo" alt="Logo" />
        <div class="spinner">
          <div v-for="i in 8" :key="i" class="dot"></div>
        </div>
      </div>
    </transition>

    <div class="top-gradient-overlay"></div>
    <div id="leaflet-map"></div>

    <div class="top-nav" @click.stop>
      <img src="@/assets/shark-drive.png" class="header-logo" alt="Shark" />
      <div class="profile-icon" @click="goToProfile">
        <img :src="userPhoto" alt="User" @error="onAvatarError" />
      </div>
    </div>

    <div class="search-wrapper" @click.stop>
      <div class="search-bar">
        <img src="@/assets/heroicons-outline_search.png" class="search-icon-img" />
        <input type="text" v-model="searchQuery" placeholder="Найти рядом" class="search-input" />
      </div>
    </div>
        
    <nav class="footer-nav">
      <div class="nav-bar">
        <img 
          v-for="id in ['b1', 'b2', 'b3']" 
          :key="id"
          :src="getNavIcon(id)" 
          class="nav-icon" 
          :class="{ active: activeTab === id }"
          @click="setActiveTab(id)"
          alt="nav"
        />
      </div>
    </nav>

    <!-- ✅ Шторка: prevent closing when reserved/trip active -->
    <transition name="sheet">
      <div 
        v-if="selectedCar" 
        class="bottom-sheet-wrapper" 
        :class="{ 'is-amg': checkIsAMG, 'is-locked': isReserved || isTripActive }"
        @mousedown.stop
      >
        
        <div class="sheet-glass-top">
          <div class="sheet-handle" @click="tryCloseSheet"></div>
          <div class="model-name-box">{{ selectedModelDisplay }}</div>
        </div>

        <div class="sheet-content-bottom">
          
          <div class="info-group tariff-pos">
            <div class="label-small label-tariff">Тариф:</div>
            <div class="value-large">{{ carTariffName }}</div>
            <div class="price-blue">{{ carPrice }}₽/мин</div>
            <div class="sub-label">Ожидание – <span class="wait-price">{{ carWaitPrice }}₽/мин</span></div>
          </div>

          <!-- ✅ НОВАЯ ЛОГИКА: до начала поездки -->
          <template v-if="!isTripActive">
            
            <!-- Состояние: просто просмотр (кнопка "Забронировать") -->
            <template v-if="!isReserved">
              <div class="fuel-pos">
                <div class="fuel-row">
                  <img src="@/assets/fuel-icon.png" class="fuel-icon-img" />
                  <span class="fuel-num">{{ carFuel }}</span>
                  <span class="fuel-unit">л</span>
                </div>
                <div class="fuel-total">/96 л</div>
              </div>

              <div class="specs-row">
                <div class="spec-item">
                  <div class="spec-val">{{ carAcceleration }} <span class="unit-s">сек</span></div>
                  <div class="spec-lab">разгон до 100 км/ч</div>
                </div>
                <div class="spec-divider"></div>
                <div class="spec-item">
                  <div class="spec-val">{{ carPower }} <span class="unit-s">л/с</span></div>
                  <div class="spec-lab">мощность</div>
                </div>
                <div class="spec-divider"></div>
                <div class="spec-item">
                  <div class="spec-val">{{ carEngine }} <span class="unit-s">л</span></div>
                  <div class="spec-lab">двигатель</div>
                </div>
              </div>

              <div class="production-year">
                <span class="year-label">Год выпуска:</span>
                <span class="year-value">{{ carYear }}</span>
              </div>

              <button class="btn-action btn-reserve" @click.stop="reserveCar">Забронировать</button>
            </template>

            <!-- Состояние: забронировано (таймер 10 мин + кнопки) -->
            <template v-else>
              <div class="reservation-timer-block">
                <div class="timer-display">
                  <span class="timer-value">{{ formattedReservationTime }}</span>
                  <span class="timer-label">Бесплатное ожидание</span>
                </div>
                <div class="problem-btn-wrapper">
                  <button class="problem-btn" @click.stop="reportProblem">
                    <span class="problem-text">Есть<br>проблема</span>
                  </button>
                </div>
              </div>

              <div class="reservation-actions">
                <button class="btn-primary" @click.stop="startTrip">В путь</button>
                <button class="btn-secondary" @click.stop="cancelReservation">Отменить</button>
              </div>
            </template>

          </template>

          <!-- ✅ Состояние: активная поездка -->
          <template v-else>
            <div class="trip-stats-pos">
              <div class="trip-stat-block">
                <div class="trip-val">{{ formattedTripTime }}</div>
                <div class="trip-lab">Время в пути</div>
              </div>
              <!-- ✅ НЕТ разделителя между временем и стоимостью -->
              <div class="trip-stat-block">
                <div class="trip-val">{{ Math.ceil(currentTripCost) }} ₽</div>
                <div class="trip-lab">Стоимость</div>
              </div>
            </div>

            <div class="trip-actions-bottom">
              <button class="btn-open-small" @click.stop="goToUnlock">Открыть</button>
              <button class="btn-finish-small" @click.stop="finishTrip">Завершить аренду</button>
            </div>
          </template>

        </div>

        <!-- Машина поверх шторки -->
        <div class="car-anchor">
          <div class="car-glow"></div>
          <img :src="getCarImage(selectedCar.model)" class="car-main-img" />
        </div>

      </div> 
    </transition>
  </div>
</template>

<script>
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import bridge from '@vkontakte/vk-bridge';
import b1_off from '@/assets/b1_off.png'; import b1_on from '@/assets/b1_on.png';
import b2_off from '@/assets/b2_off.png'; import b2_on from '@/assets/b2_on.png';
import b3_off from '@/assets/b3_off.png'; import b3_on from '@/assets/b3_on.png';
import car1 from '@/assets/car1.png';
import car2 from '@/assets/car2.png';

export default {
  data() {
    return {
      isControlPanelVisible: false,
      map: null,
      cars: [],
      selectedCar: null,
      activeTab: 'b3',
      searchQuery: '',
      isLoading: true,
      userPhoto: 'https://ui-avatars.com/api/?name=U&background=4DA3DE&color=fff',
      apiUrl: 'https://k456td-8000.csb.app',
      
      // ✅ НОВЫЕ ПЕРЕМЕННЫЕ ДЛЯ БРОНИРОВАНИЯ
      isReserved: false,           // Машина забронирована
      reservationSeconds: 0,       // Счётчик бесплатного ожидания (10 мин = 600 сек)
      reservationTimer: null,      // Таймер для бронирования
      
      // Переменные поездки
      isTripActive: false,
      tripSeconds: 0,
      tripTimer: null,
      currentTripCost: 0,

      apiUserId: null,        // ID пользователя из бэкенда
      activeTrip: null,       // Активная поездка с бэкенда
      syncInterval: null,     // Интервал синхронизации
    };
  },
  async mounted() {
    await this.initVK();
    await this.initUserFromBackend(); // ✅ Получаем ID пользователя
    await this.checkActiveTrip();     // ✅ Проверяем, есть ли активная поездка
    const restoreTimerState = () => {
      const { drive_seconds, wait_seconds } = this.$route.query;
      if (drive_seconds !== undefined) {
        this.tripSeconds = Number(drive_seconds);
      }
      if (wait_seconds !== undefined) {
        // Если это режим ожидания — обновляем reservationSeconds
        if (this.isReserved) {
          this.reservationSeconds = Number(wait_seconds);
        }
      }
    };
    // Вызовите после checkActiveTrip():
    this.restoreTimerState();
    this.startSyncTimer();            // ✅ Запускаем синхронизацию
  },
  beforeUnmount() {
    // ✅ Очистка таймеров при уходе со страницы
    this.clearReservationTimer();
    this.clearTripTimer();
  },
  computed: {
    checkIsAMG() {
      return this.selectedCar?.model?.toLowerCase().includes('amg') || false;
    },
    selectedModelDisplay() {
      return this.selectedCar?.model || '';
    },
    carPrice() { return this.selectedCar?.price_rent || 0; },
    carWaitPrice() { return this.selectedCar?.price_wait || 0; },
    carFuel() { return this.selectedCar?.fuel || 0; },
    carYear() { return this.selectedCar?.year || '—'; },
    carAcceleration() { return this.selectedCar?.acceleration || '0'; },
    carPower() { return this.selectedCar?.power || '0'; },
    carEngine() { return this.selectedCar?.engine_volume || '0'; },
    carTariffName() {
      return this.checkIsAMG ? 'Премиум' : 'Базовый';
    },
    // Форматирование времени бронирования (10:00 → 00:00)
    formattedReservationTime() {
      const remaining = Math.max(0, 600 - this.reservationSeconds);
      const mins = Math.floor(remaining / 60);
      const secs = remaining % 60;
      return `${mins}:${secs.toString().padStart(2, '0')}`;
    },
    // Форматирование времени поездки
    formattedTripTime() {
      const mins = Math.floor(this.tripSeconds / 60);
      const secs = this.tripSeconds % 60;
      return `${mins}:${secs.toString().padStart(2, '0')}`;
    }
  },
  methods: {
    async initUserFromBackend() {
      try {
        const vkUser = await bridge.send('VKWebAppGetUserInfo');
        const response = await fetch(`${this.apiUrl}/api/auth`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            tg_id: vkUser.id,
            username: vkUser.screen_name,
            first_name: vkUser.first_name
          })
        });
        const userData = await response.json();
        this.apiUserId = userData.id; // ✅ Сохраняем backend ID
      } catch (e) {
        console.error('Auth error:', e);
      }
    },
  // Проверка активной поездки при загрузке
  async checkActiveTrip() {
    if (!this.apiUserId) return;
    
    try {
      const res = await fetch(`${this.apiUrl}/api/trips/active?user_id=${this.apiUserId}`);
      if (res.ok) {
        const trip = await res.json();
        if (trip) {
          this.activeTrip = trip;
          this.isTripActive = true;
          this.tripSeconds = trip.drive_seconds + trip.wait_seconds;
          this.currentTripCost = trip.total_cost;
          
          // ✅ Если поездка активна — блокируем закрытие шторки
          if (trip.car_id) {
            const carRes = await fetch(`${this.apiUrl}/api/cars/${trip.car_id}`);
            if (carRes.ok) {
              this.selectedCar = await carRes.json();
            }
          }
        }
      }
    } catch (e) {
      console.error('Check trip error:', e);
    }
  },

  // Синхронизация таймеров с бэкендом (раз в 5 сек)
  startSyncTimer() {
    this.syncInterval = setInterval(async () => {
      if (!this.activeTrip?.is_active || !this.apiUserId) return;
      
      try {
        await fetch(`${this.apiUrl}/api/trips/update`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            trip_id: this.activeTrip.id,
            drive_seconds: this.isTripActive ? this.tripSeconds : 0,
            wait_seconds: this.isReserved ? this.reservationSeconds : 0,
            fuel_level: this.selectedCar?.fuel
          })
        });
      } catch (e) {
        console.error('Sync error:', e);
      }
    }, 5000);
  },  
    vibrate(type = 'light') {
      const styles = { light: 'light', medium: 'medium', success: 'heavy', select: 'light' };
      bridge.send('VKWebAppTapticImpactOccurred', { style: styles[type] || 'light' }).catch(() => {});
    },
    
    goToProfile() {
      this.vibrate('light');
      this.$router.push('/profile');
    },
    
    async initVK() {
      try {
        await bridge.send('VKWebAppInit');
        const user = await bridge.send('VKWebAppGetUserInfo');
        if (user) {
          this.userPhoto = user.photo_100;
          const res = await fetch(`${this.apiUrl}/api/auth`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ vk_id: user.id, first_name: user.first_name, last_name: user.last_name })
          });
          if (res.ok) this.currentUser = await res.json();
        }
      } catch (error) {
        console.error("Ошибка VK Bridge:", error);
      }
      this.fetchCars();
      this.initMap();
    },
    
    initMap() {
      this.map = L.map('leaflet-map', { zoomControl: false, attributionControl: false, tap: false }).setView([53.3498, 83.7836], 14);
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png').addTo(this.map);
    },
    
    // ✅ Закрытие шторки только если не забронирована и не в поездке
  tryCloseSheet() {
    // ✅ Если есть активная поездка или бронь — не закрываем
    if (this.isTripActive || this.isReserved) {
      this.vibrate('medium');
      return;
    }
    this.closeSheet();
  },

    
  handleMapClick() {
    // ✅ То же самое: не закрываем, если активна сессия
    if (this.isTripActive || this.isReserved) {
      this.vibrate('medium');
      return;
    }
    this.selectedCar = null;
  },

  // ✅ Очистка интервалов при уходе со страницы
  beforeUnmount() {
    if (this.syncInterval) clearInterval(this.syncInterval);
    this.clearReservationTimer();
    this.clearTripTimer();
  },
    
    async fetchCars() {
      const minDisplayTime = 2000;
      const startTime = Date.now();
      try {
        const res = await fetch(`${this.apiUrl}/api/cars`);
        this.cars = res.ok ? await res.json() : this.getMockData();
      } catch (e) { 
        this.cars = this.getMockData(); 
      } finally {
        this.renderMarkers();
        const elapsed = Date.now() - startTime;
        setTimeout(() => { this.isLoading = false; }, Math.max(0, minDisplayTime - elapsed));
      }
    },
    
    renderMarkers() {
      if (!this.map) return;
      this.cars.forEach(car => {
        const isAMG = car.model.toLowerCase().includes('amg');
        const modelDisplay = car.model.replace('Mercedes-Benz ', '');
        const icon = L.divIcon({
          className: 'custom-div-icon',
          html: `<div class="car-marker ${isAMG ? 'is-amg' : ''}">
                   <div class="marker-circle"><div class="marker-dot"></div></div>
                   <div class="marker-text">
                     <span class="brand-line">Mercedes-Benz</span><br>
                     <span class="model-line">${modelDisplay}</span>
                   </div>
                 </div>`,
          iconAnchor: [17, 17] 
        });
        const marker = L.marker([car.lat, car.lng], { icon }).addTo(this.map);
        marker.on('click', (e) => {
          L.DomEvent.stop(e); 
          this.vibrate('select');
          this.selectedCar = car;
          this.map.flyTo([car.lat, car.lng], 16);
        });
      });
    },
    
  setActiveTab(id) {
    if (this.activeTab !== id) {
      this.vibrate('light');
      this.activeTab = id;
      
      if (id === 'b1') {
        this.$router.push({ name: 'error' });
        
      } else if (id === 'b2') {
        // ✅ ПРОВЕРКА: есть ли активная поездка?
        if (this.activeTrip?.is_active && this.selectedCar?.id) {
          // ✅ Есть поездка — переходим на панель управления
          this.$router.push({
            name: 'unlock',
            query: {
              model: this.selectedCar.model,
              trip_id: this.activeTrip.id,  // ✅ Используем this.activeTrip.id
              car_id: this.selectedCar.id,
              drive_seconds: this.tripSeconds,
              wait_seconds: this.isReserved ? this.reservationSeconds : 0
            }
          });
        } else {
          // ✅ Нет поездки — вибрация и возврат вкладки
          this.vibrate('medium');
          this.activeTab = 'b3'; // Возвращаем на карту
        }
        
      } else if (id === 'b3') {
        // Уже на карте, можно просто сбросить selectedCar
        this.selectedCar = null;
      }
    }
  },
    
    getNavIcon(id) {
      const icons = { b1: { off: b1_off, on: b1_on }, b2: { off: b2_off, on: b2_on }, b3: { off: b3_off, on: b3_on } };
      return this.activeTab === id ? icons[id].on : icons[id].off;
    },
    
    getCarImage(m) { 
      if (!m) return car1;
      return m.toLowerCase().includes('amg') ? car2 : car1; 
    },
    
    getMockData() {
      return [
        { id: 1, model: "G-63 AMG", lat: 53.3498, lng: 83.7836 },
        { id: 2, model: "E-Class", lat: 53.3550, lng: 83.7700 }
      ];
    },
    
    onAvatarError() { this.userPhoto = 'https://ui-avatars.com/api/?name=U&background=4DA3DE&color=fff'; },
    
    closeSheet() {
      this.vibrate('light');
      this.selectedCar = null;
      // ✅ Сброс состояния при закрытии (если не в поездке)
      if (!this.isTripActive) {
        this.isReserved = false;
        this.clearReservationTimer();
      }
    },
    
    // ✅ НОВЫЕ МЕТОДЫ ДЛЯ БРОНИРОВАНИЯ
    
    reserveCar() {
      this.vibrate('success');
      this.isReserved = true;
      this.reservationSeconds = 0;
      
      // Запускаем таймер 10 минут (600 секунд)
      this.reservationTimer = setInterval(() => {
        this.reservationSeconds++;
        // Если время вышло — можно авто-отменить или показать предупреждение
        if (this.reservationSeconds >= 600) {
          this.vibrate('medium');
          // Опционально: this.cancelReservation();
        }
      }, 1000);
    },
    
    cancelReservation() {
      this.vibrate('light');
      this.isReserved = false;
      this.clearReservationTimer();
    },
    
    reportProblem() {
      this.vibrate('medium');
      // Здесь можно открыть чат с поддержкой или форму
      console.log('Problem reported for car:', this.selectedCar?.id);
      // window.open('https://t.me/sharkdrive_support', '_blank');
    },
    
    clearReservationTimer() {
      if (this.reservationTimer) {
        clearInterval(this.reservationTimer);
        this.reservationTimer = null;
      }
    },
    
    clearTripTimer() {
      if (this.tripTimer) {
        clearInterval(this.tripTimer);
        this.tripTimer = null;
      }
    },
    
  async startTrip() {
    if (!this.selectedCar || !this.apiUserId) return;
    
    this.vibrate('success');
    
    try {
      const response = await fetch(`${this.apiUrl}/api/trips/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: this.apiUserId,
          car_id: this.selectedCar.id,
          is_reservation: false // ✅ Сразу поездка
        })
      });
      
      if (response.ok) {
        this.activeTrip = await response.json();
        this.isReserved = false;
        this.isTripActive = true;
        this.clearReservationTimer();
        
        // ✅ Запускаем локальный таймер
        this.tripSeconds = 0;
        this.currentTripCost = 0;
        this.tripTimer = setInterval(() => {
          this.tripSeconds++;
          this.currentTripCost = this.activeTrip.total_cost + (this.selectedCar.price_rent * (this.tripSeconds / 60));
        }, 1000);
      }
    } catch (e) {
      console.error('Start trip error:', e);
      this.vibrate('medium');
    }
  },
    
  async finishTrip() {
    this.vibrate('medium');
    this.clearTripTimer();
    
    if (!this.activeTrip?.id) return;
    
    try {
      const res = await fetch(`${this.apiUrl}/api/trips/finish?trip_id=${this.activeTrip.id}`, {
        method: 'POST'
      });
      
      if (res.ok) {
        const result = await res.json();
        this.isTripActive = false;
        this.activeTrip = null;
        this.selectedCar = null;
        
        // ✅ Переход на экран завершения
        this.$router.push({ 
          name: 'tripComplete',
          query: { cost: result.cost, duration: result.duration_minutes }
        });
      }
    } catch (e) {
      console.error('Finish error:', e);
    }
  },
    
    // ✅ Переход на экран разблокировки
  async goToUnlock() {
    this.vibrate('light'); // ✅ Было: this.haptic → стало: this.vibrate
    
    // Принудительно синхронизируем перед переходом
    if (this.activeTrip?.id && this.apiUserId) {
      try {
        await fetch(`${this.apiUrl}/api/trips/update`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            trip_id: this.activeTrip.id,
            drive_seconds: this.tripSeconds,
            wait_seconds: 0,
            fuel_level: this.selectedCar?.fuel
          })
        });
      } catch (e) {
        console.warn('Pre-sync failed:', e);
      }
    }

    this.$router.push({
      name: 'unlock',
      query: {
        model: this.selectedCar?.model,
        fuel: this.selectedCar?.fuel,
        trip_id: this.activeTrip?.id,  // ✅ Правильная ссылка
        car_id: this.selectedCar?.id,
        drive_seconds: this.tripSeconds,
        wait_seconds: 0
      }
    });
  },

  // ✅ ДОБАВЛЕНО: проверка активной поездки для b2 (если нужно отдельно)
  async canGoToControl() {
    if (!this.apiUserId) return false;
    
    try {
      const res = await fetch(`${this.apiUrl}/api/trips/active?user_id=${this.apiUserId}`);
      if (res.ok) {
        const trip = await res.json();
        return !!trip?.is_active;
      }
    } catch (e) {
      console.error('Check trip error:', e);
    }
    return false;
  },
    toggleLock() {
      this.vibrate('light');
      this.$router.push({ name: 'unlock', query: { model: this.selectedCar.model } });
    }
  }
};
</script>

<style scoped>
/* ===== БАЗОВЫЕ СТИЛИ (без изменений) ===== */
.loading-screen {
  position: fixed; inset: 0; background: #191C21; z-index: 9999;
  display: flex; flex-direction: column; justify-content: center; align-items: center;
}
.loading-logo { width: 200px; height: auto; margin-bottom: 40px; object-fit: contain; }
.spinner { position: relative; width: 32px; height: 32px; }
.dot {
  position: absolute; width: 100%; height: 100%; animation: spin 1.2s linear infinite;
}
.dot::before {
  content: ''; display: block; width: 4px; height: 4px;
  background-color: #FFFFFF; border-radius: 50%; margin: 0 auto;
}
.dot:nth-child(1) { transform: rotate(0deg); animation-delay: -1.1s; }
.dot:nth-child(2) { transform: rotate(45deg); animation-delay: -1.0s; }
.dot:nth-child(3) { transform: rotate(90deg); animation-delay: -0.9s; }
.dot:nth-child(4) { transform: rotate(135deg); animation-delay: -0.8s; }
.dot:nth-child(5) { transform: rotate(180deg); animation-delay: -0.7s; }
.dot:nth-child(6) { transform: rotate(225deg); animation-delay: -0.6s; }
.dot:nth-child(7) { transform: rotate(270deg); animation-delay: -0.5s; }
.dot:nth-child(8) { transform: rotate(315deg); animation-delay: -0.4s; }
@keyframes spin { 100% { transform: rotate(360deg); } }
.fade-leave-active { transition: opacity 0.5s ease; }
.fade-leave-to { opacity: 0; }

.map-wrapper { width: 100vw; height: 100dvh; position: relative; background: #111; overflow: hidden; font-family: 'Montserrat', sans-serif; }
#leaflet-map { position: absolute; inset: 0; z-index: 1; }
.top-gradient-overlay { position: absolute; top: 0; width: 100%; height: 180px; background: linear-gradient(180deg, #11151A 0%, rgba(17, 21, 26, 0) 100%); z-index: 5; pointer-events: none; }
.top-nav { position: absolute; top: 20px; left: 25px; right: 25px; z-index: 10; display: flex; justify-content: space-between; align-items: center; }
.header-logo { width: 85px; opacity: 0.8; }
.profile-icon { width: 42px; height: 42px; border-radius: 50%; border: 2px solid #fff; overflow: hidden; background: #222; }
.profile-icon img { width: 100%; height: 100%; object-fit: cover; }
.search-wrapper { position: absolute; top: 75px; left: 50%; transform: translateX(-50%); z-index: 10; }
.search-bar { 
  width: 340px; height: 42px; background: #11151ACC; border: 2px solid #121316; 
  border-radius: 30px; backdrop-filter: blur(10px); display: flex; align-items: center; padding: 0 18px; box-sizing: border-box;
}
.search-input { 
  background: none; border: none; width: 100%; text-align: right; outline: none;
  font-family: 'Montserrat', sans-serif; font-weight: 700; font-size: 16.81px; line-height: 80%; color: #545659;
}

:deep(.custom-div-icon) { background: none !important; border: none !important; }
:deep(.car-marker) { display: flex; align-items: center; white-space: nowrap; }
:deep(.marker-circle) {
  width: 34px; height: 34px; min-width: 34px;
  background: #2FB8FF; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 0 10px rgba(0,0,0,0.5);
}
:deep(.is-amg .marker-circle) { background: linear-gradient(180deg, #34BBFE 0%, #9BEAD9 100%); }
:deep(.marker-dot) { width: 26px; height: 26px; background: #11151A; border-radius: 50%; }
:deep(.marker-text) {
  margin-left: 10px; color: white;
  font-family: 'Montserrat', sans-serif; font-weight: 400; font-size: 12px; line-height: 1.2;
  text-shadow: 0 2px 4px rgba(0,0,0,0.8);
}
:deep(.brand-line) { font-size: 10px; opacity: 0.8; }
:deep(.model-line) { font-size: 13px; font-weight: 500; }

/* ===== НИЖНЯЯ НАВИГАЦИЯ ===== */
.footer-nav {
  position: absolute; bottom: calc(29px + env(safe-area-inset-bottom));
  width: 100%; display: flex; justify-content: center; z-index: 1000;
}
.nav-bar {
  background: #11151AE5; border-radius: 100px; padding: 0 20px;
  height: 52px; display: flex; gap: 40px; align-items: center;
}
.nav-icon { width: 50px; height: 50px; object-fit: contain; cursor: pointer; }
.nav-icon:active { transform: scale(0.9); transition: transform 0.1s ease; }
.nav-icon.active { filter: drop-shadow(0 0 8px rgba(47, 184, 255, 0.6)); }

/* ===== ШТОРКА: базовая геометрия ===== */
.bottom-sheet-wrapper {
  position: absolute; bottom: 0; left: 50%; transform: translateX(-50%);
  width: 440px; height: 555px; z-index: 2000; pointer-events: none;
}
/* ✅ Запрет закрытия: визуальный индикатор */
.bottom-sheet-wrapper.is-locked .sheet-handle {
  opacity: 0.3; cursor: not-allowed;
}

.sheet-glass-top {
  position: absolute; top: 0; width: 100%; height: 555px;
  background: #FFFFFFCC; backdrop-filter: blur(4px);
  border-radius: 35px 35px 0 0; z-index: 10; pointer-events: auto;
}
.is-amg .sheet-glass-top {
  background: #000000 !important; backdrop-filter: blur(4px) !important;
  box-shadow: 0px 0px 40px 0px #2FB8FF80;
}
.sheet-content-bottom {
  position: absolute; top: 118px; bottom: 0; width: 100%;
  background: #191C21; border-radius: 35px 35px 0 0;
  z-index: 20; pointer-events: auto; overflow: visible;
}
.model-name-box {
  position: absolute; width: 191px; height: 58px; top: 28px; left: 47px;
  font-family: 'Montserrat', sans-serif; font-weight: 700; font-size: 24px;
  line-height: 100%; color: #13151A; display: flex; align-items: center; opacity: 1;
}
.is-amg .model-name-box { color: #FFFFFF !important; }

/* ===== ТАРИФ И ТОПЛИВО (без изменений) ===== */
.tariff-pos { position: absolute; top: 48px; left: 48px; z-index: 10; }
.label-small { font-size: 16px; color: #888; margin-bottom: 2px; }
.value-large { font-family: 'Gros Ventre'; font-size: 30px; color: #FFF; }
.price-blue { font-family: 'Gros Ventre'; font-size: 20px; color: #4DA3DE; margin-top: 10px; }
.sub-label {
  font-family: 'Montserrat', sans-serif; font-weight: 400; font-size: 12px;
  line-height: 18px; color: #2FB8FF; text-transform: uppercase;
}
.fuel-pos { position: absolute; top: 103px; left: 312px; }
.fuel-row { display: flex; align-items: baseline; }
.fuel-icon-img { width: 16px; margin-right: 8px; }
.fuel-num { font-size: 34px; font-weight: 700; color: #FFF; }
.fuel-unit { font-size: 18px; color: #FFF; margin-left: 4px; }
.fuel-total { font-size: 18px; color: #2FB8FF; margin-left: 24px; margin-top: -5px; }

/* ===== ХАРАКТЕРИСТИКИ (без изменений) ===== */
.specs-row {
  position: absolute; top: 230px; width: 100%;
  display: flex; justify-content: space-between; padding: 0 15px; box-sizing: border-box;
}
.spec-item { display: flex; flex-direction: column; align-items: center; flex: 1; }
.spec-val { font-family: 'Gros Ventre'; font-size: 28px; color: #FFFFFF; }
.unit-s { font-size: 14px; vertical-align: baseline; margin-left: 2px; }
.spec-lab {
  font-family: 'Montserrat', sans-serif; font-weight: 400; font-size: 11px;
  line-height: 14px; letter-spacing: -0.2px; text-align: center;
  text-transform: uppercase; color: #2FB8FF; margin-top: 4px;
}
.spec-divider { width: 3px; height: 35px; background: #FFFFFF; margin-top: 5px; border-radius: 1px; }
.production-year { position: absolute; top: 305px; left: 48px; display: flex; align-items: center; }
.year-label, .year-value {
  font-family: 'Montserrat', sans-serif; font-weight: 400; font-size: 16px;
  line-height: 18px; color: #FFFFFF;
}
.year-value {
  margin-left: 6px; font-family: 'Gros Ventre', sans-serif;
  font-weight: 600; font-size: 16px; line-height: 100%; color: #FFFFFF;
}

/* ===== МАШИНА И СВЕЧЕНИЕ (без изменений) ===== */
.car-anchor {
  position: absolute; width: 256px; height: 156px; top: 51px; left: 173px;
  z-index: 1000; pointer-events: none;
}
.car-main-img { width: 100%; height: 100%; position: relative; z-index: 1001; }
.car-glow {
  position: absolute; width: 320px; height: 60px; top: 112px; left: -32px;
  background: radial-gradient(50% 50% at 50% 50%, rgba(47, 184, 255, 0.35) 0%, rgba(47, 184, 255, 0) 100%);
  filter: blur(10px); z-index: -1;
}
.is-amg .car-glow {
  top: 102px; left: -35px;
  background: radial-gradient(50% 50% at 50% 50%, rgba(47, 184, 255, 0.35) 0%, rgba(158, 236, 217, 0) 100%);
}
.sheet-handle {
  position: absolute; width: 100px; height: 4px; top: 18px; left: 170px;
  border-radius: 10px; background: #2A2D32; cursor: pointer;
}
.is-amg .sheet-handle { background: #FFFFFF !important; }

/* ===== КНОПКИ: базовые стили ===== */
.btn-action {
  position: absolute; width: 151px; height: 42px; top: 345px; left: 144px;
  background: #4DA3DE; border-radius: 31px; border: none;
  display: flex; align-items: center; justify-content: center; cursor: pointer;
  color: #FFFFFF; font-family: 'Gros Ventre'; font-weight: 600; font-size: 22px; line-height: 80%;
}
.btn-action:active { transform: scale(0.98); transition: transform 0.1s ease; }
.label-tariff { color: #FFFFFF !important; opacity: 1; }

.btn-action.btn-reserve {
  width: 200px; /* ✅ Было: 151px → стало: 200px */
  height: 42px;
  background: #4DA3DE;
  border-radius: 31px;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #FFFFFF;
  font-family: 'Gros Ventre', sans-serif;
  font-weight: 600;
  font-size: 20px; /* ✅ Чуть меньше, чтобы точно влезло */
  line-height: 100%;
  position: absolute;
  top: 345px;
  left: 50%;
  transform: translateX(-50%); /* ✅ Центрируем */
}
.btn-action.btn-reserve:active { 
  transform: translateX(-50%) scale(0.98); 
  transition: transform 0.1s ease; 
}
/* ✅ НОВЫЕ СТИЛИ ДЛЯ БРОНИРОВАНИЯ */

/* Блок таймера + кнопка "Есть проблема" */
/* ===== ТАЙМЕР БРОНИРОВАНИЯ: выравнивание с trip-stats ===== */
.reservation-timer-block {
  position: absolute;
  top: 230px;              /* ✅ Совпадает с .trip-stats-pos */
  left: 0;
  width: 100%;
  display: flex;
  justify-content: space-between; /* ✅ Растягиваем по краям */
  align-items: center;
  padding: 0 70px;         /* ✅ Совпадает с .trip-stats-pos */
  box-sizing: border-box;
  pointer-events: none;
}
.timer-display {
  display: flex;
  flex-direction: column;
  align-items: flex-start; /* ✅ Прижимаем влево */
  pointer-events: auto;
}

.timer-value {
  font-family: 'Gros Ventre', sans-serif;
  font-weight: 600;
  font-size: 28px;
  color: #FFFFFF;
  line-height: 100%;
}

.timer-label {
  font-family: 'Montserrat', sans-serif;
  font-weight: 400;
  font-size: 11px;
  color: #FFFFFF;
  text-transform: uppercase;
  margin-top: 4px;
  opacity: 0.9;
}
.problem-btn-wrapper {
  display: flex;
  align-items: center;
  justify-content: flex-end; /* ✅ Прижимаем вправо */
  pointer-events: auto;
}

.problem-btn {
  width: 110px;
  height: 52px;
  background: transparent;
  border: 2px solid #FFFFFF;
  border-radius: 21px;
  padding: 0;
  font-family: 'Gros Ventre', sans-serif;
  font-weight: 600;
  font-size: 16px;
  color: #FFFFFF;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  line-height: 100%;
  transition: transform 0.1s ease, opacity 0.1s ease;
}

.problem-text {
  display: block;
  white-space: pre-line;
}

.problem-btn:active {
  transform: scale(0.98);
  opacity: 0.9;
}
/* Кнопки "В путь" / "Отменить" */
.reservation-actions {
  position: absolute;
  top: 345px;
  left: 0;
  width: 100%;
  display: flex;
  justify-content: center;
  gap: 15px;
  padding: 0 40px;
  box-sizing: border-box;
}

.btn-primary {
  /* ✅ "В путь" — слева, как "Открыть" в поездке */
  width: 160px; /* ✅ Как btn-open-small */
  height: 42px;
  background: #4DA3DE;
  border-radius: 31px;
  border: none;
  font-family: 'Gros Ventre', sans-serif;
  font-weight: 600;
  font-size: 20px;
  color: #FFFFFF;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}
.btn-primary:active { transform: scale(0.98); }

.btn-secondary {
  width: 160px;
  height: 42px;
  background: transparent;
  border: 2px solid #5D6167;
  border-radius: 31px;
  font-family: 'Gros Ventre', sans-serif;
  font-weight: 600;
  font-size: 20px;
  color: #FFFFFF;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}
.btn-secondary:active { transform: scale(0.98); opacity: 0.9; }

/* ===== СТИЛИ ПОЕЗДКИ: время + стоимость БЕЗ разделителя ===== */
.trip-stats-pos {
  position: absolute;
  top: 230px;
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 70px; /* ✅ Было: 47px → стало: 70px (сдвигаем блоки к центру на ~23px) */
  box-sizing: border-box;
  pointer-events: none;
}

.trip-stat-block {
  display: flex;
  flex-direction: column;
  pointer-events: auto;
}

.trip-stat-block:first-child {
  align-items: flex-start;
}

.trip-stat-block:last-child {
  align-items: flex-end;
  text-align: right;
}

.trip-val {
  font-family: 'Gros Ventre', sans-serif;
  font-weight: 600;
  font-size: 28px;
  line-height: 100%;
  color: #FFFFFF;
}

.trip-lab {
  font-family: 'Montserrat', sans-serif;
  font-weight: 400;
  font-size: 11px;
  text-transform: uppercase;
  color: #FFFFFF;
  margin-top: 4px;
  opacity: 0.9;
}

/* Кнопки "Открыть" / "Завершить" */
.trip-actions-bottom {
  position: absolute;
  top: 345px;
  width: 100%;
  display: flex;
  justify-content: center;
  gap: 15px;
  padding: 0 47px;
  box-sizing: border-box;
}

.btn-open-small, .btn-finish-small {
  width: 160px;
  height: 42px;
  border-radius: 31px;
  font-family: 'Gros Ventre', sans-serif;
  font-weight: 600;
  font-size: 18px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
}
.btn-open-small { background: #4DA3DE; color: #FFFFFF; }
.btn-finish-small { background: transparent; border: 2px solid #5D6167; color: #FFFFFF; }
.btn-open-small:active, .btn-finish-small:active { transform: scale(0.98); }

/* ===== АНИМАЦИИ ===== */
.sheet-enter-active, .sheet-leave-active { transition: transform 0.3s ease; }
.sheet-enter-from, .sheet-leave-to { transform: translate(-50%, 100%); }

/* ===== АДАПТИВ ===== */
@media (max-height: 750px) {
  .reservation-timer-block { top: 200px; }
  .reservation-actions { top: 310px; }
  .trip-stats-pos { top: 200px; }
  .trip-actions-bottom { top: 310px; }
}
</style>