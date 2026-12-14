import { computed, onScopeDispose, ref } from 'vue'
import { theme as antTheme } from 'ant-design-vue'
import type { ThemeConfig } from 'ant-design-vue/es/config-provider/context'

const fontFamily =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif"

/** Keep component overlays and the CSS surfaces in the same system appearance. */
export function useTheme() {
  const media = window.matchMedia('(prefers-color-scheme: dark)')
  const dark = ref(media.matches)
  const update = () => {
    dark.value = media.matches
  }
  media.addEventListener('change', update)
  onScopeDispose(() => media.removeEventListener('change', update))

  return computed<ThemeConfig>(() => {
    const colors = dark.value
      ? {
          primary: '#7ab8ff',
          primaryHover: '#a1ceff',
          primarySoft: '#273b52',
          text: '#f5f5f7',
          muted: '#b5b5bc',
          border: '#3d3d43',
          surface: '#222225',
          secondary: '#2c2c30',
          background: '#151517',
          success: '#7ed6a3',
          warning: '#f0c66d',
          danger: '#ff938b',
        }
      : {
          primary: '#0066cc',
          primaryHover: '#0055aa',
          primarySoft: '#e8f1fc',
          text: '#1d1d1f',
          muted: '#62626a',
          border: '#dedee3',
          surface: '#ffffff',
          secondary: '#f0f0f3',
          background: '#f5f5f7',
          success: '#22734a',
          warning: '#865700',
          danger: '#b42318',
        }
    return {
      algorithm: dark.value ? antTheme.darkAlgorithm : antTheme.defaultAlgorithm,
      token: {
        colorPrimary: colors.primary,
        colorPrimaryHover: colors.primaryHover,
        colorLink: colors.primary,
        colorLinkHover: colors.primaryHover,
        colorInfo: colors.primary,
        colorSuccess: colors.success,
        colorWarning: colors.warning,
        colorError: colors.danger,
        colorText: colors.text,
        colorTextSecondary: colors.muted,
        colorTextTertiary: colors.muted,
        colorTextPlaceholder: colors.muted,
        // Pale accents need dark text; white on the dark-mode blue would fail contrast.
        colorTextLightSolid: dark.value ? '#132033' : '#ffffff',
        colorBorder: colors.border,
        colorBorderSecondary: colors.border,
        colorBgContainer: colors.surface,
        colorBgElevated: colors.surface,
        colorBgLayout: colors.background,
        colorFillAlter: colors.secondary,
        fontFamily,
        fontSize: 15,
        fontSizeSM: 13,
        lineHeight: 1.6,
        borderRadius: 12,
        borderRadiusLG: 20,
        borderRadiusSM: 8,
        controlHeight: 36,
        controlHeightLG: 44,
        controlHeightSM: 28,
        boxShadow: '0 12px 36px rgb(0 0 0 / 12%)',
        boxShadowSecondary: dark.value
          ? '0 16px 48px rgb(0 0 0 / 35%)'
          : '0 16px 48px rgb(29 29 31 / 14%)',
      },
      components: {
        Menu: {
          colorItemBg: 'transparent',
          colorSubItemBg: 'transparent',
          colorItemText: colors.text,
          colorItemTextHover: colors.text,
          colorItemTextSelected: colors.primary,
          colorItemTextSelectedHorizontal: colors.primary,
          colorItemBgSelected: colors.primarySoft,
          colorItemBgHover: colors.secondary,
          radiusItem: 9,
          radiusSubMenuItem: 9,
          controlHeightLG: 40,
        },
        Table: {
          colorFillAlter: colors.secondary,
          colorTextHeading: colors.muted,
          colorBorderSecondary: colors.border,
          controlItemBgActive: colors.primarySoft,
          fontSize: 14,
          padding: 14,
        },
      },
    }
  })
}
