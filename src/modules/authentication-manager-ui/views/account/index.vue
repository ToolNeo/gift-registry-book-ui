<script setup lang="ts">
defineOptions({ name: 'AccountView' })
import {
  Descriptions as ADescriptions,
  DescriptionsItem as ADescriptionsItem,
  Button as AButton,
  Space as ASpace,
  Alert as AAlert,
  Avatar as AAvatar,
} from 'ant-design-vue'
import { UserOutlined } from '@ant-design/icons-vue'
import { useI18n } from 'vue-i18n'
import { useAccount } from '@/modules/authentication-manager-ui/views/account/hooks/useAccount'
import { displayValue, stringValue } from '@/modules/authentication-manager-ui/utils/model'
import PageContainer from '@/shared/components/PageContainer.vue'
import LoadState from '@/shared/components/LoadState.vue'
import PasswordChangeModal from '@/modules/authentication-manager-ui/views/account/components/PasswordChangeModal.vue'
import ProfileEditor from '@/modules/authentication-manager-ui/views/account/components/ProfileEditor.vue'
import EmailBindingModal from '@/modules/authentication-manager-ui/views/account/components/EmailBindingModal.vue'
const { t } = useI18n(),
  state = useAccount()
function bindEmail() {
  state.changing.value = undefined
  state.binding.value = true
}
</script>
<template>
  <page-container :title="t('layout.profile')"
    ><div class="account-workspace panel">
      <a-alert
        v-if="state.task.error.value"
        type="error"
        :message="state.task.error.value"
      /><load-state
        :loading="state.resource.loading.value"
        :error="state.resource.error.value"
        @retry="state.resource.load"
        ><div class="account-content">
          <div class="account-summary">
            <a-avatar :size="88" :src="stringValue(state.profile.value.avatar)">
              <template #icon><user-outlined /></template>
            </a-avatar>
            <h2>
              {{ displayValue(state.profile.value.name || state.profile.value.username) }}
            </h2>
            <a-button
              type="primary"
              @click="state.editing.value = { ...state.profile.value }"
              >{{ t('common.edit') }}</a-button
            >
          </div>
          <div class="account-details">
            <a-descriptions layout="vertical" :column="{ xs: 1, sm: 2 }"
              ><a-descriptions-item
                v-for="key in [
                  'username',
                  'telephone',
                  'email',
                  'roleList',
                  'orgList',
                  'positions',
                ]"
                :key="key"
                :label="t(`system.${key}`)"
                ><template v-if="key === 'email'">{{
                  state.email.data.value?.bound
                    ? state.email.data.value.maskedEmail
                    : t('accountEmail.unbound')
                }}</template
                ><template v-else>{{
                  displayValue(state.profile.value[key])
                }}</template></a-descriptions-item
              ></a-descriptions
            ><a-space class="account-actions" wrap
              ><a-button
                v-if="state.email.data.value && !state.email.data.value.bound"
                @click="state.binding.value = true"
                >{{ t('accountEmail.bind') }}</a-button
              ><a-button
                :disabled="state.email.loading.value || !!state.email.error.value"
                @click="state.changing.value = {}"
                >{{ t('system.changePassword') }}</a-button
              ></a-space
            >
          </div>
        </div></load-state
      >
      <a-alert
        v-if="state.email.error.value"
        type="error"
        :message="state.email.error.value"
        show-icon
        ><template #action
          ><a-button @click="state.email.load">{{
            t('common.retry')
          }}</a-button></template
        ></a-alert
      >
    </div>
    <profile-editor
      v-model="state.editing.value"
      :busy="state.task.busy.value"
      :error="state.task.error.value"
      @save="state.save" />
    <password-change-modal
      :open="!!state.changing.value"
      @update:open="
        (open) => {
          if (!open) state.changing.value = undefined
        }
      "
      @completed="state.passwordChanged"
      @bind-email="bindEmail" /><email-binding-modal
      :open="state.binding.value"
      @update:open="state.binding.value = $event"
      @completed="state.emailBound"
  /></page-container>
</template>
<style scoped>
.account-content {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-6);
}
.account-summary {
  display: flex;
  align-items: center;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--space-6);
  margin-bottom: var(--space-6);
  border-bottom: 1px solid var(--color-border);
  text-align: center;
}
.account-summary :deep(.ant-avatar) {
  color: var(--color-primary);
  background: var(--color-primary-soft);
}
.account-summary h2 {
  margin: var(--space-1) 0 0;
  font-size: 1.5rem;
  font-weight: 600;
  overflow-wrap: anywhere;
}
.account-details {
  min-width: 0;
}
.account-details :deep(.ant-descriptions-item-label) {
  font-size: var(--text-small);
}
.account-details :deep(.ant-descriptions-item-content) {
  overflow-wrap: anywhere;
}
.account-actions {
  display: flex;
  margin-top: var(--space-4);
  padding-top: var(--space-6);
  border-top: 1px solid var(--color-border);
}
@media (width >= 1100px) {
  .account-content {
    grid-template-columns: 240px minmax(0, 1fr);
    gap: var(--space-8);
  }
  .account-summary {
    margin: 0;
    border-bottom: 0;
  }
  .account-details {
    padding: var(--space-6) 0 var(--space-6) var(--space-8);
    border-left: 1px solid var(--color-border);
  }
}
</style>
