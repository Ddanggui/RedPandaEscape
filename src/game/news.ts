import { landmarks, dist } from './safari'
export interface Article {
  id: string
  tag: string
  title: string
  copy: string
  time: string
  photo?: string
}
export class Gazette {
  stories: Article[] = []
  featured = new Set<number>()
  seen = new Set<string>()
  live = 0
  pending: { story: Article; delay: number }[] = []
  clock = 0
  route = ''
  get ready() {
    return this.featured.size >= 2
  }
  get latest() {
    return this.stories[0]
  }
  tick(dt: number) {
    this.clock += dt
    this.live = Math.max(0, this.live - dt)
    for (const job of this.pending) job.delay -= dt
  }
  post(id: string, tag: string, title: string, copy: string, delay = 0.25) {
    if (this.seen.has(id)) return
    this.seen.add(id)
    const time = [Math.floor(this.clock / 60), Math.floor(this.clock % 60)]
      .map((n) => String(n).padStart(2, '0'))
      .join(':')
    const story = { id, tag, title, copy, time }
    this.stories.unshift(story)
    this.live = 5.4
    this.pending.push({ story, delay })
  }
  arrive(route: string) {
    this.route = route
    this.pending = []
    this.post(
      'arrive',
      '号外',
      '小熊猫溜出展馆，园方封锁正门',
      '目击者称它靠“' + route + '”出了馆。去三个动物区中的任意两处制造头条，就能把门卫引去维持秩序。',
      0.6,
    )
  }
  report(i: number) {
    if (this.featured.has(i)) return false
    const l = landmarks[i]
    this.featured.add(i)
    this.post(
      'report' + i,
      l.short,
      l.headline,
      l.copy + (this.featured.size === 2 ? ' 两处现场挤满了围观游客，正门的门卫也被调走了。' : ''),
      i === 1 ? 0.37 : 0.58,
    )
    return true
  }
  next(p: { x: number; z: number }) {
    return landmarks.filter((_, i) => !this.featured.has(i)).sort((a, b) => dist(p, a) - dist(p, b))[0]
  }
  finish(score: number, caught: number) {
    this.pending = []
    this.post(
      'win',
      '特别版',
      '小熊猫跑出上海野生动物园！',
      '从' +
        this.route +
        '到冲出正门，这位“在逃明星”制造了 ' +
        this.featured.size +
        ' 条动物头条，被抓 ' +
        caught +
        ' 次，共拿下 ' +
        score +
        ' 捣蛋分。',
      0,
    )
  }
}
