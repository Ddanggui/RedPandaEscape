import { spots } from './city'
import { landmarks, dist } from './safari'
export interface Article {
  id: string
  tag: string
  title: string
  copy: string
  time: string
  photo?: string
  likes?: number
  reply?: string
}
export class Gazette {
  stories: Article[] = []
  featured = new Set<number>()
  trends = new Set<number>()
  get likes() {
    return this.stories.reduce((total, a) => total + (a.likes || 0), 0)
  }
  seen = new Set<string>()
  live = 0
  pending: { story: Article; delay: number }[] = []
  clock = 0
  special?: Article
  private readyAt = 0
  private fireworksCovered = false
  // A feature can only open once its in-world photograph has been taken.
  captured(story: Article) {
    const sky = /^sky[0-3]$/.test(story.id)
    if (!['escape-city', 'cover', 'pilot'].includes(story.id) && (!sky || this.fireworksCovered)) return
    if (sky) this.fireworksCovered = true
    this.special = story
    this.readyAt = this.clock + 0.8
  }
  canShow(fireworks: number) {
    return !!this.special && this.clock >= this.readyAt && !fireworks
  }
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
  shanghai(escaped = false) {
    this.pending = []
    if (!escaped) {
      this.post(
        'shanghai',
        '沪上',
        '小熊猫现身上海步行街',
        '上海自由行开始啦！去地铁口选站，或按 M 探索全城。',
        0.15,
      )
      return
    }
    this.post(
      'escape-city',
      '沪上',
      '小熊猫跑出上海野生动物园，现身步行街',
      '本报开启同城追踪！上海自由行开始啦！去地铁口选站，或按 M 探索全城。',
      0.15,
    )
  }
  trend(i: number) {
    if (this.trends.has(i)) return false
    this.trends.add(i)
    const spot = spots[i]
    this.social(
      'trend' + i,
      spot.short,
      spot.title,
      spot.copy + (this.trends.size === 2 ? ' 本报记者已经在外滩等候，请举手合影！' : ''),
      spot.likes,
      spot.reply,
      i === 2 ? 2.15 : 0.36,
    )
    return true
  }
  social(
    id: string,
    tag: string,
    title: string,
    copy: string,
    likes: number,
    reply: string,
    delay = 0.25,
  ) {
    if (this.seen.has(id)) return
    this.post(id, tag, title, copy, delay)
    Object.assign(this.latest, { likes, reply })
  }
  finish(score: number, caught: number) {
    this.pending = []
    this.post(
      'cover',
      '特别版',
      '小熊猫登上外滩头版！',
      (this.route
        ? '从“' +
          this.route +
          '”出馆，到穿过动物园正门，一路制造了 ' +
          this.featured.size +
          ' 条动物头条，被抓 ' +
          caught +
          ' 次。'
        : '从步行街出发，') +
        '小熊猫拿下 ' +
        this.trends.size +
        ' 条上海热搜，收获 ' +
        this.likes +
        ' 个赞和 ' +
        score +
        ' 捣蛋分。今天的头版，留给这双小爪子。',
      0,
    )
  }
}
