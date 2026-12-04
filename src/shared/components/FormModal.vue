<script setup lang="ts" generic="T extends object">
import { computed, onMounted, ref, useAttrs, useId, watch, type PropType } from 'vue'
import {
  Modal as AModal,
  Form as AForm,
  Alert as AAlert,
  Button as AButton,
  Space as ASpace,
} from 'ant-design-vue'
import { useI18n } from 'vue-i18n'

defineOptions({ inheritAttrs: false })
const props = defineProps({
  open: { type: Boolean, required: true },
  title: { type: String, required: true },
  model: { type: Object as PropType<T>, required: true },
  busy: { type: Boolean, default: false },
  error: { type: String, default: '' },
  width: { type: [Number, String], default: 800 },
  formName: { type: String, default: '' },
  embedded: { type: Boolean, default: false },
})
const emit = defineEmits<{ submit: []; cancel: []; 'update:open': [open: boolean] }>()
defineSlots<{ default?: () => unknown; footer?: () => unknown }>()
const { t } = useI18n()
const attrs = useAttrs()
const heading = ref<HTMLElement>()
let invoker: HTMLElement | undefined
// AntD records focus after its entrance transition; fast keyboard input can enter the
// dialog first. Capture at the actual open boundary so closing returns to its action.
watch(
  () => props.open,
  (open) => {
    if (!open || props.embedded) return
    const active = document.activeElement
    invoker = active instanceof HTMLElement && active !== document.body ? active : undefined
  },
  { immediate: true, flush: 'sync' },
)
function afterClose() {
  const target = invoker
  invoker = undefined
  const restore = attrs.focusTriggerAfterClose ?? attrs['focus-trigger-after-close']
  if (!props.open && target?.isConnected && restore !== false) target.focus({ preventScroll: true })
  const callback = attrs.afterClose ?? attrs['after-close']
  if (typeof callback === 'function') callback()
}
const instanceId = useId()
// Vue's runtime generic prop inference widens T; keep the caller's declared type without copying it.
const formModel = computed(() => props.model as T)
// A caller prefix describes the form; the instance suffix prevents overlapping dialog field IDs.
const name = computed(() => `${props.formName || 'form'}-${instanceId}`)
function containerProps() {
  return props.embedded
    ? {
        class: ['form-embedded', attrs.class],
        role: 'region',
        'aria-labelledby': `${name.value}-title`,
      }
    : {
        ...attrs,
        class: ['form-modal', attrs.class],
        open: props.open,
        title: props.title,
        width: props.width,
        maskClosable: false,
        destroyOnClose: true,
        focusTriggerAfterClose: false,
        afterClose,
        footer: null,
      }
}
onMounted(() => {
  if (props.embedded) heading.value?.focus()
})
function cancel() {
  emit('cancel')
  emit('update:open', false)
}
function keydown(event: KeyboardEvent) {
  if (!props.embedded || event.key !== 'Escape' || attrs.keyboard === false) return
  event.stopPropagation()
  cancel()
}
</script>
<template>
  <component
    :is="embedded ? 'section' : AModal"
    v-bind="containerProps()"
    @cancel="cancel"
    @keydown="keydown"
  >
    <header v-if="embedded" class="form-embedded-heading">
      <h2 :id="`${name}-title`" ref="heading" tabindex="-1">{{ title }}</h2>
    </header>
    <a-alert
      v-if="error"
      class="form-modal-error"
      role="alert"
      type="error"
      :message="error"
      show-icon
    />
    <a-form
      class="form-modal-form"
      :name="name"
      :model="formModel"
      layout="vertical"
      @finish="emit('submit')"
    >
      <slot />
      <slot name="footer">
        <a-space class="form-modal-footer">
          <a-button @click="cancel">{{ t('common.cancel') }}</a-button>
          <a-button type="primary" html-type="submit" :loading="busy" :disabled="busy">{{
            t('common.save')
          }}</a-button>
        </a-space>
      </slot>
    </a-form>
  </component>
</template>
<style scoped>
.form-modal-error {
  margin-bottom: var(--space-4);
}
.form-modal-footer {
  position: sticky;
  bottom: 0;
  z-index: 1;
  display: flex;
  justify-content: flex-end;
  margin-top: var(--space-6);
  padding-top: var(--space-4);
  border-top: 1px solid var(--color-border);
  background: var(--color-surface);
}
.form-embedded-heading h2 {
  margin: 0 0 var(--space-6);
  font-size: 1.5rem;
  line-height: 1.35;
  letter-spacing: -0.025em;
}
.form-modal :deep(.ant-modal-body) {
  max-height: calc(100dvh - 180px);
  overflow-y: auto;
}
@media (width <= 640px) {
  .form-modal :deep(.ant-modal-body) {
    max-height: calc(100dvh - 144px);
  }
  .form-modal-footer :deep(.ant-space-item) {
    flex: 1;
  }
  .form-modal-footer :deep(.ant-btn) {
    width: 100%;
  }
}
</style>
