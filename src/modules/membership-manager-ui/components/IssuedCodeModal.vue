<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import {
  Alert as AAlert,
  Button as AButton,
  Input as AInput,
  Modal as AModal,
  Space as ASpace,
} from 'ant-design-vue'
import { copyText } from '@/shared/utils/feedback'
import type { IssueResult } from '../types'
defineProps<{
  result: IssueResult | undefined
  deliveryError: string
  deliveryLoading: boolean
}>()
const emit = defineEmits<{ close: []; refresh: [] }>()
const { t } = useI18n()
</script>
<template>
  <a-modal
    :open="!!result?.code"
    :title="t('membership.issuedTitle')"
    :footer="null"
    :mask-closable="false"
    :destroy-on-close="true"
    @cancel="emit('close')"
  >
    <div v-if="result?.code" class="stack">
      <a-alert type="warning" :message="t('membership.onceHint')" show-icon />
      <dl class="issued-recipient">
        <div>
          <dt>{{ t('membership.username') }}</dt>
          <dd>{{ result.authorization.username }}</dd>
        </div>
        <div>
          <dt>{{ t('membership.recipientEmail') }}</dt>
          <dd>{{ result.authorization.recipientEmail || '--' }}</dd>
        </div>
      </dl>
      <a-alert
        :type="
          result.authorization.deliveryStatus === 'SENT'
            ? 'success'
            : result.authorization.deliveryStatus === 'FAILED'
              ? 'error'
              : 'info'
        "
        :message="
          t(`membership.delivery${result.authorization.deliveryStatus || 'NOT_SENT'}`)
        "
        :description="
          t(`membership.deliveryHint${result.authorization.deliveryStatus || 'NOT_SENT'}`)
        "
        show-icon
      />
      <a-alert v-if="deliveryError" type="warning" :message="deliveryError" show-icon>
        <template #action
          ><a-button :loading="deliveryLoading" @click="emit('refresh')">{{
            t('common.retry')
          }}</a-button></template
        >
      </a-alert>
      <a-input
        :value="result.code"
        :aria-label="t('membership.code')"
        readonly
        autocomplete="off"
        class="issued-code"
      />
      <a-space wrap class="issued-actions">
        <a-button type="primary" @click="copyText(result.code)">{{
          t('membership.copy')
        }}</a-button>
        <a-button @click="emit('close')">{{ t('membership.closeCode') }}</a-button>
      </a-space>
    </div>
  </a-modal>
</template>
<style scoped>
.issued-recipient {
  display: grid;
  gap: var(--space-3);
  margin: 0;
}
.issued-recipient > div {
  display: grid;
  grid-template-columns: minmax(0, 100px) minmax(0, 1fr);
  gap: var(--space-3);
}
.issued-recipient dt {
  color: var(--color-muted);
}
.issued-recipient dd {
  margin: 0;
  font-weight: 500;
  overflow-wrap: anywhere;
}
.issued-code {
  padding: var(--space-4);
  font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
  font-size: 1rem;
  line-height: 1.6;
  letter-spacing: 0.04em;
  background: var(--color-surface-secondary);
}
.issued-actions {
  justify-content: flex-end;
  padding-top: var(--space-2);
}
@media (width <= 640px) {
  .issued-recipient > div {
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-1);
  }
  .issued-actions :deep(.ant-btn) {
    min-height: 44px;
  }
}
</style>
