import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import vkBridge from '@vkontakte/vk-bridge'

const app = createApp(App)

// 1. Инициализация VK Mini App
// Отправляем событие инициализации сразу при старте
vkBridge.send('VKWebAppInit')
  .then(() => {
    console.log('VK Bridge initialized');
  })
  .catch((error) => {
    console.error('VK Bridge init failed', error);
  });

// 2. Обработка темы VK (по желанию)
// VK присылает данные о теме через событие VKWebAppUpdateConfig
vkBridge.subscribe((event) => {
  if (event.detail.type === 'VKWebAppUpdateConfig') {
    const scheme = event.detail.data.scheme ? event.detail.data.scheme : 'client_light';
    document.body.setAttribute('scheme', scheme); // Устанавливаем атрибут для CSS
  }
});

app.use(router)
app.mount('#app')