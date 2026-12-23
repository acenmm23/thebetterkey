// Drop a file into src/shots/ named after its slot (hero.jpg, hands-full.webp, hero.mp4 ...)
// and it appears on the page. An empty slot falls back to the drawn version.
const files = import.meta.glob('./shots/*.{jpg,jpeg,png,webp,mp4}', { eager: true, import: 'default', query: '?url' })

export function shot(name) {
  const find = (exts) => Object.entries(files).find(([path]) => exts.some((ext) => path === `./shots/${name}.${ext}`))?.[1]
  const video = find(['mp4'])
  const image = find(['webp', 'jpg', 'jpeg', 'png'])
  return video || image ? { video, image } : null
}
