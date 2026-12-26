import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

function stripLegacyKatexFonts() {
  return {
    name: 'strip-legacy-katex-fonts',
    generateBundle(_, bundle) {
      for (const fileName of Object.keys(bundle)) {
        if (/KaTeX_.*\.(ttf|woff)$/.test(fileName)) {
          delete bundle[fileName];
        }
      }
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), stripLegacyKatexFonts()],
  build: {
    chunkSizeWarningLimit: 550,
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('@lezer')) {
              return 'lezer';
            }
            if (id.includes('@codemirror/view') || id.includes('@codemirror/state') || id.includes('@codemirror/language')) {
              return 'codemirror-core';
            }
            if (id.includes('@codemirror') || id.includes('codemirror')) {
              return 'codemirror-extras';
            }
            if (id.includes('prettier/standalone') || (id.includes('prettier') && !id.includes('prettier/plugins'))) {
              return 'prettier';
            }
            if (id.includes('framer-motion') || id.includes('motion-dom') || id.includes('motion-utils')) {
              return 'motion';
            }
            if (id.includes('katex')) {
              return 'katex';
            }
            if (id.includes('react-markdown') || id.includes('remark') || id.includes('rehype') || id.includes('unified') || id.includes('micromark') || id.includes('mdast') || id.includes('hast')) {
              return 'markdown';
            }
            if (id.includes('react-icons')) {
              return 'react-icons';
            }
            if (id.includes('lucide-react')) {
              return 'lucide-icons';
            }
            if (id.includes('react-dom') || id.includes('react-router') || id.includes('/react/')) {
              return 'react-vendor';
            }
          }
        },
      },
    },
  },
})
