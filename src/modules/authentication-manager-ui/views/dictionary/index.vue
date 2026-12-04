<script setup lang="ts">
defineOptions({ name: 'DictionaryView' })
import { ref } from 'vue'
import { Empty as AEmpty } from 'ant-design-vue'
import { useI18n } from 'vue-i18n'
import dayjs from 'dayjs'
import type { SystemRecord } from '@/modules/authentication-manager-ui/types/common'
import PageContainer from '@/shared/components/PageContainer.vue'
import DictionaryList from '@/modules/authentication-manager-ui/views/dictionary/components/DictionaryList.vue'
import DictionaryItems from '@/modules/authentication-manager-ui/views/dictionary/components/DictionaryItems.vue'
const { t } = useI18n()
const selected = ref<SystemRecord>()
</script>
<template>
  <page-container :title="t('system.dictionary')"
    ><div class="dictionary-workspace panel">
      <aside><dictionary-list @select="selected = $event" /></aside>
      <section>
        <template v-if="selected"
          ><div class="dictionary-summary">
            <div>{{ t('organization.dictionaryId') }}：{{ selected.id }}</div>
            <div>{{ t('system.describe') }}：{{ selected.describe || '--' }}</div>
            <div>
              {{ t('system.createTime') }}：{{
                selected.createTime
                  ? dayjs(Number(selected.createTime)).format('YYYY-MM-DD HH:mm:ss')
                  : '--'
              }}
            </div>
          </div>
          <dictionary-items :key="selected.id" :dictionary="selected" /></template
        ><a-empty v-else />
      </section></div
  ></page-container>
</template>
<style scoped>
.dictionary-workspace {
  display: grid;
  grid-template-columns: minmax(240px, 290px) minmax(0, 1fr);
  gap: var(--space-6);
}
.dictionary-workspace aside {
  min-width: 0;
  border-right: 1px solid var(--color-border);
  padding-right: var(--space-6);
}
.dictionary-workspace section {
  min-width: 0;
}
.dictionary-summary {
  display: grid;
  gap: var(--space-2);
  padding: 0 0 var(--space-4);
  margin-bottom: var(--space-4);
  border-bottom: 1px solid var(--color-border);
  color: var(--color-muted);
  font-size: var(--text-small);
  overflow-wrap: anywhere;
  font-variant-numeric: tabular-nums;
}
@media (width <= 960px) {
  .dictionary-workspace {
    grid-template-columns: minmax(0, 1fr);
  }
  .dictionary-workspace aside {
    padding: 0 0 var(--space-6);
    border-right: 0;
    border-bottom: 1px solid var(--color-border);
  }
}
</style>
