<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  Alert as AAlert,
  Button as AButton,
  FormItem as AFormItem,
  Input as AInput,
  Select as ASelect,
  Space as ASpace,
  Tabs as ATabs,
  TabPane as ATabPane,
  Tag as ATag,
} from 'ant-design-vue'
import type { TableColumnsType } from 'ant-design-vue'
import { ReloadOutlined, StopOutlined } from '@ant-design/icons-vue'
import PageContainer from '@/shared/components/PageContainer.vue'
import QueryTable from '@/shared/components/QueryTable.vue'
import FormModal from '@/shared/components/FormModal.vue'
import ActionButton from '@/shared/components/ActionButton.vue'
import { usePermissions } from '@/shared/auth/provider'
import type { QueryField } from '@/shared/api/types'
import IssuedCodeModal from '../components/IssuedCodeModal.vue'
import MembershipStatistics from '../components/MembershipStatistics.vue'
import { useMembershipManagement } from '../hooks/useMembershipManagement'
import { membershipDate, membershipPrice } from '../utils/format'
import type { AuthorizationCode, MembershipAccount } from '../types'

defineOptions({ name: 'MembershipManagement' })
const { t } = useI18n()
const permissions = usePermissions()
const manager = useMembershipManagement()
const {
  packages,
  accounts,
  codes,
  statistics,
  task,
  issueOpen,
  issued,
  notice,
  draft,
  recipients,
  delivery,
} = manager
const accountColumns = computed<
  TableColumnsType<MembershipAccount & { id: string }>
>(() => [
  { title: t('membership.username'), dataIndex: 'username' },
  { title: t('membership.name'), dataIndex: 'name' },
  { title: t('membership.status'), dataIndex: 'state' },
  { title: t('membership.expiresAt'), dataIndex: 'expiresAt', width: 190 },
])
const codeColumns = computed<TableColumnsType<AuthorizationCode>>(() => [
  { title: t('membership.username'), dataIndex: 'username', width: 140 },
  {
    title: t('membership.recipientEmail'),
    dataIndex: 'recipientEmail',
    width: 220,
    ellipsis: true,
  },
  {
    title: t('membership.deliveryStatus'),
    dataIndex: 'deliveryStatus',
    width: 130,
  },
  { title: t('membership.package'), dataIndex: 'packageId', width: 100 },
  { title: t('membership.price'), dataIndex: 'priceCents', width: 100 },
  { title: t('common.status'), dataIndex: 'status', width: 100 },
  {
    title: t('membership.paymentReference'),
    dataIndex: 'paymentReference',
    width: 190,
    ellipsis: true,
  },
  { title: t('membership.issueTime'), dataIndex: 'issuedAt', width: 190 },
  { title: t('membership.issuerName'), dataIndex: 'issuerName', width: 130 },
  { title: t('membership.redeemedAt'), dataIndex: 'redeemedAt', width: 190 },
  { title: t('common.actions'), dataIndex: 'actions', width: 160 },
])
const accountFields = computed<QueryField[]>(() => [
  { key: 'id', label: 'membership.userId' },
  { key: 'expiresAt', label: 'membership.expiresAt', type: 'date' },
])
const codeFields = computed<QueryField[]>(() => [
  { key: 'username', label: 'membership.username' },
  {
    key: 'status',
    label: 'common.status',
    type: 'select',
    options: ['UNUSED', 'REDEEMED', 'REVOKED'].map((value) => ({
      value,
      label: t(`membership.${value}`),
    })),
  },
  { key: 'issuedAt', label: 'membership.issueTime', type: 'date' },
])
const packageOptions = computed(() =>
  packages.data.value.map((item) => ({
    value: item.id,
    label: `${t(`membership.${item.id}`)} · ${membershipPrice(item.priceCents)} · ${t('membership.duration', { days: item.days })}`,
  })),
)
const recipientOptions = computed(() =>
  recipients.rows.value.map((item) => ({
    value: item.username,
    label: `${item.username} · ${item.name || '--'}${item.email ? '' : ` · ${t('membership.noVerifiedEmail')}`}`,
  })),
)
</script>
<template>
  <page-container :title="t('membership.management')" class="membership-management">
    <template #actions
      ><a-button
        v-if="permissions.can('membership-admin:issue')"
        type="primary"
        @click="manager.openIssue"
        >{{ t('membership.issue') }}</a-button
      ></template
    >
    <div class="stack">
      <membership-statistics
        v-if="permissions.can('membership-admin:query')"
        :statistics="statistics.data.value"
        :loading="statistics.loading.value"
        :error="statistics.error.value"
        @refresh="statistics.load"
      />
      <a-alert v-if="notice" type="info" :message="notice" show-icon />
      <a-alert
        v-if="packages.error.value"
        type="error"
        :message="packages.error.value"
        show-icon
        ><template #action
          ><a-button @click="packages.load">{{ t('common.retry') }}</a-button></template
        ></a-alert
      >
      <a-alert
        v-if="task.error.value && !issueOpen"
        type="error"
        :message="task.error.value"
        show-icon
      />
      <a-tabs
        v-if="permissions.can('membership-admin:query')"
        class="panel membership-records"
      >
        <a-tab-pane key="codes" :tab="t('membership.codes')">
          <query-table
            :panel="false"
            :fields="codeFields"
            target="membership-codes"
            :rows="codes.data.value.data"
            :columns="codeColumns"
            :pagination="codes.pagination"
            :loading="codes.loading.value"
            :error="codes.error.value"
            @search="codes.search"
            @page="codes.page"
            @refresh="codes.load"
            @retry="codes.load"
          >
            <template #cell="{ record, column }">
              <template v-if="column.dataIndex === 'packageId'">{{
                t(`membership.${record.packageId}`)
              }}</template>
              <template v-else-if="column.dataIndex === 'priceCents'">{{
                membershipPrice(record.priceCents)
              }}</template>
              <a-tag
                v-else-if="column.dataIndex === 'deliveryStatus'"
                :color="
                  record.deliveryStatus === 'SENT'
                    ? 'green'
                    : record.deliveryStatus === 'FAILED'
                      ? 'red'
                      : 'default'
                "
                >{{
                  t(`membership.delivery${record.deliveryStatus || 'NOT_SENT'}`)
                }}</a-tag
              >
              <a-tag
                v-else-if="column.dataIndex === 'status'"
                :color="record.status === 'REDEEMED' ? 'green' : 'default'"
                >{{ t(`membership.${record.status}`) }}</a-tag
              >
              <template
                v-else-if="
                  column.dataIndex === 'issuedAt' || column.dataIndex === 'redeemedAt'
                "
                >{{ membershipDate(record[column.dataIndex]) }}</template
              >
              <a-space
                v-else-if="column.dataIndex === 'actions' && record.status === 'UNUSED'"
                wrap
              >
                <action-button
                  v-if="permissions.can('membership-admin:issue')"
                  :icon="ReloadOutlined"
                  :label="t('membership.reissue')"
                  :confirm="t('membership.reissueConfirm')"
                  :disabled="task.busy.value"
                  @action="manager.reissue(record)"
                />
                <action-button
                  v-if="permissions.can('membership-admin:revoke')"
                  :icon="StopOutlined"
                  :label="t('membership.revoke')"
                  :confirm="t('membership.revokeConfirm')"
                  :disabled="task.busy.value"
                  danger
                  @action="manager.revoke(record)"
                />
              </a-space>
              <template v-else-if="column.dataIndex !== 'actions'">{{
                record[
                  column.dataIndex as
                    | 'username'
                    | 'recipientEmail'
                    | 'paymentReference'
                    | 'issuerName'
                ] || '--'
              }}</template>
            </template>
          </query-table>
        </a-tab-pane>
        <a-tab-pane key="accounts" :tab="t('membership.accounts')">
          <div class="stack">
            <details class="membership-account-rules">
              <summary>{{ t('membership.accountRules') }}</summary>
              <p>{{ t('membership.accountsHint') }}</p>
            </details>
            <query-table
              :panel="false"
              :fields="accountFields"
              target="membership-accounts"
              :rows="accounts.data.value.data"
              :columns="accountColumns"
              :pagination="accounts.pagination"
              :loading="accounts.loading.value"
              :error="accounts.error.value"
              @search="accounts.search"
              @page="accounts.page"
              @refresh="accounts.load"
              @retry="accounts.load"
            >
              <template #cell="{ record, column }">
                <a-tag
                  v-if="column.dataIndex === 'state'"
                  :color="record.state === 'VIP' ? 'gold' : 'default'"
                  >{{ t(`membership.${record.state}`) }}</a-tag
                >
                <template v-else-if="column.dataIndex === 'expiresAt'">{{
                  membershipDate(record.expiresAt)
                }}</template>
                <template v-else>{{
                  record[column.dataIndex as 'username' | 'name'] || '--'
                }}</template>
              </template>
            </query-table>
          </div>
        </a-tab-pane>
      </a-tabs>
    </div>
    <form-modal
      wrap-class-name="membership-issue-dialog"
      :open="issueOpen"
      :title="t('membership.issue')"
      :model="draft"
      :busy="task.busy.value"
      :error="task.error.value"
      :width="560"
      @cancel="manager.closeIssue"
      @submit="manager.issue"
    >
      <p class="issue-hint">{{ t('membership.issueHint') }}</p>
      <div class="issue-recipient">
        <a-form-item
          name="username"
          :label="t('membership.username')"
          :rules="[
            {
              required: true,
              message: t('membership.recipientRequired'),
            },
          ]"
          ><a-select
            :value="draft.username || undefined"
            show-search
            allow-clear
            :filter-option="false"
            :options="recipientOptions"
            :loading="recipients.loading.value"
            :placeholder="t('membership.recipientSearch')"
            :not-found-content="
              recipients.loading.value
                ? t('common.loading')
                : t('membership.recipientEmpty')
            "
            :disabled="task.busy.value"
            @search="manager.searchRecipients"
            @change="manager.selectRecipient"
        /></a-form-item>
        <a-alert
          v-if="recipients.error.value"
          type="error"
          :message="recipients.error.value"
          show-icon
          class="issue-hint"
        />
        <a-form-item
          name="email"
          :label="t('membership.recipientEmail')"
          :extra="t('membership.boundEmailHint')"
          :rules="[
            {
              required: true,
              type: 'email',
              message: t('membership.verifiedEmailRequired'),
            },
          ]"
        >
          <a-input
            :value="draft.email"
            readonly
            :placeholder="t('membership.noVerifiedEmail')"
          />
        </a-form-item>
      </div>
      <div class="issue-payment">
        <a-form-item
          name="packageId"
          :label="t('membership.package')"
          :rules="[{ required: true, message: t('membership.packageRequired') }]"
          ><a-select
            v-model:value="draft.packageId"
            :options="packageOptions"
            :loading="packages.loading.value"
            :disabled="task.busy.value"
        /></a-form-item>
        <a-form-item
          name="paymentReference"
          :label="t('membership.paymentReference')"
          :extra="t('membership.paymentHint')"
          :rules="[
            {
              required: true,
              whitespace: true,
              message: t('membership.paymentRequired'),
            },
          ]"
          ><a-input
            v-model:value="draft.paymentReference"
            :maxlength="128"
            autocomplete="off"
            :disabled="task.busy.value"
        /></a-form-item>
      </div>
      <template #footer
        ><a-space class="issue-footer"
          ><a-button :disabled="task.busy.value" @click="manager.closeIssue">{{
            t('common.cancel')
          }}</a-button
          ><a-button
            type="primary"
            html-type="submit"
            :loading="task.busy.value"
            :disabled="task.busy.value || !recipients.selected.value?.email"
            >{{ t('membership.issue') }}</a-button
          ></a-space
        ></template
      >
    </form-modal>
    <issued-code-modal
      :result="issued"
      :delivery-error="delivery.error.value"
      :delivery-loading="delivery.loading.value"
      @refresh="delivery.refresh"
      @close="manager.closeIssued"
    />
  </page-container>
</template>
<style scoped>
.membership-management,
.membership-management :deep(.ant-tabs-content),
.membership-management :deep(.ant-tabs-tabpane) {
  min-width: 0;
}
.membership-management > .stack {
  gap: var(--space-6);
}
.membership-records {
  padding-top: var(--space-2);
}
.membership-records :deep(.ant-tabs-nav) {
  margin-bottom: var(--space-6);
}
.issue-hint {
  margin: 0 0 var(--space-6);
  color: var(--color-muted);
  line-height: 1.7;
}
.issue-recipient,
.issue-payment {
  min-width: 0;
}
.issue-payment {
  padding-top: var(--space-6);
  border-top: 1px solid var(--color-border);
}
.issue-recipient :deep(.ant-input[readonly]) {
  color: var(--color-muted);
  background: var(--color-surface-secondary);
}
.membership-account-rules summary {
  width: fit-content;
  min-height: 36px;
  display: list-item;
  color: var(--color-text);
  font-weight: 500;
  cursor: pointer;
  padding-block: 6px;
  line-height: 1.5;
}
.membership-account-rules summary:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: var(--space-1);
}
.membership-account-rules p {
  margin: var(--space-2) 0 0;
  color: var(--color-muted);
  line-height: 1.7;
}
.issue-footer {
  display: flex;
  justify-content: flex-end;
  padding-top: var(--space-4);
  margin-top: var(--space-2);
  border-top: 1px solid var(--color-border);
}
@media (width <= 640px) {
  .membership-management > .stack {
    gap: var(--space-4);
  }
  .membership-account-rules summary {
    min-height: 44px;
  }
  .issue-footer {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .issue-footer :deep(.ant-btn) {
    width: 100%;
  }
}
</style>
