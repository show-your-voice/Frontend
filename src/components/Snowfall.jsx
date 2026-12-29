import { useEffect, useRef } from 'react'
import styled, { createGlobalStyle } from 'styled-components'
import { createSnowballs, SNOW_CURSOR } from './snowballs.js'
import { createPile, SNOW_SURFACE } from './snowPile.js'

const AREA_PER_FLAKE = 4500 // 화면 넓이(px²) 이만큼마다 눈송이 하나
const MAX_FLAKES = 420
const LANDING_RATIO = 0.6 // 카드 위에 내려앉는 눈의 비율. 나머지는 카드 앞을 지나간다.
const SCAN_INTERVAL = 200 // 화면에서 눈이 쌓일 카드를 다시 찾는 간격(ms)

// 화면 맨 위를 덮지만 클릭·입력은 그대로 아래로 통과한다.
// 글래스 패널 뒤에 두면 backdrop-filter가 매 프레임 다시 계산돼 느려지므로 패널 앞에 둔다.
const Canvas = styled.canvas`
  position: fixed;
  z-index: 100;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
`

// 눈덩이를 집을 수 있을 때와 들고 있을 때의 커서.
const SnowCursor = createGlobalStyle`
  html[${SNOW_CURSOR}='grab'], html[${SNOW_CURSOR}='grab'] * { cursor: grab !important; }
  html[${SNOW_CURSOR}='grabbing'], html[${SNOW_CURSOR}='grabbing'] * { cursor: grabbing !important; }
`

// depth가 1에 가까울수록 가까운 눈이라 크고, 빠르고, 진하다. 제곱해서 작은 눈이 더 많게 한다.
function createFlake(width, height) {
  const depth = Math.random() ** 2
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    radius: 1 + depth * 3.2,
    speed: 45 + depth * 110,
    drift: 8 + Math.random() * 18,
    sway: 10 + Math.random() * 22,
    phase: Math.random() * Math.PI * 2,
    opacity: 0.5 + depth * 0.4,
    lands: Math.random() < LANDING_RATIO,
  }
}

function startSnow(canvas) {
  const context = canvas.getContext('2d')
  let width = 0
  let height = 0
  let flakes = []
  let frame = 0
  let previous = 0
  let piles = []
  let lastScan = -Infinity
  const snowballs = createSnowballs(() => piles)

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    width = window.innerWidth
    height = window.innerHeight
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    context.fillStyle = '#fff'
    const count = Math.min(MAX_FLAKES, Math.round((width * height) / AREA_PER_FLAKE))
    flakes = Array.from({ length: count }, (_, index) => flakes[index] ?? createFlake(width, height))
  }

  function scanSurfaces() {
    const elements = [...document.querySelectorAll(`[${SNOW_SURFACE}]`)]
    const removed = piles.filter((pile) => !elements.includes(pile.element))
    piles = elements.map((element) => {
      const existing = piles.find((pile) => pile.element === element)
      if (existing) return existing
      const pile = createPile(element)
      const inherited = removed.find((old) => pile.inherit(old))
      if (inherited) snowballs.movePile(inherited, pile)
      return pile
    })
  }

  function draw(now) {
    // 다른 탭에 갔다 오면 간격이 길어지므로 한 번에 움직이는 양을 제한한다.
    const seconds = previous ? Math.min((now - previous) / 1000, 0.05) : 0
    previous = now
    context.clearRect(0, 0, width, height)

    // 카드가 다른 카드로 바뀌면 기다리지 않고 바로 다시 찾는다.
    const scan = now - lastScan > SCAN_INTERVAL || piles.some((pile) => !pile.element.isConnected)
    if (scan) {
      lastScan = now
      scanSurfaces()
    }
    for (const pile of piles) {
      pile.measure()
      if (scan) pile.checkCover()
      pile.settle(seconds)
      pile.draw(context, height)
    }
    snowballs.update(seconds, height)
    snowballs.draw(context)
    context.fillStyle = '#fff'

    for (const flake of flakes) {
      const previousY = flake.y
      flake.y += flake.speed * seconds
      flake.x += (flake.drift + Math.sin(now / 1000 + flake.phase) * flake.sway) * seconds
      const landed = flake.lands && piles.some((pile) => pile.catchFlake(flake.x, previousY, flake.y, flake.radius))
      if (landed || flake.y > height + flake.radius) {
        flake.y = -flake.radius
        flake.x = Math.random() * width
      }
      if (flake.x > width + flake.radius) flake.x = -flake.radius
      context.globalAlpha = flake.opacity
      context.beginPath()
      context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2)
      context.fill()
    }
    frame = requestAnimationFrame(draw)
  }

  resize()
  window.addEventListener('resize', resize)
  frame = requestAnimationFrame(draw)

  return () => {
    window.removeEventListener('resize', resize)
    cancelAnimationFrame(frame)
    snowballs.destroy()
    context.clearRect(0, 0, width, height)
  }
}

// 모든 화면에 내리는 눈. data-snow-surface를 단 카드 윗면에는 쌓이고, 쌓인 눈으로 눈사람을 만들 수 있다. 동작 줄이기를 켠 사용자에게는 보여주지 않는다.
export default function Snowfall() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let stop

    function update() {
      stop?.()
      stop = reducedMotion.matches ? undefined : startSnow(canvasRef.current)
    }

    update()
    reducedMotion.addEventListener('change', update)
    return () => {
      reducedMotion.removeEventListener('change', update)
      stop?.()
    }
  }, [])

  return (
    <>
      <SnowCursor />
      <Canvas ref={canvasRef} aria-hidden="true" />
    </>
  )
}
