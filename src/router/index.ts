import { createRouter, createWebHistory } from 'vue-router'
import HomePage from '../views/HomePage.vue'
import JsonFormatter from '../views/JsonFormatter.vue'
import CryptoTool from '../views/CryptoTool.vue'
import CurlConverter from '../views/CurlConverter.vue'
import JsonToSql from '../views/JsonToSql.vue'
import Base64ImageTool from '../views/Base64ImageTool.vue'
import JsFormatter from '../views/JsFormatter.vue'
import CookieFormatter from '../views/CookieFormatter.vue'
import UrlEncoder from '../views/UrlEncoder.vue'
import TimeConverter from '../views/TimeConverter.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: HomePage
  },
  {
    path: '/json-formatter',
    name: 'JsonFormatter',
    component: JsonFormatter
  },
  {
    path: '/crypto-tool',
    name: 'CryptoTool',
    component: CryptoTool
  },
  {
    path: '/curl-converter',
    name: 'CurlConverter',
    component: CurlConverter
  },
  {
    path: '/json-to-sql',
    name: 'JsonToSql',
    component: JsonToSql
  },
  {
    path: '/base64-image',
    name: 'Base64ImageTool',
    component: Base64ImageTool
  },
  {
    path: '/js-formatter',
    name: 'JsFormatter',
    component: JsFormatter
  },
  {
    path: '/cookie-formatter',
    name: 'CookieFormatter',
    component: CookieFormatter
  },
  {
    path: '/url-encoder',
    name: 'UrlEncoder',
    component: UrlEncoder
  },
  {
    path: '/time-converter',
    name: 'TimeConverter',
    component: TimeConverter
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router