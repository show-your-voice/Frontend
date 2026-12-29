// 카드 윗면에 쌓이는 눈. 윗면을 4px 칸으로 나눠 칸마다 눈 높이를 기억한다.
const STEP = 4
const MAX_HEIGHT = 17
const GAIN = 3 // 눈송이 하나가 실제 넓이보다 몇 배로 쌓이는지. 클수록 빨리 쌓인다.
const COVER_STEP = 2 // 가려졌는지 확인하는 간격(칸)

export const SNOW_SURFACE = 'data-snow-surface'
export const SNOW_INSET = 'data-snow-inset'

const smoothstep = (value) => {
  const t = Math.min(Math.max(value, 0), 1)
  return t * t * (3 - 2 * t)
}

export function createPile(element) {
  const seeds = Array.from({ length: 3 }, () => Math.random() * Math.PI * 2)
  let rect = element.getBoundingClientRect()
  let radius = 0
  let width = 0
  let heights = new Float32Array(0)
  let limits = heights
  let edge = heights // 둥근 모서리 때문에 윗면이 내려간 만큼
  let covered = new Uint8Array(0)

  // 폭이 바뀌면 이미 쌓인 눈은 비율대로 옮긴다.
  function layout() {
    const count = Math.max(2, Math.round(rect.width / STEP) + 1)
    const previous = heights
    // 그림으로 된 눈이 이미 있는 양 끝은 비워 둔다(예: 로그인 카드의 눈사람).
    const [insetLeft = 0, insetRight = 0] = (element.getAttribute(SNOW_INSET) ?? '').split(' ').map(Number)
    width = rect.width
    heights = new Float32Array(count)
    limits = new Float32Array(count)
    edge = new Float32Array(count)
    covered = new Uint8Array(count)
    for (let i = 0; i < count; i += 1) {
      const x = i * STEP
      const side = Math.min(x, width - x)
      const wave = 0.6 * Math.sin(x / 83 + seeds[0]) + 0.4 * Math.sin(x / 34 + seeds[1])
      const room = Math.min(x - width * insetLeft, width * (1 - insetRight) - x)
      limits[i] = MAX_HEIGHT * (0.74 + 0.26 * wave) * smoothstep((room - 3) / Math.max(radius, 14))
      edge[i] = side < radius ? radius - Math.sqrt(Math.max(0, radius ** 2 - (radius - Math.max(side, 0)) ** 2)) : 0
      if (previous.length) heights[i] = Math.min(limits[i], previous[Math.round((i / (count - 1)) * (previous.length - 1))])
    }
  }

  function measure() {
    // 화면에서 빠진 카드는 크기가 0으로 나온다. 새 카드가 눈을 이어받도록 마지막 상태를 남겨 둔다.
    if (!element.isConnected) return
    rect = element.getBoundingClientRect()
    if (Math.abs(rect.width - width) > 1) layout()
  }

  // 펼친 메뉴나 상단 메뉴가 카드 윗면을 덮은 곳에는 눈을 그리지 않는다. 모달은 원래 눈보다 위에 뜬다.
  function checkCover() {
    const nextRadius = parseFloat(getComputedStyle(element).borderTopLeftRadius) || 0
    if (nextRadius !== radius) {
      radius = nextRadius
      layout()
    }
    for (let i = 0; i < covered.length; i += COVER_STEP) {
      const x = rect.left + Math.min(Math.max(i * STEP, 2), width - 2)
      const y = rect.top + edge[i]
      const inside = document.elementFromPoint(x, y + 3)
      const above = document.elementFromPoint(x, y - 8)
      const hidden = (inside && !element.contains(inside) && !inside.contains(element) && !inside.closest('dialog')) || above?.closest('header')
      covered.fill(hidden ? 1 : 0, i, i + COVER_STEP)
    }
  }

  const surfaceY = (i) => rect.top + edge[i] - heights[i]

  // 눈송이가 이번 프레임에 윗면을 지났으면 그 자리에 쌓고 true를 돌려준다.
  function catchFlake(x, previousY, y, flakeRadius) {
    const column = Math.round((x - rect.left) / STEP)
    if (column < 0 || column >= heights.length || covered[column] || limits[column] < 1) return false
    const top = surfaceY(column)
    if (previousY > top || y < top) return false

    const spread = 3 + flakeRadius * 2.2
    const peak = (Math.PI * flakeRadius ** 2 * GAIN) / (spread * 2.5)
    const reach = Math.ceil((spread * 3) / STEP)
    for (let i = Math.max(0, column - reach); i <= Math.min(heights.length - 1, column + reach); i += 1) {
      if (limits[i] <= 0) continue
      const distance = ((i - column) * STEP) / spread
      // 다 찰수록 덜 쌓여서 어느 높이에서 자연스럽게 멈춘다.
      heights[i] += peak * Math.exp(-(distance ** 2) / 2) * Math.max(0, 1 - heights[i] / limits[i])
    }
    return true
  }

  // 뾰족하게 솟은 곳이 옆으로 흘러내리게 한다.
  function settle(seconds) {
    const amount = Math.min(0.4, seconds * 1.2)
    let left = heights[0]
    for (let i = 1; i < heights.length - 1; i += 1) {
      const current = heights[i]
      heights[i] = Math.min(limits[i], current + ((left + heights[i + 1]) / 2 - current) * amount)
      left = current
    }
  }

  // 눈덩이가 놓일 수 있는 자리인지 보고 칸 번호를 돌려준다. 카드 밖이거나 가려진 곳이면 -1이다.
  function columnAt(x) {
    const column = Math.round((x - rect.left) / STEP)
    return column >= 0 && column < heights.length && limits[column] >= 1 && !covered[column] ? column : -1
  }

  // x를 중심으로 눈을 퍼내고, 퍼낸 양(px²)을 돌려준다. 가장자리는 조금 남겨 자연스럽게 파인다.
  function scoop(x, reach) {
    const center = columnAt(x)
    if (center < 0) return 0
    const span = Math.ceil(reach / STEP)
    let amount = 0
    for (let i = Math.max(0, center - span); i <= Math.min(heights.length - 1, center + span); i += 1) {
      const taken = heights[i] * smoothstep(1.35 * (1 - Math.abs(i - center) / (span + 1)))
      heights[i] -= taken
      amount += taken * STEP
    }
    return amount
  }

  function drawRun(context, start, end) {
    const x = (i) => rect.left + Math.min(i * STEP, width)
    // 카드 윗면을 살짝 덮고 흘러내린 아래쪽 선
    const lower = (i) => rect.top + edge[i] + Math.min(heights[i] * 0.4, 5) * (0.65 + 0.35 * Math.sin((i * STEP) / 21 + seeds[2]))

    context.beginPath()
    context.moveTo(x(start), surfaceY(start))
    for (let i = start + 1; i < end; i += 1) {
      context.quadraticCurveTo(x(i), surfaceY(i), (x(i) + x(i + 1)) / 2, (surfaceY(i) + surfaceY(i + 1)) / 2)
    }
    context.lineTo(x(end), surfaceY(end))
    for (let i = end; i >= start; i -= 1) context.lineTo(x(i), lower(i))
    context.closePath()
    context.fill()

    context.beginPath()
    for (let i = start; i <= end; i += 1) context.lineTo(x(i), lower(i))
    context.stroke()
  }

  function draw(context, viewportHeight) {
    if (rect.top < -radius || rect.top - MAX_HEIGHT > viewportHeight) return
    const fill = context.createLinearGradient(0, rect.top - MAX_HEIGHT, 0, rect.top + 6)
    fill.addColorStop(0, '#ffffff')
    fill.addColorStop(0.55, '#f7f8ff')
    fill.addColorStop(1, '#d5daff')
    context.save()
    context.globalAlpha = 1
    context.fillStyle = fill
    context.strokeStyle = '#5a60c833'
    context.lineWidth = 1
    let start = -1
    for (let i = 0; i <= heights.length; i += 1) {
      const visible = i < heights.length && !covered[i] && heights[i] > 0.25
      if (visible && start < 0) start = i
      if (!visible && start >= 0) {
        if (i - 1 > start) drawRun(context, start, i - 1)
        start = -1
      }
    }
    context.restore()
  }

  layout()
  checkCover()

  return {
    element,
    measure,
    checkCover,
    catchFlake,
    settle,
    draw,
    scoop,
    // 쌓인 눈의 윗면과 카드 윗면의 y좌표. 눈덩이가 놓일 수 없는 곳이면 null이다.
    surfaceAt(x) {
      const column = columnAt(x)
      return column < 0 ? null : { snow: surfaceY(column), card: rect.top + edge[column] }
    },
    getRect: () => rect,
    getHeights: () => heights,
    // 목록 → 상세처럼 같은 자리에 카드가 바뀌면 쌓인 눈을 이어받는다.
    inherit(pile) {
      const before = pile.getRect()
      const same = ['left', 'top', 'width'].every((key) => Math.abs(before[key] - rect[key]) < 4)
      if (same) pile.getHeights().forEach((height, i) => { if (i < heights.length) heights[i] = Math.min(height, limits[i]) })
      return same
    },
  }
}
