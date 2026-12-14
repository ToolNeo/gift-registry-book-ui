<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { CalendarOutlined } from '@ant-design/icons-vue'
import type { MembershipPackage } from '../types'
defineProps<{ packages: MembershipPackage[] }>()
const { t } = useI18n()
</script>
<template>
  <div class="membership-package-grid">
    <ul class="membership-packages">
      <li
        v-for="item in packages"
        :key="item.id"
        class="membership-package"
        :data-period="item.id"
      >
        <div class="membership-package-heading">
          <h3>{{ t(`membership.${item.id}`) }}</h3>
        </div>
        <strong class="membership-package-price"
          ><span class="membership-package-currency">¥</span
          ><span>{{ (item.priceCents / 100).toFixed(2) }}</span></strong
        >
        <span
          class="membership-package-term"
          :aria-label="`${t('membership.validity')} ${t('membership.duration', { days: item.days })}`"
        >
          <calendar-outlined aria-hidden="true" />
          {{ t('membership.duration', { days: item.days }) }}
        </span>
      </li>
    </ul>
  </div>
</template>
<style scoped>
.membership-package-grid {
  container-type: inline-size;
}
.membership-packages {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--space-4);
  list-style: none;
  margin: 0;
  padding: 0;
}
.membership-package {
  --package-tint: 4%;
  display: grid;
  align-content: start;
  gap: var(--space-3);
  min-width: 0;
  padding: var(--space-6);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: color-mix(
    in srgb,
    var(--color-primary) var(--package-tint),
    var(--color-surface)
  );
}
.membership-package[data-period='WEEK'] {
  --package-tint: 5%;
}
.membership-package[data-period='MONTH'] {
  --package-tint: 7%;
}
.membership-package[data-period='QUARTER'] {
  --package-tint: 9%;
}
.membership-package-heading {
  min-width: 0;
}
.membership-package h3 {
  margin: 0;
  color: var(--color-text);
  font-size: 1rem;
  font-weight: 600;
  line-height: 1.5;
  overflow-wrap: anywhere;
}
.membership-package-price {
  display: flex;
  align-items: baseline;
  gap: var(--space-1);
  margin: 0;
  color: var(--color-text);
  font-size: clamp(28px, 3.5cqi, 36px);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.035em;
  line-height: 1.25;
  white-space: nowrap;
}
.membership-package-currency {
  color: var(--color-muted);
  font-size: 1rem;
  font-weight: 400;
  letter-spacing: 0;
}
.membership-package-term {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  color: var(--color-muted);
  font-size: var(--text-small);
  line-height: 1.5;
}
@container (width <= 720px) {
  .membership-packages {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .membership-package {
    padding: var(--space-4);
  }
}
@container (width <= 280px) {
  .membership-packages {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
