<template>
  <footer class="app-footer">
    <div class="footer-content">
      <div class="footer-section">
        <h3>爬虫急救箱 | Spider Icu</h3>
        <p>让你更专注于改变世界</p>
      </div>

      <div class="footer-section">
        <h4>联系我们</h4>
        <div class="social-links">
          <a href="#" class="social-link" @click.prevent="showWeChatModal = true">
            <Icon icon="mdi:wechat" />
          </a>
          <a href="https://github.com/MyNameWax" target="_blank" class="social-link">
            <Icon icon="mdi:github" />
          </a>
        </div>
      </div>
    </div>

    <div class="footer-bottom">
      <p>&copy; {{ new Date().getFullYear() }} Spider Icu. 让你更专注于改变世界</p>
    </div>

    <!-- WeChat 弹窗 -->
    <n-modal
      v-model:show="showWeChatModal"
      preset="dialog"
      :style="{ width: '400px', background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)' }"
      :show-icon="false"
      :mask-closable="true"
    >
      <template #header>
        <div class="modal-header">
          <Icon icon="mdi:wechat" class="modal-icon" />
          <span>联系我们</span>
        </div>
      </template>
      
      <div class="modal-content">
        <div class="qr-section">
          <div style="justify-content: center;" class="qr-placeholder">
            <img src="../../public/code.png"></img>
          </div>
        </div>
        
        <div class="contact-info">
          <div class="info-item">
            <Icon icon="mdi:account-tie" />
            <span><strong>技术支持：</strong>扫码添加微信，获取技术支持</span>
          </div>
          
          <div class="info-item">
            <Icon icon="mdi:bullhorn" />
            <span><strong>广告招商：</strong>商务合作、广告投放咨询</span>
          </div>
          
          <div class="info-item">
            <Icon icon="mdi:information" />
            <span>请备注来意，我们会尽快回复您</span>
          </div>
        </div>
      </div>
      
      <template #action>
        <n-button @click="showWeChatModal = false" type="primary" class="close-btn">
          关闭
        </n-button>
      </template>
    </n-modal>
  </footer>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Icon } from "@iconify/vue";
import { NModal, NButton } from 'naive-ui'

const showWeChatModal = ref(false)
</script>

<style scoped lang="scss">
.app-footer {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-top: 1px solid rgba(255, 255, 255, 0.2);
  color: rgba(255, 255, 255, 0.8);

  .footer-content {
    max-width: 1200px;
    margin: 0 auto;
    padding: 3rem 2rem 2rem;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 2rem;
  }

  .footer-section {
    h3,
    h4 {
      color: #fff;
      margin-bottom: 1rem;
    }

    p {
      color: rgba(255, 255, 255, 0.7);
      line-height: 1.6;
    }
  }

  .footer-links {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;

    a {
      color: rgba(255, 255, 255, 0.7);
      text-decoration: none;
      transition: color 0.3s ease;

      &:hover {
        color: #6366f1;
      }
    }
  }

  .social-links {
    display: flex;
    gap: 1rem;

    .social-link {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      background: rgba(255, 255, 255, 0.1);
      border-radius: 50%;
      color: rgba(255, 255, 255, 0.8);
      text-decoration: none;
      transition: all 0.3s ease;

      &:hover {
        background: #6366f1;
        color: #fff;
        transform: translateY(-2px);
      }
    }
  }

  .footer-bottom {
    text-align: center;
    padding: 1.5rem 2rem;
    border-top: 1px solid rgba(255, 255, 255, 0.1);

    p {
      color: rgba(255, 255, 255, 0.6);
      font-size: 0.9rem;
    }
  }

  // 弹窗样式
  :deep(.n-modal) {
    .n-dialog {
      background: rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(20px);
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 16px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
    }

    .n-dialog__title {
      color: #fff;
      font-size: 1.5rem;
      font-weight: 600;
    }
  }

  .modal-header {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: #fff;
    font-size: 1.5rem;
    font-weight: 600;

    .modal-icon {
      font-size: 1.8rem;
      color: #22c55e;
    }
  }

  .modal-content {
    padding: 1rem 0;
    color: #fff;

    .qr-section {
      text-align: center;
      margin-bottom: 2rem;

      .qr-placeholder {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1rem;
        padding: 2rem;
        background: rgba(255, 255, 255, 0.05);
        border-radius: 12px;
        border: 2px dashed rgba(255, 255, 255, 0.2);

        .qr-icon {
          font-size: 4rem;
          color: rgba(255, 255, 255, 0.6);
        }

        p {
          color: rgba(255, 255, 255, 0.8);
          font-size: 1.1rem;
          font-weight: 500;
        }
      }
    }

    .contact-info {
      display: flex;
      flex-direction: column;
      gap: 1rem;

      .info-item {
        display: flex;
        align-items: flex-start;
        gap: 0.75rem;
        padding: 0.75rem;
        background: rgba(255, 255, 255, 0.05);
        border-radius: 8px;
        font-size: 0.95rem;
        line-height: 1.5;

        svg {
          font-size: 1.2rem;
          color: #6366f1;
          margin-top: 0.1rem;
          flex-shrink: 0;
        }

        strong {
          color: #fff;
          font-weight: 600;
        }
      }
    }
  }

  .close-btn {
    background: #6366f1;
    border-color: #6366f1;
    color: #fff;

    &:hover {
      background: #4f46e5;
      border-color: #4f46e5;
    }
  }
}

@media (max-width: 768px) {
  .footer-content {
    padding: 2rem 1rem 1rem;
    grid-template-columns: 1fr;
    text-align: center;
  }
}
</style>
