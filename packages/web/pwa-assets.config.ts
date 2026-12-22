import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config';

export default defineConfig({
  preset: {
    ...minimal2023Preset,
    transparent: {
      ...minimal2023Preset.transparent,
      favicons: [],
      resizeOptions: {
        background: { r: 0, g: 0, b: 0, alpha: 0 },
        fit: 'contain'
      }
    },
    apple: {
      ...minimal2023Preset.apple,
      resizeOptions: {
        background: '#0B1017',
        fit: 'contain'
      }
    },
    maskable: {
      ...minimal2023Preset.maskable,
      sizes: [512],
      resizeOptions: {
        background: '#0B1017', // Match your theme color
        fit: 'contain'
      }
    }
  },
  images: ['public/muster-icon.svg']
});
