import { useEffect, useRef, useState } from 'react'
import { Viewer } from '@photo-sphere-viewer/core'
import '@photo-sphere-viewer/core/index.css'
import styled from 'styled-components'
import { ApiError, apiUrl, request } from '../../api/client.js'
import cameraIcon from '../../assets/redesign/map/icon-camera.svg'
import chevronLeftIcon from '../../assets/redesign/map/icon-chevron-left.svg'
import closeIcon from '../../assets/redesign/map/icon-close.svg'
import Button from '../../components/Button.jsx'
import { rdText } from '../../styles/theme.js'
import MapIcon from './MapIcon.jsx'

// 로드뷰 보기(R-04-2). 헤더 아래 전체를 글래스 카드로 채우고 그 위에 머리말·닫기·신고 바를 띄운다.
const Page = styled.section`
  display: flex;
  min-height: 0;
  height: calc(100dvh - ${({ theme }) => theme.rd.layout.headerHeight});
  flex: 1;
  padding: ${({ theme }) => theme.rd.space.md} ${({ theme }) => theme.rd.space.lg} ${({ theme }) => theme.rd.space.lg};
  font-family: ${({ theme }) => theme.rd.font.family};
  color: ${({ theme }) => theme.rd.color.textPrimary};

  @media (max-width: 600px) { padding: ${({ theme }) => theme.rd.space.sm}; }
`

const ViewerPanel = styled.section`
  position: relative;
  flex: 1;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  border: 1.5px solid ${({ theme }) => theme.rd.color.borderGlass};
  border-radius: ${({ theme }) => theme.rd.radius.xl};
  background: ${({ theme }) => theme.rd.gradient.mapCard};
  box-shadow: ${({ theme }) => theme.rd.shadow.panel}, ${({ theme }) => theme.rd.shadow.highlight};
  backdrop-filter: blur(10px);

  .psv-container { position: absolute; inset: 0; }
`

const ViewerMount = styled.div`
  position: absolute;
  inset: 0;
  touch-action: none;
  user-select: none;

  .psv-container { cursor: grab; }
  .psv-container:active { cursor: grabbing; }
`

const glassFloat = ({ theme }) => `
  position: absolute;
  z-index: 2;
  border: 1px solid #ffffffcc;
  background: ${theme.rd.color.glassStrong};
  box-shadow: ${theme.rd.shadow.panel}, ${theme.rd.shadow.highlight};
  backdrop-filter: blur(10px);
`

const RoadHeader = styled.header`
  ${glassFloat}
  top: ${({ theme }) => theme.rd.space.lg};
  left: ${({ theme }) => theme.rd.space.lg};
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.rd.space.md};
  max-width: calc(100% - 116px);
  padding: 15px 28px 15px 15px;
  border-radius: ${({ theme }) => theme.rd.radius.xl};

  h2 { margin: 0; ${rdText('h3')} overflow-wrap: anywhere; }
  p { margin: 2px 0 0; color: ${({ theme }) => theme.rd.color.textSecondary}; ${rdText('c1')} }

  @media (max-width: 600px) {
    top: ${({ theme }) => theme.rd.space.sm};
    left: ${({ theme }) => theme.rd.space.sm};
    gap: ${({ theme }) => theme.rd.space.xs};
    max-width: calc(100% - 80px);
    padding: 8px 16px 8px 8px;
    h2 { ${rdText('b1Medium')} }
  }
`

const IconButton = styled.button`
  display: grid;
  flex: 0 0 auto;
  place-items: center;
  width: 36px;
  height: 36px;
  padding: 0;
  border: 0;
  border-radius: ${({ theme }) => theme.rd.radius.full};
  background: transparent;
  color: ${({ theme }) => theme.rd.color.textPrimary};
  cursor: pointer;

  &:hover { background: ${({ theme }) => theme.rd.color.brandSoft}; }
  &:focus-visible { outline: 2px solid ${({ theme }) => theme.rd.color.borderFocus}; outline-offset: 2px; }
`

const CloseButton = styled(IconButton)`
  ${glassFloat}
  top: ${({ theme }) => theme.rd.space.lg};
  right: ${({ theme }) => theme.rd.space.lg};
  width: 44px;
  height: 44px;

  &:hover { background: ${({ theme }) => theme.rd.color.solid}; }

  @media (max-width: 600px) {
    top: ${({ theme }) => theme.rd.space.sm};
    right: ${({ theme }) => theme.rd.space.sm};
  }
`

const EmptyState = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.rd.space.sm};
  padding: ${({ theme }) => theme.rd.space.lg};
  color: ${({ theme }) => theme.rd.color.textSecondary};
  text-align: center;
  pointer-events: none;

  p { margin: 0; ${rdText('b2')} }
`

const ReportBar = styled.div`
  ${glassFloat}
  bottom: ${({ theme }) => theme.rd.space.lg};
  left: 50%;
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.rd.space.lg};
  max-width: calc(100% - 48px);
  padding: 10px 12px 10px 28px;
  border-radius: ${({ theme }) => theme.rd.radius.full};
  transform: translateX(-50%);

  p { margin: 0; color: ${({ theme }) => theme.rd.color.textPrimary}; ${rdText('b2')} }

  @media (max-width: 600px) {
    right: ${({ theme }) => theme.rd.space.sm};
    bottom: ${({ theme }) => theme.rd.space.sm};
    left: ${({ theme }) => theme.rd.space.sm};
    max-width: none;
    justify-content: space-between;
    gap: 10px;
    padding: 8px 8px 8px 16px;
    transform: none;

    p { ${rdText('c1')} }
  }
`

const ReportButton = styled(Button)`
  min-width: 167px;
  min-height: 40px;
  padding: 0 20px;
  ${rdText('b2Medium')}

  @media (max-width: 600px) {
    min-width: 0;
    padding-inline: 14px;
  }
`

function resolveImageUrl(imageUrl) {
  if (typeof imageUrl !== 'string' || !imageUrl.trim()) return ''
  const value = imageUrl.trim()
  if (/^https?:\/\//i.test(value)) return value
  return apiUrl(value.startsWith('/') ? value : `/${value}`)
}

function queueRotation(pending, viewerRef, deltaYaw, deltaPitch) {
  pending.yaw += deltaYaw
  pending.pitch += deltaPitch
  if (pending.frame !== null) return

  pending.frame = requestAnimationFrame(() => {
    const { yaw: queuedYaw, pitch: queuedPitch } = pending
    pending.frame = null
    pending.yaw = 0
    pending.pitch = 0

    const viewer = viewerRef.current
    if (!viewer || (!queuedYaw && !queuedPitch)) return
    const { yaw, pitch } = viewer.getPosition()
    viewer.rotate({ yaw: yaw + queuedYaw, pitch: pitch + queuedPitch })
  })
}

export default function RoomRoadviewPage({ room, roomId, placeName, onExit, onReport }) {
  const containerRef = useRef(null)
  const viewerRef = useRef(null)
  const dragRef = useRef(null)
  const pendingRotationRef = useRef({ frame: null, yaw: 0, pitch: 0 })
  const [result, setResult] = useState(null)
  const [imageState, setImageState] = useState('loading')
  const panoramaUrl = resolveImageUrl(result?.data?.imageUrl)
  const roomName = result?.data?.roomName ?? room.name
  const loadState = roomId == null ? 'missing' : !result ? 'loading' :
    result.error ? 'requestFailed' : panoramaUrl ? imageState : 'missing'

  useEffect(() => {
    if (roomId == null) return
    let active = true
    request(`/api/rooms/${roomId}/roadview`).then((data) => {
      if (data?.roomId !== roomId || typeof data.roomName !== 'string' ||
        (data.imageUrl !== null && typeof data.imageUrl !== 'string')) {
        throw new Error('Invalid room roadview response')
      }
      if (active) setResult({ data })
    }).catch((error) => {
      if (!active) return
      let message = '로드뷰 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.'
      if (error instanceof ApiError && error.status === 401) message = '로그인이 만료됐습니다. 다시 로그인해 주세요.'
      if (error instanceof ApiError && error.status === 404) message = '선택한 실을 찾을 수 없습니다.'
      setResult({ error: message })
    })
    return () => { active = false }
  }, [roomId])

  useEffect(() => {
    const container = containerRef.current
    if (!container || !panoramaUrl) return undefined

    const pending = pendingRotationRef.current
    let active = true
    let ready = false
    let viewer
    const markFailed = () => { if (active) setImageState('failed') }

    function panWithWheel(event) {
      if (!ready || event.ctrlKey || (!event.deltaX && !event.deltaY)) return
      event.preventDefault()
      event.stopPropagation()
      const width = Math.max(1, container.clientWidth)
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? width : 1
      const sensitivity = Math.PI * unit / width
      queueRotation(pending, viewerRef, event.deltaX * sensitivity, -event.deltaY * sensitivity)
    }

    try {
      viewer = new Viewer({
        container,
        navbar: false,
        mousemove: true,
        moveSpeed: 1.35,
        moveInertia: false,
        touchmoveTwoFingers: false,
        withCredentials: (url) => new URL(url, window.location.href).origin === new URL(apiUrl('/'), window.location.href).origin,
        lang: {
          loading: '로드뷰 이미지를 불러오는 중입니다.',
          loadError: '로드뷰 이미지를 불러오지 못했습니다.',
          webglError: '이 브라우저에서는 360도 로드뷰를 표시할 수 없습니다.',
          twoFingers: '두 손가락으로 화면을 움직여 주세요.',
        },
      })
      viewerRef.current = viewer
      container.addEventListener('wheel', panWithWheel, { capture: true, passive: false })
      viewer.setPanorama(panoramaUrl).then((loaded) => {
        ready = loaded
        if (active) setImageState(loaded ? 'loaded' : 'failed')
      }).catch(markFailed)
    } catch {
      markFailed()
    }

    return () => {
      active = false
      container.removeEventListener('wheel', panWithWheel, true)
      if (pending.frame !== null) cancelAnimationFrame(pending.frame)
      pending.frame = null
      pending.yaw = 0
      pending.pitch = 0
      dragRef.current = null
      viewerRef.current = null
      viewer?.destroy()
    }
  }, [panoramaUrl])

  function startDrag(event) {
    if (loadState !== 'loaded' || event.pointerType === 'touch' || event.button !== 0) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      sensitivity: Math.PI / Math.max(1, event.currentTarget.clientWidth),
    }
  }

  function moveDrag(event) {
    const drag = dragRef.current
    if (drag?.id !== event.pointerId) return
    queueRotation(
      pendingRotationRef.current,
      viewerRef,
      (drag.x - event.clientX) * drag.sensitivity,
      (event.clientY - drag.y) * drag.sensitivity,
    )
    drag.x = event.clientX
    drag.y = event.clientY
  }

  function endDrag(event) {
    if (dragRef.current?.id === event.pointerId) dragRef.current = null
  }

  const stateMessage = {
    loading: '로드뷰 이미지를 불러오는 중입니다.',
    missing: '이 실에는 등록된 로드뷰 이미지가 없습니다.',
    requestFailed: result?.error,
    failed: '로드뷰 이미지를 표시하지 못했습니다. 잠시 후 다시 시도해 주세요.',
  }[loadState]

  return (
    <Page aria-label={`${roomName} 로드뷰`}>
      <ViewerPanel>
        {panoramaUrl && (
          <ViewerMount
            ref={containerRef}
            aria-label={`${roomName} 360도 로드뷰`}
            onPointerDown={startDrag}
            onPointerMove={moveDrag}
            onLostPointerCapture={endDrag}
          />
        )}
        <RoadHeader>
          <IconButton type="button" aria-label="지도로 돌아가기" onClick={onExit}><MapIcon $src={chevronLeftIcon} $size={24} /></IconButton>
          <div>
            <h2>{roomName} 로드뷰</h2>
            {placeName && <p>{placeName}</p>}
          </div>
        </RoadHeader>
        <CloseButton type="button" aria-label="로드뷰 나가기" onClick={onExit}><MapIcon $src={closeIcon} $size={22} /></CloseButton>
        {stateMessage && (
          <EmptyState role={loadState === 'failed' || loadState === 'requestFailed' ? 'alert' : 'status'}>
            <MapIcon $src={cameraIcon} $size={48} />
            <p>{stateMessage}</p>
          </EmptyState>
        )}
        <ReportBar>
          <p>사진에서 불편한 곳을 확인했다면 바로 신고할 수 있어요.</p>
          <ReportButton fullWidth={false} onClick={onReport}>불편 신고하기</ReportButton>
        </ReportBar>
      </ViewerPanel>
    </Page>
  )
}
