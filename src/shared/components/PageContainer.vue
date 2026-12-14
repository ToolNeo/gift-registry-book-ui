<script setup lang="ts">
import { Button as AButton } from 'ant-design-vue'
import { useI18n } from 'vue-i18n'
const props = defineProps({
  title: { type: String, required: true },
  back: { type: Boolean, default: false },
})
const emit = defineEmits<{ back: [] }>()
const { t } = useI18n()
</script>
<template>
  <section class="pro-page">
    <header class="toolbar pro-page-header">
      <div class="page-heading">
        <a-button v-if="props.back" @click="emit('back')">{{ t('common.back') }}</a-button>
        <h1 class="page-title">{{ props.title }}</h1>
      </div>
      <div v-if="$slots.actions" class="page-actions">
        <slot name="actions" />
      </div>
    </header>
    <slot />
  </section>
</template>
<style scoped>
.pro-page {
  min-width: 0;
}
.pro-page-header {
  gap: var(--space-4);
  margin-bottom: var(--space-6);
  padding-block: var(--space-2);
}
.page-heading {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-width: 0;
}
.page-title {
  margin: 0;
  font-size: var(--text-title);
  font-weight: 650;
  line-height: 1.3;
  letter-spacing: -0.035em;
  overflow-wrap: anywhere;
}
.page-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}
@media (width <= 640px) {
  .pro-page-header {
    align-items: flex-start;
    margin-bottom: var(--space-4);
  }
  .page-title {
    font-size: 1.5rem;
  }
  .page-actions {
    max-width: 100%;
  }
}
</style>
