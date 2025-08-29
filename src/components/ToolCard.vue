<template>
  <div class="tool-card" @click="handleClick">
    <div class="tool-icon">
      <Icon :icon="icon" />
    </div>
    <h3 class="tool-title">{{ title }}</h3>
    <p class="tool-description">{{ description }}</p>
    <div class="tool-tags">
      <span v-for="tag in tags" :key="tag" class="tool-tag">{{ tag }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Icon } from '@iconify/vue'
import { useRouter } from 'vue-router'

interface Props {
  icon: string
  title: string
  description: string
  tags: string[]
  link?: string
}

const props = defineProps<Props>()
const router = useRouter()

const handleClick = () => {
  if (props.link) {
    if (props.link.startsWith('http')) {
      window.open(props.link, '_blank')
    } else {
      router.push(props.link)
    }
  }
}
</script>

<style scoped lang="scss">
.tool-card {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 16px;
  padding: 2rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  height: 100%;
  
  &:hover {
    transform: translateY(-5px);
    background: rgba(255, 255, 255, 0.15);
    box-shadow: 0 10px 30px rgba(99, 102, 241, 0.2);
  }
  
  .tool-icon {
    font-size: 3rem;
    color: #6366f1;
    margin-bottom: 1rem;
  }
  
  .tool-title {
    font-size: 1.25rem;
    font-weight: 600;
    color: #fff;
    margin-bottom: 0.5rem;
  }
  
  .tool-description {
    color: rgba(255, 255, 255, 0.7);
    line-height: 1.6;
    margin-bottom: 1rem;
  }
  
  .tool-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    justify-content: center;
    
    .tool-tag {
      background: rgba(99, 102, 241, 0.2);
      color: #a5b4fc;
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.75rem;
    }
  }
}
</style>