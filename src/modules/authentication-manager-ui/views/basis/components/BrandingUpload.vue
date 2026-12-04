<script setup lang="ts">
import { computed } from 'vue'
import { Button as AButton } from 'ant-design-vue'
import { useI18n } from 'vue-i18n'
import { systemService } from '@/modules/authentication-manager-ui/api/file/upload'
import {
  uploadedBrandingUrl,
  validateBrandingFile,
} from '@/modules/authentication-manager-ui/utils/branding'
import { useTask } from '@/shared/composables/useTask'
import { resolveBrandingImage } from '@/modules/authentication-manager-ui/assets/branding'
const model = defineModel<string>()
const props = defineProps<{ kind: 'logo' | 'ico' | 'background' }>()
const { t } = useI18n(),
  task = useTask()
const hint = computed(() => `configuration.${props.kind === 'ico' ? 'icon' : props.kind}Hint`)
const preview = computed(() => resolveBrandingImage(props.kind, model.value))
async function upload(event: Event) {
  const input = event.target as HTMLInputElement,
    file = input.files?.[0]
  if (file)
    await task.run(async () => {
      await validateBrandingFile(file, props.kind)
      const result = await systemService.upload(file)
      model.value = uploadedBrandingUrl(result)
    })
  input.value = ''
}
</script>
<template>
  <div class="branding-upload" :class="kind">
    <label class="preview" :aria-label="t('configuration.changeImage')">
      <img :src="preview" :alt="t('configuration.preview')" />
      <input
        type="file"
        :aria-label="t(kind === 'background' ? 'system.background' : kind === 'ico' ? 'system.ico' : 'system.logo')"
        :disabled="task.busy.value"
        :accept="
          kind === 'ico'
            ? '.ico,image/x-icon,image/vnd.microsoft.icon'
            : '.jpg,.png,.jfif,.pjp,.pjpeg,.jpeg'
        "
        @change="upload"
      />
      <span class="mask"
        ><a-button :loading="task.busy.value" :disabled="task.busy.value" :tabindex="-1" aria-hidden="true">{{
          t('configuration.changeImage')
        }}</a-button></span
      >
    </label>
    <small>{{ t(hint) }}</small>
    <span v-if="task.error.value" role="alert">{{ task.error.value }}</span>
  </div>
</template>
<style scoped>
.branding-upload {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}
.preview {
  display: grid;
  position: relative;
  place-items: center;
  width: 128px;
  max-width: 100%;
  height: 128px;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: var(--color-surface-secondary);
  cursor: pointer;
}
.preview:focus-within {
  outline: 2px solid var(--color-primary);
  outline-offset: 3px;
}
.preview img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.preview input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
  z-index: 2;
}
.mask {
  position: absolute;
  inset: auto var(--space-2) var(--space-2);
  display: flex;
  align-items: center;
  justify-content: center;
}
.mask :deep(.ant-btn) {
  height: auto;
  min-height: 32px;
  padding-inline: var(--space-2);
  font-size: var(--text-small);
}
.background .preview {
  width: 100%;
  height: 260px;
}
.background img {
  object-fit: cover;
}
small {
  color: var(--color-muted);
  font-size: var(--text-small);
  line-height: 1.5;
}
</style>
