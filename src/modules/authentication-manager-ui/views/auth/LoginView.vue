<script setup lang="ts">
import { computed, defineAsyncComponent, nextTick, ref } from "vue";
import {
  Form as AForm,
  FormItem as AFormItem,
  Input as AInput,
  InputPassword as AInputPassword,
  Button as AButton,
  Alert as AAlert,
  Checkbox as ACheckbox,
} from "ant-design-vue";
import { GlobalOutlined } from "@ant-design/icons-vue";
import { useI18n } from "vue-i18n";
import { useLogin } from "@/modules/authentication-manager-ui/views/auth/hooks/useLogin";
import { useBranding } from "@/app/stores/branding";
import { useSettings } from "@/app/stores/settings";
import filingIcon from "@/modules/authentication-manager-ui/assets/filing/filing.png";

const branding = useBranding();
const { t, locale } = useI18n();
const settings = useSettings();
const view = ref<"login" | "register" | "reset">("login");
const hasSwitchedView = ref(false);
const usernameInput = ref<{ focus: () => void }>();
const RegistrationModal = defineAsyncComponent(
  () => import("./components/RegistrationModal.vue"),
);
const PasswordResetModal = defineAsyncComponent(
  () => import("./components/PasswordResetModal.vue"),
);
const {
  form,
  loading,
  busy,
  captchaLoading,
  canRetryPrepare,
  error,
  captcha,
  captchaEnabled,
  submit,
  prepare,
  clearError,
  refreshCaptcha,
} = useLogin();
const copyrightText = computed(() => branding.front.copyright?.trim() || "");
const recordNumber = computed(() => branding.front.recordNumber?.trim() || "");
const policeRecordNumber = computed(
  () => branding.front.policeRecordNumber?.trim() || "",
);
const hasFilings = computed(() =>
  Boolean(
    branding.front.showRecordNumber &&
      (recordNumber.value || policeRecordNumber.value),
  ),
);
const hasLegalInfo = computed(() =>
  Boolean(copyrightText.value || hasFilings.value),
);
const policeRecordUrl = computed(
  () =>
    `https://beian.mps.gov.cn/#/query/webSearch?code=${policeRecordNumber.value.replace(/[^0-9]/g, "")}`,
);
function switchView(next: "register" | "reset") {
  clearError();
  hasSwitchedView.value = true;
  view.value = next;
}
async function closed(open: boolean) {
  if (open) return;
  hasSwitchedView.value = true;
  view.value = "login";
  await nextTick();
  usernameInput.value?.focus();
}
</script>
<template>
  <main class="login-shell">
    <div class="login-visual" aria-hidden="true">
      <img :src="branding.images.background" alt="" />
    </div>
    <header class="login-topbar">
      <div class="login-brand">
        <img :src="branding.images.logo" :alt="branding.title" />
        <h1>{{ branding.title }}</h1>
      </div>
      <a-button
        type="text"
        class="login-language"
        :aria-label="t('common.language')"
        @click="settings.setLanguage(locale === 'zh' ? 'en' : 'zh')"
      >
        <global-outlined /><span>{{
          locale === "zh" ? "简体中文" : "English"
        }}</span>
      </a-button>
    </header>
    <div class="login-stage">
      <section
        class="login-panel"
        :class="{ 'login-panel-expanded': view !== 'login' }"
        :aria-labelledby="view === 'login' ? 'login-title' : undefined"
      >
        <div
          v-if="view === 'login'"
          class="login-content"
          :class="{ 'auth-view-enter': hasSwitchedView }"
        >
          <header class="login-heading">
            <h2 id="login-title">{{ t("auth.signInTitle") }}</h2>
            <p>{{ t("auth.signInDescription") }}</p>
          </header>
          <a-alert
            v-if="error"
            type="error"
            :message="error"
            show-icon
            class="login-error"
          />
          <a-form layout="vertical" :model="form" @finish="submit">
            <a-form-item
              name="username"
              :label="t('common.username')"
              :rules="[{ required: true, message: t('common.required') }]"
            >
              <a-input
                ref="usernameInput"
                v-model:value="form.username"
                autocomplete="username"
                :disabled="busy || loading"
                autofocus
              />
            </a-form-item>
            <a-form-item
              name="password"
              :label="t('common.password')"
              :rules="[{ required: true, message: t('common.required') }]"
            >
              <a-input-password
                v-model:value="form.password"
                autocomplete="current-password"
                :disabled="busy || loading"
              />
            </a-form-item>
            <a-form-item
              v-if="captchaEnabled"
              name="verifyCode"
              :label="t('auth.captcha')"
              :rules="[{ required: true, message: t('common.required') }]"
            >
              <div class="captcha-control">
                <a-input
                  v-model:value="form.verifyCode"
                  class="auth-code-input"
                  autocomplete="off"
                  :disabled="busy || loading"
                />
                <a-button
                  class="captcha-refresh"
                  type="text"
                  :title="t('auth.refreshCaptcha')"
                  :aria-label="t('common.refresh')"
                  :loading="captchaLoading"
                  :disabled="busy || loading || captchaLoading"
                  @click="refreshCaptcha"
                  ><img
                    v-if="captcha.base64 && !captchaLoading"
                    :src="captcha.base64"
                    :alt="t('auth.captcha')"
                    width="160"
                    height="40"
                  /><span
                    v-else-if="!captchaLoading"
                    class="captcha-fallback"
                    >{{ t("common.refresh") }}</span
                  ></a-button
                >
              </div>
            </a-form-item>
            <div class="login-remember">
              <a-checkbox
                v-model:checked="form.rememberMe"
                :disabled="busy || loading"
                >{{ t("auth.rememberMe") }}</a-checkbox
              >
              <a-button
                type="link"
                :disabled="busy || loading"
                @click="switchView('reset')"
                >{{ t("auth.forgotPassword") }}</a-button
              >
            </div>
            <a-button
              type="primary"
              html-type="submit"
              block
              class="login-submit"
              :loading="busy || loading"
              :disabled="loading"
              >{{ t("common.login") }}</a-button
            >
            <div class="login-registration">
              <a-button
                type="link"
                :disabled="busy || loading"
                @click="switchView('register')"
                >{{ t("auth.registerLink") }}</a-button
              >
            </div>
            <a-button
              v-if="canRetryPrepare && error"
              block
              class="retry-button"
              @click="prepare"
              >{{ t("common.retry") }}</a-button
            >
          </a-form>
        </div>
        <registration-modal
          v-else-if="view === 'register'"
          :class="{ 'auth-view-enter': hasSwitchedView }"
          open
          embedded
          @update:open="closed"
        />
        <password-reset-modal
          v-else
          :class="{ 'auth-view-enter': hasSwitchedView }"
          open
          embedded
          @update:open="closed"
        />
      </section>
    </div>
    <footer class="login-footer">
      <div v-if="hasLegalInfo" class="login-legal">
        <p v-if="copyrightText" class="login-copyright">
          {{ copyrightText }}
        </p>
        <div v-if="hasFilings" class="login-filings">
          <a
            v-if="recordNumber"
            class="filing-link"
            href="https://beian.miit.gov.cn/"
            target="_blank"
            rel="noopener noreferrer"
            >{{ recordNumber }}</a
          >
          <a
            v-if="policeRecordNumber"
            class="filing-link police-filing-link"
            :href="policeRecordUrl"
            target="_blank"
            rel="noopener noreferrer"
            ><img
              class="police-filing-icon"
              :src="filingIcon"
              alt=""
              aria-hidden="true"
            />{{ policeRecordNumber }}</a
          >
        </div>
      </div>
      <p v-else class="login-tagline">{{ t("auth.recordTagline") }}</p>
    </footer>
  </main>
</template>
<style scoped>
.login-shell {
  --auth-ease: cubic-bezier(0.16, 1, 0.3, 1);
  position: relative;
  isolation: isolate;
  display: grid;
  grid-template-rows: 88px 1fr auto;
  min-height: 100dvh;
  color: var(--color-text);
  background: var(--color-background);
  caret-color: var(--color-primary);
}
.login-visual {
  position: fixed;
  z-index: -1;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}
.login-visual img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  opacity: 0.32;
}
.login-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  min-width: 0;
  padding: 0 clamp(24px, 4vw, 64px);
}
.login-brand {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-width: 0;
}
.login-brand img {
  flex: none;
  width: 36px;
  height: 36px;
  object-fit: contain;
}
.login-brand h1 {
  margin: 0;
  color: var(--color-text);
  font-size: 1.125rem;
  font-weight: 600;
  line-height: 1.4;
  letter-spacing: -0.02em;
  overflow-wrap: anywhere;
}
.login-language {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  min-height: 40px;
  padding-inline: var(--space-4);
  color: var(--color-muted);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 999px;
}
.login-language:hover {
  color: var(--color-primary);
  border-color: var(--color-primary);
}
.login-stage {
  display: grid;
  place-items: center;
  min-width: 0;
  padding: var(--space-6) var(--space-4) var(--space-8);
}
.login-panel {
  width: min(468px, 100%);
  min-width: 0;
  padding: 40px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-large);
  box-shadow: var(--shadow-overlay);
}
.login-panel-expanded {
  width: min(540px, 100%);
  padding: var(--space-8);
}
.auth-view-enter {
  animation: auth-view-fade 0.18s var(--auth-ease);
}
@keyframes auth-view-fade {
  from {
    opacity: 0;
    transform: translateY(4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
.login-heading,
.login-panel :deep(.form-embedded-heading) {
  margin-bottom: var(--space-8);
}
.login-heading h2,
.login-panel :deep(.form-embedded-heading h2) {
  margin: 0;
  color: var(--color-text);
  font-size: 1.875rem;
  font-weight: 600;
  line-height: 1.25;
  letter-spacing: -0.035em;
}
.login-heading p {
  margin: var(--space-2) 0 0;
  color: var(--color-muted);
  font-size: var(--text-body);
  line-height: 1.6;
}
.login-panel-expanded :deep(.form-embedded-heading h2) {
  font-size: 1.625rem;
}
.login-panel :deep(.ant-form-item) {
  margin-bottom: 20px;
}
.login-panel-expanded :deep(.ant-form-item) {
  margin-bottom: var(--space-4);
}
.login-panel :deep(.ant-form-item-label > label) {
  color: var(--color-text);
  font-size: 0.875rem;
  font-weight: 500;
}
.login-panel :deep(.ant-input),
.login-panel :deep(.ant-input-affix-wrapper),
.login-panel :deep(.ant-btn:not(.ant-btn-link)) {
  min-height: 46px;
  border-radius: var(--radius);
  font-size: var(--text-body);
}
.login-panel :deep(.ant-btn:not(.ant-btn-link)) {
  height: auto;
  padding-block: var(--space-2);
  white-space: normal;
  line-height: 1.4;
}
.login-panel :deep(.ant-input-affix-wrapper) {
  padding-block: 0;
}
.login-panel :deep(.ant-input-affix-wrapper > .ant-input) {
  min-height: 44px;
  background: transparent;
  border-radius: 0;
  box-shadow: none;
}
.login-panel :deep(.ant-input:-webkit-autofill) {
  -webkit-text-fill-color: var(--color-text);
  box-shadow: 0 0 0 1000px var(--color-surface) inset;
}
.login-panel :deep(.auth-code-input),
.login-panel :deep(.email-code-control .ant-input) {
  font-variant-numeric: tabular-nums;
}
.login-submit {
  font-weight: 600;
}
.login-error {
  margin-bottom: var(--space-4);
}
.login-remember {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  margin: var(--space-3) 0 var(--space-6);
}
.login-remember > .ant-btn {
  height: auto;
  padding-inline: 0;
  white-space: normal;
}
.login-registration {
  display: flex;
  justify-content: center;
  margin-top: var(--space-4);
}
.login-registration > .ant-btn {
  min-height: 40px;
  padding-inline: var(--space-4);
}
.retry-button {
  margin-top: var(--space-3);
}
.captcha-control,
.login-panel :deep(.email-captcha-control) {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-width: 0;
}
.captcha-control > .ant-input {
  flex: 1;
  min-width: 0;
}
.captcha-refresh,
.login-panel :deep(.email-captcha-refresh) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 132px;
  width: 132px;
  max-width: 50%;
  min-height: 46px;
  padding: 0;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: var(--color-surface-secondary);
  cursor: pointer;
}
.captcha-refresh img,
.login-panel :deep(.email-captcha-refresh img) {
  display: block;
  width: 100%;
  height: 40px;
  object-fit: contain;
  background: #fff;
}
.captcha-fallback {
  color: var(--color-muted);
  font-size: var(--text-small);
}
.login-panel :deep(.auth-pair) {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 var(--space-4);
}
.login-panel :deep(.email-code-control) {
  gap: var(--space-3);
  flex-wrap: wrap;
}
.login-panel :deep(.email-code-control > .ant-input) {
  flex: 1 1 7rem;
}
.login-panel :deep(.email-code-control > .ant-btn) {
  flex: 1 1 8.25rem;
  max-width: 100%;
  height: auto;
  padding: var(--space-2);
  white-space: normal;
  line-height: 1.4;
}
.login-panel :deep(.email-code-status),
.login-panel :deep(.auth-password-rule) {
  margin: 0 0 var(--space-4);
  color: var(--color-muted);
  font-size: var(--text-small);
  line-height: 1.5;
}
.login-panel :deep(.auth-embedded-actions) {
  display: grid;
  gap: var(--space-3);
}
.login-panel :deep(.auth-embedded-actions > .ant-btn-link) {
  min-height: 44px;
}
.login-panel :deep(.form-embedded > .ant-alert) {
  margin-bottom: var(--space-4);
}
.login-footer {
  padding: var(--space-6);
  color: var(--color-muted);
  font-size: var(--text-small);
  line-height: 1.6;
  text-align: center;
  overflow-wrap: anywhere;
}
.login-footer p {
  margin: 0;
}
.login-legal,
.login-filings {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: var(--space-2) var(--space-4);
  max-width: 100%;
}
.filing-link {
  display: inline-flex;
  align-items: center;
  max-width: 100%;
  gap: var(--space-1);
  color: inherit;
  border-radius: 4px;
  text-decoration: none;
  text-underline-offset: 3px;
}
.filing-link:hover {
  color: var(--color-primary);
  text-decoration: underline;
}
.police-filing-icon {
  flex: none;
  width: 18px;
  height: 18px;
  object-fit: contain;
}
@media (prefers-color-scheme: dark) {
  .login-visual img {
    opacity: 0.1;
  }
}
@media (prefers-reduced-motion: reduce) {
  .auth-view-enter {
    animation: none;
  }
}
@media (width <= 48rem) {
  .login-shell {
    grid-template-rows: 76px 1fr auto;
  }
  .login-topbar {
    padding-inline: var(--space-4);
  }
  .login-brand {
    gap: var(--space-2);
  }
  .login-brand img {
    width: 30px;
    height: 30px;
  }
  .login-brand h1 {
    font-size: 1rem;
  }
  .login-language {
    min-height: 44px;
    padding-inline: var(--space-3);
  }
  .login-stage {
    padding: var(--space-3) var(--space-4) var(--space-6);
  }
  .login-panel,
  .login-panel-expanded {
    padding: var(--space-6);
  }
  .login-heading h2,
  .login-panel :deep(.form-embedded-heading h2) {
    font-size: 1.625rem;
  }
  .login-remember :deep(.ant-checkbox-wrapper),
  .login-remember > .ant-btn,
  .login-registration > .ant-btn {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
  }
  .login-panel :deep(.auth-pair) {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (width <= 22rem) {
  .login-panel,
  .login-panel-expanded {
    padding: 20px;
  }
  .login-language > span {
    display: none;
  }
  .captcha-refresh,
  .login-panel :deep(.email-captcha-refresh) {
    flex-basis: 112px;
    width: 112px;
  }
}
</style>
