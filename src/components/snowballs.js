// 쌓인 눈을 집어 굴리고, 던지고, 겹쳐서 눈사람을 만드는 놀이.
const MIN_RADIUS = 8
const MAX_RADIUS = 30
const MAX_BALLS = 16
const MAX_STACK = 3 // 이보다 높이 쌓으면 무너진다
const STACK_RATIO = 0.82 // 위에 올린 눈덩이는 아래 눈덩이의 이 비율보다 크지 않게 다져진다
const GRAVITY = 1900
const BREAK_SPEED = 1250 // 이보다 빠르게 카드에 부딪히면 부서진다(px/s)
const INTERACTIVE = 'a, button, input, textarea, select, label, summary, dialog, [role="button"], [contenteditable]'

export const SNOW_CURSOR = 'data-snow-cursor'

const clamp = (value, min, max) => Math.min(Math.max(value, min), max)
const areaOf = (radius) => Math.PI * radius ** 2

export function createSnowballs(getPiles) {
  let balls = [] // 뒤에 있을수록 앞에 그린다
  let sparks = []
  let held = null // { ball, pointerId, dx, dy, samples }
  let suppressClick = false

  const childOf = (ball) => balls.find((other) => other.under === ball)
  const topOf = (ball) => { const child = childOf(ball); return child ? topOf(child) : ball }
  const rootOf = (ball) => ball.under ? rootOf(ball.under) : ball
  const stackOf = (root) => { const child = childOf(root); return child ? [root, ...stackOf(child)] : [root] }
  const isHidden = (ball) => { const root = rootOf(ball); return Boolean(root.pile && !root.pile.surfaceAt(root.x)) }

  function placeStack(root) {
    let lower = root
    for (let ball = childOf(root); ball; ball = childOf(ball)) {
      ball.x = lower.x
      ball.y = lower.y - lower.radius * 0.84 - ball.radius * 0.78
      lower = ball
    }
  }

  function burst(ball, count = Math.round(ball.radius)) {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2
      const speed = 60 + Math.random() * 220
      sparks.push({
        x: ball.x + Math.cos(angle) * ball.radius * 0.6,
        y: ball.y + Math.sin(angle) * ball.radius * 0.6,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 120,
        radius: 1 + Math.random() * 2.6,
        life: 0.5 + Math.random() * 0.4,
      })
    }
  }

  function breakStack(root) {
    const stack = stackOf(root)
    stack.forEach((ball) => burst(ball))
    balls = balls.filter((ball) => !stack.includes(ball))
  }

  // 떨어지거나 놓인 눈덩이가 다른 눈덩이 꼭대기에 닿았으면 그 위에 올린다. 너무 높아지면 전부 부서진다.
  function tryStack(root) {
    const base = balls.find((ball) => {
      if (rootOf(ball) === root || childOf(ball) || isHidden(ball)) return false
      if (held && rootOf(ball) === held.ball) return false
      const gap = ball.y - root.y
      return Math.abs(ball.x - root.x) < ball.radius * 0.95 && gap > ball.radius * 0.35 && gap < ball.radius + root.radius + 10
    })
    if (!base) return false
    const lower = rootOf(base)
    if (stackOf(lower).length + stackOf(root).length > MAX_STACK) {
      breakStack(lower)
      breakStack(root)
      return true
    }
    Object.assign(root, { under: base, pile: null, vx: 0, vy: 0 })
    for (const ball of stackOf(root)) ball.radius = Math.min(ball.radius, ball.under.radius * STACK_RATIO)
    placeStack(lower)
    topOf(root).pop = 1
    burst({ ...root, y: root.y + root.radius }, 10)
    return true
  }

  function restOn(ball, pile) {
    Object.assign(ball, { pile, offset: ball.x - pile.getRect().left, vy: 0 })
  }

  const restY = (ball, surface) => Math.max(surface.snow, surface.card - 4) - ball.radius + 2

  function updateResting(ball, seconds) {
    ball.offset += ball.vx * seconds
    ball.angle += (ball.vx * seconds) / ball.radius
    ball.vx *= Math.exp(-3.5 * seconds)
    ball.x = ball.pile.getRect().left + ball.offset
    const { left, width } = ball.pile.getRect()
    const surface = ball.pile.surfaceAt(ball.x)
    if (surface) ball.y = restY(ball, surface)
    // 카드 끝에서 굴러떨어진 경우. 메뉴에 잠시 가려진 것이면 그대로 둔다.
    else if (ball.x < left + ball.radius * 0.6 || ball.x > left + width - ball.radius * 0.6) ball.pile = null
  }

  function updateFalling(ball, seconds) {
    const previousBottom = ball.y + ball.radius
    ball.vy += GRAVITY * seconds
    ball.x += ball.vx * seconds
    ball.y += ball.vy * seconds
    ball.angle += (ball.vx * seconds) / ball.radius
    if (ball.vy <= 0) return
    if (tryStack(ball)) return
    for (const pile of getPiles()) {
      const surface = pile.surfaceAt(ball.x)
      if (!surface || previousBottom > surface.card + 8 || ball.y + ball.radius < surface.snow) continue
      ball.y = restY(ball, surface)
      if (Math.hypot(ball.vx, ball.vy) > BREAK_SPEED) breakStack(ball)
      else restOn(ball, pile)
      return
    }
  }

  function update(seconds, viewportHeight) {
    const piles = getPiles()
    for (const ball of [...balls]) {
      if (ball.pop > 0) ball.pop = Math.max(0, ball.pop - seconds * 2.2)
      if (ball.under || ball === held?.ball || !balls.includes(ball)) continue
      if (ball.pile && !piles.includes(ball.pile)) ball.pile = null
      if (ball.pile) updateResting(ball, seconds)
      else updateFalling(ball, seconds)
      placeStack(rootOf(ball))
    }
    const gone = balls.filter((ball) => !ball.under && ball !== held?.ball && ball.y > viewportHeight + 120).flatMap(stackOf)
    if (gone.length) balls = balls.filter((ball) => !gone.includes(ball))

    sparks = sparks.filter((spark) => {
      spark.life -= seconds
      spark.vy += GRAVITY * 0.35 * seconds
      spark.x += spark.vx * seconds
      spark.y += spark.vy * seconds
      return spark.life > 0
    })
  }

  function findBall(x, y) {
    return balls.findLast((ball) => Math.hypot(ball.x - x, ball.y - y) <= ball.radius + 3 && !isHidden(ball))
  }

  function findSnow(x, y) {
    return getPiles().find((pile) => {
      const surface = pile.surfaceAt(x)
      return surface && surface.card - surface.snow > 2.5 && y > surface.snow - 7 && y < surface.card + 7
    })
  }

  // 버튼·링크·입력칸 위이거나 모달이 떠 있으면 원래 기능이 먼저다.
  function canPlay(event) {
    return event.target instanceof Element && !event.target.closest(INTERACTIVE) && !document.querySelector('dialog[open]')
  }

  function makeBall(pile, x) {
    const amount = pile.scoop(x, 18)
    if (amount < areaOf(4)) return null
    if (balls.length >= MAX_BALLS) {
      const oldest = balls.find((ball) => !ball.under && !childOf(ball))
      if (!oldest) return null
      breakStack(oldest)
    }
    const radius = clamp(Math.sqrt(amount / Math.PI), MIN_RADIUS, MAX_RADIUS)
    const ball = { x, y: 0, radius, vx: 0, vy: 0, angle: Math.random() * 6, under: null, pile: null, offset: 0, pop: 0 }
    balls.push(ball)
    return ball
  }

  // 들고 있는 눈덩이가 쌓인 눈에 닿으면 굴러가면서 눈을 묻힌다.
  function roll(ball, x, y) {
    const steps = Math.max(1, Math.ceil(Math.abs(x - ball.x) / 6))
    const from = ball.x
    let touching = null
    for (let i = 1; i <= steps; i += 1) {
      const stepX = from + ((x - from) * i) / steps
      touching = null
      for (const pile of getPiles()) {
        const surface = pile.surfaceAt(stepX)
        if (!surface || y < surface.snow - ball.radius - 6 || y > surface.card + 26) continue
        touching = surface
        if (ball.radius < MAX_RADIUS && !childOf(ball)) {
          ball.radius = Math.min(MAX_RADIUS, Math.sqrt((areaOf(ball.radius) + pile.scoop(stepX, ball.radius * 0.8)) / Math.PI))
        }
        break
      }
    }
    ball.angle += (x - from) / ball.radius
    ball.x = x
    ball.y = touching ? Math.min(y, restY(ball, touching)) : y
    placeStack(ball)
  }

  function setCursor(value) {
    if (value) document.documentElement.setAttribute(SNOW_CURSOR, value)
    else document.documentElement.removeAttribute(SNOW_CURSOR)
  }

  function onPointerDown(event) {
    suppressClick = false
    if (held || event.button !== 0 || !event.isPrimary || !canPlay(event)) return
    const { clientX: x, clientY: y } = event
    let ball = findBall(x, y)
    if (!ball) {
      const pile = findSnow(x, y)
      ball = pile && makeBall(pile, x)
      if (!ball) return
      ball.y = y
    }
    event.preventDefault()
    event.stopPropagation()
    Object.assign(ball, { under: null, pile: null, vx: 0, vy: 0 })
    const stack = stackOf(ball)
    balls = [...balls.filter((other) => !stack.includes(other)), ...stack]
    held = { ball, pointerId: event.pointerId, dx: ball.x - x, dy: ball.y - y, samples: [{ x, y, time: event.timeStamp }] }
    suppressClick = true
    setCursor('grabbing')
  }

  function onPointerMove(event) {
    if (!held) {
      if (event.pointerType === 'mouse') {
        setCursor(event.buttons === 0 && canPlay(event) && (findBall(event.clientX, event.clientY) || findSnow(event.clientX, event.clientY)) ? 'grab' : null)
      }
      return
    }
    if (event.pointerId !== held.pointerId) return
    event.preventDefault()
    event.stopPropagation()
    held.samples = [...held.samples.filter(({ time }) => event.timeStamp - time < 90), { x: event.clientX, y: event.clientY, time: event.timeStamp }]
    roll(held.ball, event.clientX + held.dx, event.clientY + held.dy)
  }

  function release(event) {
    if (!held || event.pointerId !== held.pointerId) return
    event.stopPropagation()
    const { ball, samples } = held
    held = null
    setCursor(null)
    const recent = samples.filter(({ time }) => event.timeStamp - time < 90)
    const seconds = recent.length > 1 ? Math.max(0.016, (event.timeStamp - recent[0].time) / 1000) : 0
    const last = recent.at(-1)
    ball.vx = seconds ? clamp((last.x - recent[0].x) / seconds, -1800, 1800) : 0
    ball.vy = seconds ? clamp((last.y - recent[0].y) / seconds, -1800, 1800) : 0
    if (Math.hypot(ball.vx, ball.vy) < 500) tryStack(ball)
  }

  // 눈덩이를 잡고 있는 동안 글자 선택, 화면 스크롤, 놓을 때의 클릭을 막는다.
  function blockWhileHeld(event) {
    if (held) event.preventDefault()
  }

  function blockClick(event) {
    if (!suppressClick) return
    suppressClick = false
    event.preventDefault()
    event.stopPropagation()
  }

  const listeners = [
    ['pointerdown', onPointerDown], ['pointermove', onPointerMove], ['pointerup', release], ['pointercancel', release],
    ['mousedown', blockWhileHeld], ['selectstart', blockWhileHeld], ['touchstart', blockWhileHeld], ['click', blockClick],
  ]
  const options = { capture: true, passive: false }
  listeners.forEach(([type, listener]) => window.addEventListener(type, listener, options))

  function drawBall(context, ball) {
    const { radius } = ball
    const fill = context.createRadialGradient(-radius * 0.35, -radius * 0.45, radius * 0.15, 0, 0, radius)
    fill.addColorStop(0, '#ffffff')
    fill.addColorStop(0.6, '#f1f3ff')
    fill.addColorStop(1, '#bcc5f3')
    context.fillStyle = fill
    context.beginPath()
    context.arc(0, 0, radius, 0, Math.PI * 2)
    context.fill()
    // 굴러가는 게 보이도록 표면에 옅은 자국을 남긴다.
    context.strokeStyle = '#8f9be055'
    context.lineWidth = Math.max(1, radius * 0.07)
    context.lineCap = 'round'
    for (let i = 0; i < 3; i += 1) {
      const start = ball.angle + i * 2.1
      context.beginPath()
      context.arc(0, 0, radius * (0.45 + i * 0.13), start, start + 0.55)
      context.stroke()
    }
  }

  function drawArms(context, radius) {
    context.strokeStyle = '#6b4630'
    context.lineWidth = Math.max(1.5, radius * 0.1)
    context.lineCap = 'round'
    for (const side of [-1, 1]) {
      context.beginPath()
      context.moveTo(side * radius * 0.85, -radius * 0.2)
      context.lineTo(side * radius * 1.55, -radius * 0.75)
      context.moveTo(side * radius * 1.3, -radius * 0.55)
      context.lineTo(side * radius * 1.6, -radius * 0.4)
      context.stroke()
    }
  }

  function drawButtons(context, radius) {
    context.fillStyle = '#39406b'
    for (const y of [-0.15, 0.3]) {
      context.beginPath()
      context.arc(0, radius * y, radius * 0.09, 0, Math.PI * 2)
      context.fill()
    }
  }

  function drawFace(context, radius) {
    // 목도리
    context.fillStyle = '#d8434e'
    context.beginPath()
    context.ellipse(0, radius * 0.82, radius * 0.86, radius * 0.26, 0, 0, Math.PI * 2)
    context.fill()
    context.fillStyle = '#b9313d'
    context.beginPath()
    context.roundRect(radius * 0.3, radius * 0.85, radius * 0.36, radius * 0.8, radius * 0.1)
    context.fill()
    // 눈, 볼, 당근 코, 입
    context.fillStyle = '#2a2f55'
    for (const side of [-1, 1]) {
      context.beginPath()
      context.arc(side * radius * 0.34, -radius * 0.18, radius * 0.11, 0, Math.PI * 2)
      context.fill()
    }
    context.fillStyle = '#ff9db066'
    for (const side of [-1, 1]) {
      context.beginPath()
      context.arc(side * radius * 0.56, radius * 0.14, radius * 0.16, 0, Math.PI * 2)
      context.fill()
    }
    context.fillStyle = '#f58a3c'
    context.beginPath()
    context.moveTo(-radius * 0.06, -radius * 0.06)
    context.lineTo(radius * 0.5, radius * 0.1)
    context.lineTo(-radius * 0.06, radius * 0.16)
    context.closePath()
    context.fill()
    context.strokeStyle = '#2a2f55'
    context.lineWidth = Math.max(1, radius * 0.07)
    context.beginPath()
    context.arc(0, radius * 0.2, radius * 0.3, 0.5, Math.PI - 0.9)
    context.stroke()
  }

  function draw(context) {
    context.save()
    for (const ball of balls) {
      if (isHidden(ball)) continue
      const child = childOf(ball)
      const { radius } = ball
      const isHead = ball.under && !child
      const isBody = child && !childOf(child)
      // 눈사람이 완성되는 순간 머리가 통통 튄다.
      const bounce = ball.pop > 0 ? Math.sin(ball.pop * Math.PI * 3) * 0.16 * ball.pop : 0
      context.save()
      context.globalAlpha = 1
      context.translate(ball.x, ball.y)
      context.scale(1 + bounce, 1 - bounce)
      if (isBody) drawArms(context, radius)
      drawBall(context, ball)
      if (isBody) drawButtons(context, radius)
      if (isHead) drawFace(context, radius)
      context.restore()
    }
    context.fillStyle = '#fff'
    for (const spark of sparks) {
      context.globalAlpha = Math.min(1, spark.life * 2.5)
      context.beginPath()
      context.arc(spark.x, spark.y, spark.radius, 0, Math.PI * 2)
      context.fill()
    }
    context.restore()
  }

  return {
    update,
    draw,
    // 목록 → 상세처럼 같은 자리에 카드가 바뀌면 그 위의 눈덩이도 새 카드로 옮긴다.
    movePile(from, to) {
      balls.forEach((ball) => { if (ball.pile === from) ball.pile = to })
    },
    destroy() {
      listeners.forEach(([type, listener]) => window.removeEventListener(type, listener, options))
      setCursor(null)
    },
  }
}
