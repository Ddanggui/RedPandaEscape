import type { Article } from '../game/news'
import { t, languageOptions } from './locale'
export const repository = 'https://github.com/Ddanggui/RedPandaEscape'
const site = 'https://ddanggui.github.io/RedPandaEscape/'
const shareIcon =
  '<svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M9 11L15 6M9 13L15 18"/></svg>'
export const shareButton = (news = false) =>
  `<button id="share">${shareIcon}${news ? '分享快报' : '分享游戏'}</button>`
export function extras(panda: string) {
  const eyes = [29, 59]
    .map(
      (x) =>
        `<path transform="translate(${x} 45)" d="M0-10 3-3 10-3 5 2 6 9 0 5 -6 9 -5 2 -10-3 -3-3Z" stroke="#432345" stroke-width="2.4" stroke-linejoin="round" fill="#ffed42"/>`,
    )
    .join('')
  return `<div class="extras"><label><svg viewBox="0 0 24 24" width="21" height="21" stroke="currentColor" stroke-width="1.8" fill="none"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.5" ry="10"/><path d="M2 12h20"/></svg><select id="language" aria-label="语言">${languageOptions()}</select></label>${shareButton()}</div>
 <a id="starRepo" href="${repository}" target="_blank" rel="noopener noreferrer">${panda.replace('</svg>', eyes + '</svg>')}<span>喜欢这趟冒险吗？来 GitHub 送我一颗星吧！</span><b>★ Star ↗</b></a>`
}
function snapshot(photo: string) {
  const bytes = Uint8Array.from(atob(photo.split(',')[1]), (c) => c.charCodeAt(0))
  return new File([bytes], 'red-panda-news.jpg', { type: 'image/jpeg' })
}
export async function share(button: HTMLElement, score: number, story?: Article) {
  const title = t('小熊猫出逃计划')
  const text = [title, story && t(story.title), t('捣蛋分') + ' ' + score].filter(Boolean).join(' · ')
  const payload: ShareData = { title, text, url: site }
  if (navigator.share) {
    try {
      if (story?.photo) {
        const files = [snapshot(story.photo)]
        if (navigator.canShare?.({ ...payload, files })) payload.files = files
      }
      await navigator.share(payload)
      return
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return
    }
  }
  // Local files, desktop browsers and restricted webviews may have neither API.
  if (!button.isConnected) return
  const parent = button.closest('section')!
  let box = parent.querySelector<HTMLDivElement>('.shareFallback')
  if (!box) {
    box = document.createElement('div')
    box.className = 'shareFallback'
    box.innerHTML =
      '<span role="status"></span><input readonly aria-label="分享文字"><button>复制链接</button><button aria-label="关闭">×</button>'
    if (story?.photo) {
      const a = document.createElement('a')
      a.textContent = '保存照片'
      a.href = story.photo
      a.download = 'red-panda-news.jpg'
      box.insertBefore(a, box.lastElementChild)
    }
    const anchor = button.parentElement!
    if (anchor.tagName === 'FOOTER') anchor.prepend(box)
    else anchor.after(box)
  }
  const input = box.querySelector('input')!,
    status = box.querySelector('span')!
  const [copy, close] = box.querySelectorAll('button')
  input.value = text + ' ' + site
  input.onclick = () => input.select()
  close.onclick = () => box.remove()
  async function copyText(value: string) {
    try {
      await navigator.clipboard.writeText(value)
      status.textContent = '已复制'
    } catch {
      status.textContent = '复制以下文字'
      input.focus()
      input.select()
    }
  }
  copy.onclick = () => copyText(site)
  await copyText(input.value)
}
