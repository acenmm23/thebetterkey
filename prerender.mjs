// Runs after `vite build`. Writes the finished page into dist/index.html, with its styles inside,
// so a phone can show it before any script has loaded. src/main.jsx then takes over the same markup.
import { readFile, writeFile } from 'node:fs/promises'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { createServer } from 'vite'

const page = 'dist/index.html'
const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error' })
const { default: App } = await server.ssrLoadModule('/src/App.jsx')
const body = renderToString(createElement(App))
await server.close()

let html = await readFile(page, 'utf8')
const swap = (from, to) => {
  if (!html.match(from)) throw new Error(`prerender: ${from} not found in ${page}`)
  html = html.replace(from, () => to)
}
const link = /<link rel="stylesheet"[^>]*href="\.\/(assets\/[^"]+\.css)"[^>]*>/
const css = await readFile(`dist/${html.match(link)?.[1]}`, 'utf8')
swap(link, `<style>${css}</style>`)
swap('<div id="root"></div>', `<div id="root">${body}</div>`)
await writeFile(page, html)
console.log(`prerendered ${page}, ${Math.round(html.length / 1024)} KB`)
