import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync, writeFileSync, renameSync, rmSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'

// 小红书小工具容器构建（minitool-zip-builder skill）：
// - 离线 zip，index.html 在根，资源全相对路径
// - 禁 type="module"（容器禁 module 脚本），经典脚本 + ES2017/Chrome 61 基线
// - 不用 Tailwind（源码已移除 @import "tailwindcss"）

// Vite 会给入口打 <script type="module" crossorigin>。
// 容器禁 module 脚本，构建完成后把标签改写成经典脚本（产物本身已 IIFE 化），
// 并把 index.minitool.html 改名为 index.html。
function minitoolHtml(): Plugin {
  return {
    name: 'minitool-html',
    apply: 'build',
    closeBundle() {
      const outDir = resolve(__dirname, 'dist-minitool')
      const oldHtml = resolve(outDir, 'index.minitool.html')
      const newHtml = resolve(outDir, 'index.html')
      let html = readFileSync(oldHtml, 'utf8')
      // type="module" crossorigin src="./assets/index.minitool.js" → 经典 defer 脚本
      html = html.replace(
        /<script[^>]*type="module"[^>]*><\/script>/g,
        (tag) => {
          const src = /src="([^"]*)"/.exec(tag)
          return src
            ? `<script defer src="${src[1]}"></script>`
            : tag
        },
      )
      // 产物 JS 由 rollup output.entryFileNames 命名为 assets/index.js
      html = html.replace('assets/index.minitool.js', 'assets/index.js')
      writeFileSync(oldHtml, html)
      renameSync(oldHtml, newHtml)
      // CSS 文件名同理对齐
      const oldJs = resolve(outDir, 'assets/index.minitool.js')
      const newJs = resolve(outDir, 'assets/index.js')
      if (existsSync(oldJs)) renameSync(oldJs, newJs)
      const oldCss = resolve(outDir, 'assets/index.minitool.css')
      const newCss = resolve(outDir, 'assets/index.css')
      if (existsSync(oldCss)) {
        renameSync(oldCss, newCss)
        html = readFileSync(newHtml, 'utf8')
        html = html.replace('assets/index.minitool.css', 'assets/index.css')
        writeFileSync(newHtml, html)
      }
      // Vite 复制的 public/favicon.png 保留（zip 根允许）
      rmSync(resolve(__dirname, 'dist-minitool', '.vite'), { recursive: true, force: true })
    },
  }
}

export default defineConfig({
  plugins: [react(), minitoolHtml()],
  base: './',
  build: {
    outDir: 'dist-minitool',
    emptyOutDir: true,
    target: ['es2017', 'chrome61'],
    cssTarget: 'chrome61',
    assetsInlineLimit: 0, // 资源全部外置文件，不内联 data:（容器 CSP 禁 data: 媒体）
    rollupOptions: {
      input: 'index.minitool.html',
      output: {
        // 经典单文件脚本：无 import/export，直接 <script> 引入
        format: 'iife',
        entryFileNames: 'assets/index.js',
        chunkFileNames: 'assets/[name].js',
        assetFileNames: 'assets/[name][extname]',
      },
    },
  },
  server: {
    port: 5176,
    open: false,
  },
})
