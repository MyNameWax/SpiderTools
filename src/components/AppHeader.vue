<template>
  <header class="app-header">
    <div class="header-content">
      <div class="logo">
        <Icon icon="mdi:spider-web" class="logo-icon" />
        <span class="logo-text">爬虫急救箱</span>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { Icon } from '@iconify/vue'
</script>

<style scoped lang="scss">
.app-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  
  .header-content {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 2rem;
    height: 70px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  
  .logo {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    
    .logo-icon {
      font-size: 2rem;
      color: #6366f1;
    }
    
    .logo-text {
      font-size: 1.5rem;
      font-weight: 700;
      background: linear-gradient(135deg, #6366f1, #8b5cf6);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
  }
}

@media (max-width: 768px) {
  .app-header .header-content {
    padding: 0 1rem;
  }
  
  .logo-text {
    font-size: 1.25rem;
  }
}
</style>