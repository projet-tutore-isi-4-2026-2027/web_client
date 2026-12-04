import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';

/**
 * PrimeNG theme of the platform (design document 6.3.4): neutral black and greys carry the
 * interface; vivid colours are kept for their single meaning (see styles.css).
 */
const neutral = {
  0: '#FFFFFF',
  50: '#F9F9F9',
  100: '#F4F4F4',
  200: '#ECECEC',
  300: '#E3E3E3',
  400: '#B4B4B4',
  500: '#8F8F8F',
  600: '#5D5D5D',
  700: '#3A3A3A',
  800: '#2F2F2F',
  900: '#212121',
  950: '#0D0D0D',
};

export const LightWayPreset = definePreset(Aura, {
  primitive: {
    borderRadius: { none: '0', xs: '4px', sm: '8px', md: '10px', lg: '14px', xl: '14px' },
  },
  semantic: {
    primary: { ...neutral },
    formField: {
      paddingX: '0.75rem',
      paddingY: '0.5rem',
      borderRadius: '10px',
      sm: { fontSize: '0.8125rem', paddingX: '0.625rem', paddingY: '0.375rem' },
      focusRing: { width: '0', style: 'none', color: 'transparent', offset: '0', shadow: 'none' },
    },
    colorScheme: {
      light: {
        surface: { ...neutral },
        primary: {
          color: '#0D0D0D',
          contrastColor: '#FFFFFF',
          hoverColor: '#2F2F2F',
          activeColor: '#3A3A3A',
        },
        highlight: {
          background: '#ECECEC',
          focusBackground: '#E3E3E3',
          color: '#0D0D0D',
          focusColor: '#0D0D0D',
        },
        formField: {
          background: '#FFFFFF',
          borderColor: '#E3E3E3',
          hoverBorderColor: '#B4B4B4',
          focusBorderColor: '#0D0D0D',
          invalidBorderColor: '#DC2626',
          color: '#0D0D0D',
          placeholderColor: '#8F8F8F',
        },
        text: { color: '#0D0D0D', mutedColor: '#5D5D5D', hoverMutedColor: '#0D0D0D' },
        content: { background: '#FFFFFF', borderColor: '#E3E3E3', hoverBackground: '#F4F4F4' },
      },
      dark: {
        surface: { ...neutral, 0: '#0D0D0D', 950: '#FFFFFF' },
        primary: {
          color: '#FFFFFF',
          contrastColor: '#0D0D0D',
          hoverColor: '#ECECEC',
          activeColor: '#E3E3E3',
        },
        highlight: {
          background: '#2F2F2F',
          focusBackground: '#3A3A3A',
          color: '#ECECEC',
          focusColor: '#FFFFFF',
        },
        formField: {
          background: '#212121',
          borderColor: '#3A3A3A',
          hoverBorderColor: '#5D5D5D',
          focusBorderColor: '#ECECEC',
          invalidBorderColor: '#F87171',
          color: '#ECECEC',
          placeholderColor: '#8F8F8F',
        },
        text: { color: '#ECECEC', mutedColor: '#B4B4B4', hoverMutedColor: '#FFFFFF' },
        content: { background: '#0D0D0D', borderColor: '#3A3A3A', hoverBackground: '#212121' },
      },
    },
  },
  components: {
    button: {
      root: {
        borderRadius: '999px',
        paddingX: '0.875rem',
        paddingY: '0.4375rem',
        label: { fontWeight: '500' },
        sm: { paddingX: '0.75rem', paddingY: '0.3125rem' },
      },
    },
    card: {
      root: { borderRadius: '14px', shadow: 'none' },
      body: { padding: '1.5rem', gap: '1rem' },
      title: { fontSize: '1.25rem', fontWeight: '600' },
      subtitle: { fontSize: '0.875rem' },
    },
    tag: {
      root: {
        borderRadius: '999px',
        fontSize: '0.75rem',
        fontWeight: '500',
        padding: '0.125rem 0.5rem',
      },
    },
    message: {
      root: { borderRadius: '10px' },
    },
  },
});
