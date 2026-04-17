import { createRouter, createWebHistory } from 'vue-router'
import MapView from '@/views/MapView.vue'
import UnlockView from '@/views/UnlockScreen.vue'
import MainControl from '@/views/MainControl.vue'
import UserProfile from '@/views/UserProfile.vue';
import AddCard from '@/views/AddCard.vue';
import TripComplete from '@/views/TripComplete.vue'
import ErrorPage from '@/views/Error.vue'
import Alarm from '@/views/Alarm.vue'

const routes = [
  {
    path: '/',
    name: 'start',
    component: () => import('../views/StartView.vue')
  },
  {
    path: '/map',
    name: 'map',
    component: () => import('../views/MapView.vue')
  },
  {
    path: '/unlock',
    name: 'unlock',
    component: () => import('../views/UnlockScreen.vue'),
    props: true
  },
  {
    path: '/control',
    name: 'Control',
    component: MainControl
  },
  {
    path: '/profile',
    name: 'profile',
    component: UserProfile
  },
  {
    path: '/add-card',
    name: 'add-card',
    component: AddCard
  },
  {
    path: '/trip-complete',
    name: 'tripComplete',
    component: TripComplete
  },
  {
    path: '/error',
    name: 'error',
    component: ErrorPage
  },
  {
    path: '/alarm',
    name: 'alarm',
    component: Alarm
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})


export default router