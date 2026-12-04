<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  Alert as AAlert,
  Button as AButton,
  Card as ACard,
  Form as AForm,
  FormItem as AFormItem,
  Image as AImage,
  Input as AInput,
  Tag as ATag,
} from 'ant-design-vue'
import type { TableColumnsType } from 'ant-design-vue'
import PageContainer from '@/shared/components/PageContainer.vue'
import QueryTable from '@/shared/components/QueryTable.vue'
import LoadState from '@/shared/components/LoadState.vue'
import { usePermissions } from '@/shared/auth/provider'
import PackageCards from '../components/PackageCards.vue'
import { useMembershipCenter } from '../hooks/useMembershipCenter'
import { membershipDate, membershipPrice } from '../utils/format'
import type { MembershipHistory } from '../types'
import wechatPaymentCode from '../assets/file/play.png'

defineOptions({ name: 'MembershipCenter' })
const { t } = useI18n()
const permissions = usePermissions()
const center = useMembershipCenter()
const {
  membership,
  history,
  usage,
  task,
  draft,
  refreshWarning,
  timeRemaining,
} = center
const state = computed(() =>
  membership.status?.state === 'EXEMPT'
    ? 'EXEMPT'
    : membership.unlimited
      ? 'VIP'
      : 'FREE',
)
const columns = computed<TableColumnsType<MembershipHistory>>(() => [
  { title: t('membership.package'), dataIndex: 'packageId', width: 110 },
  { title: t('membership.price'), dataIndex: 'priceCents', width: 110 },
  { title: t('membership.days'), dataIndex: 'days', width: 90 },
  { title: t('membership.redeemedAt'), dataIndex: 'redeemedAt', width: 190 },
  {
    title: t('membership.beforeExpiresAt'),
    dataIndex: 'beforeExpiresAt',
    width: 190,
  },
  {
    title: t('membership.afterExpiresAt'),
    dataIndex: 'afterExpiresAt',
    width: 190,
  },
])
</script>
<template>
  <page-container :title="t('membership.center')" class="membership-page">
    <template #actions
      ><a-button :loading="membership.loading" @click="center.refresh">{{
        t('common.refresh')
      }}</a-button></template
    >
    <div class="membership-layout">
      <load-state
        :loading="membership.loading && !membership.status"
        :error="membership.error"
        @retry="center.refresh"
      >
        <section class="membership-status panel" :aria-label="t('membership.status')">
          <div class="membership-status-heading">
            <div class="membership-status-title">
              <h2>{{ t('membership.status') }}</h2>
              <a-tag :color="membership.unlimited ? 'gold' : 'default'">{{
                t(`membership.${state}`)
              }}</a-tag>
            </div>
            <span v-if="usage.data.value" class="membership-usage muted">
              {{
                t('membership.activityQuota', {
                  used: usage.data.value.ownedActivityCount,
                  limit: usage.data.value.activityLimit ?? t('membership.unlimitedLimit'),
                })
              }}
            </span>
          </div>
          <div class="membership-summary">
            <template v-if="state === 'VIP'">
              <span
                >{{ t('membership.expiresAt') }}：{{
                  membershipDate(membership.status?.expiresAt)
                }}</span
              >
              <span v-if="timeRemaining" class="membership-countdown">{{
                t('membership.timeRemaining', timeRemaining)
              }}</span>
            </template>
            <span v-else-if="state === 'EXEMPT'">{{ t('membership.exemptHint') }}</span>
            <span v-else>{{ t('membership.freeHint') }}</span>
          </div>
          <a-alert
            v-if="usage.error.value"
            :message="usage.error.value"
            type="error"
            show-icon
          />
        </section>
      </load-state>
      <a-card class="membership-plans" :title="t('membership.packages')">
        <div class="stack">
          <p>{{ t('membership.benefits') }}</p>
          <package-cards :packages="membership.packages" />
          <p class="muted">{{ t('membership.packageActivation') }}</p>
        </div>
      </a-card>
      <a-card class="membership-payment-panel" :title="t('membership.wechatPayment')">
        <div class="stack">
          <div class="membership-offline-payment">
            <figure class="membership-payment-code">
              <a-image
                :src="wechatPaymentCode"
                :alt="t('membership.paymentCodeAlt')"
                :title="t('membership.paymentPreview')"
                width="100%"
              >
                <template #previewMask>{{ t('membership.paymentPreview') }}</template>
              </a-image>
            </figure>
            <div class="stack">
              <p>{{ t('membership.offlineHint') }}</p>
              <p class="membership-payment-required">
                {{ t('membership.paymentDetailsHint') }}
              </p>
            </div>
          </div>
          <details class="membership-rules">
            <summary>{{ t('membership.rules') }}</summary>
            <div class="stack">
              <p>{{ t('membership.packageHint') }}</p>
              <p>{{ t('membership.expiryHint') }}</p>
              <p>{{ t('membership.fileLimits') }}</p>
            </div>
          </details>
        </div>
      </a-card>
      <a-card
        v-if="permissions.can('membership:redeem')"
        class="membership-redemption"
        :title="t('membership.redeem')"
      >
        <a-form
          name="membership-redemption"
          :model="draft"
          layout="vertical"
          @finish="center.redeem"
        >
          <div class="membership-redemption-fields">
            <a-form-item
              name="code"
              :label="t('membership.code')"
              :rules="[
                {
                  required: true,
                  whitespace: true,
                  message: t('membership.codeRequired'),
                },
              ]"
            >
              <a-input
                v-model:value="draft.code"
                :maxlength="128"
                :placeholder="t('membership.codePlaceholder')"
                autocomplete="off"
                :disabled="task.busy.value"
              />
            </a-form-item>
            <a-button
              type="primary"
              html-type="submit"
              :loading="task.busy.value"
              :disabled="task.busy.value"
              >{{ t('membership.redeem') }}</a-button
            >
          </div>
          <a-alert
            v-if="task.error.value"
            :message="task.error.value"
            type="error"
            show-icon
            class="membership-form-error"
          />
        </a-form>
        <a-alert
          v-if="refreshWarning"
          :message="refreshWarning"
          type="warning"
          show-icon
        />
      </a-card>
      <a-card class="membership-history" :title="t('membership.history')">
        <query-table
          :panel="false"
          :rows="history.data.value.data"
          :columns="columns"
          :pagination="history.pagination"
          :loading="history.loading.value"
          :error="history.error.value"
          @refresh="history.load"
          @retry="history.load"
          @page="history.page"
        >
          <template #cell="{ record, column }">
            <template v-if="column.dataIndex === 'packageId'">{{
              t(`membership.${record.packageId}`)
            }}</template>
            <template v-else-if="column.dataIndex === 'priceCents'">{{
              membershipPrice(record.priceCents)
            }}</template>
            <template v-else-if="column.dataIndex === 'days'">{{ record.days }}</template>
            <template v-else>{{
              membershipDate(
                record[
                  column.dataIndex as 'redeemedAt' | 'beforeExpiresAt' | 'afterExpiresAt'
                ],
              )
            }}</template>
          </template>
        </query-table>
      </a-card>
    </div>
  </page-container>
</template>
<style scoped>
.membership-page,
.membership-page :deep(.ant-card-body) {
  min-width: 0;
}
.membership-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(280px, 0.9fr);
  gap: var(--space-6);
  align-items: start;
}
.membership-layout > * {
  min-width: 0;
}
.membership-layout > :first-child,
.membership-plans,
.membership-history {
  grid-column: 1 / -1;
}
.membership-status {
  padding: var(--space-6);
}
.membership-summary,
.membership-status-heading,
.membership-status-title {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3);
}
.membership-status-heading {
  justify-content: space-between;
  margin-bottom: var(--space-3);
}
.membership-status-title h2 {
  margin: 0;
  font-size: 1.125rem;
  font-weight: 600;
}
.membership-status-title .ant-tag {
  margin: 0;
}
.membership-summary {
  color: var(--color-muted);
  line-height: 1.7;
}
.membership-countdown {
  color: var(--color-text);
  font-weight: 500;
}
.membership-countdown,
.membership-usage {
  font-variant-numeric: tabular-nums;
}
.membership-usage {
  font-size: var(--text-small);
}
p {
  margin: 0;
  line-height: 1.7;
  overflow-wrap: anywhere;
}
.membership-plans :deep(.ant-card-body) > .stack {
  gap: var(--space-4);
}
.membership-plans p {
  color: var(--color-muted);
}
.membership-summary + .ant-alert {
  margin-top: var(--space-3);
}
.membership-offline-payment {
  display: grid;
  grid-template-columns: minmax(0, 164px) minmax(0, 1fr);
  align-items: center;
  gap: var(--space-6);
}
.membership-payment-code {
  min-width: 0;
  margin: 0;
  padding: var(--space-2);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: #fff;
}
.membership-offline-payment > .stack {
  gap: var(--space-3);
}
.membership-payment-required {
  font-weight: 500;
}
.membership-rules {
  border-top: 1px solid var(--color-border);
  padding-top: var(--space-4);
}
.membership-rules summary {
  width: fit-content;
  min-height: 36px;
  display: list-item;
  color: var(--color-text);
  font-weight: 500;
  cursor: pointer;
  padding-block: 6px;
  line-height: 1.5;
}
.membership-rules summary:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: var(--space-1);
}
.membership-rules .stack {
  margin-top: var(--space-2);
  color: var(--color-muted);
}
.membership-redemption-fields {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-4);
}
.membership-redemption-fields :deep(.ant-form-item) {
  margin-bottom: 0;
}
.membership-redemption-fields :deep(.ant-input) {
  min-height: 44px;
  font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
  font-size: 1rem;
  letter-spacing: 0.025em;
}
.membership-redemption-fields > .ant-btn {
  justify-self: start;
  min-width: 120px;
}
.membership-form-error {
  margin-top: var(--space-3);
}
@media (width <= 1100px) {
  .membership-layout {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (width <= 640px) {
  .membership-layout {
    gap: var(--space-4);
  }
  .membership-status {
    padding: var(--space-4);
  }
  .membership-offline-payment {
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-4);
  }
  .membership-payment-code {
    width: 180px;
    max-width: 100%;
    justify-self: center;
  }
  .membership-redemption-fields > .ant-btn {
    width: 100%;
  }
  .membership-rules summary {
    min-height: 44px;
  }
}
</style>
