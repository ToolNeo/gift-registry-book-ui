<script setup lang="ts">
import { Result as AResult, Button as AButton } from 'ant-design-vue'
import { useRouter, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
const router = useRouter()
const route = useRoute()
const { t } = useI18n()
</script>
<template>
  <div class="public-shell">
    <a-result
      class="error-card"
      :status="route.path === '/403' ? '403' : '404'"
      :title="t(route.path === '/403' ? 'common.forbidden' : 'common.notFound')"
      ><template #extra
        ><a-button type="primary" @click="router.push('/')">{{
          t('common.home')
        }}</a-button></template
      ></a-result
    >
  </div>
</template>
<style scoped>
.error-card {
  width: min(640px, 100%);
  padding: 48px 24px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-large);
  background: var(--color-surface);
  box-shadow: var(--shadow-panel);
}
.error-card :deep(.ant-result-title) {
  font-size: var(--text-title);
  font-weight: 600;
}
.error-card :deep(.ant-result-extra) {
  margin-top: var(--space-8);
}
@media (width <= 640px) {
  .error-card {
    padding: 32px 16px;
  }
}
</style>
