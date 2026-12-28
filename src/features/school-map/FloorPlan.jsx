import { useEffect, useRef, useState } from 'react'
import styled from 'styled-components'
import { rdText } from '../../styles/theme.js'
import { placePill } from './mapStyles.js'
import PlaceDropdown from './PlaceDropdown.jsx'
import CreativeFloorPlan from './CreativeFloorPlan.jsx'
import { getPreviewFloorPlan } from './floorPlanRooms.js'
import { buildingFloorPattern } from './schoolMapPreviewData.js'
import sparkle from '../../assets/redesign/map/sparkle.svg'
import minusIcon from '../../assets/redesign/map/icon-minus.svg'
import plusIcon from '../../assets/redesign/map/icon-plus.svg'

const MapArea = styled.section`
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  font-family: ${({ theme }) => theme.rd.font.family};
`

const MapHeader = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.rd.space.xs};
  min-height: 48px;
  margin-bottom: ${({ theme }) => theme.rd.space.md};

  @media (max-width: 720px) { flex-wrap: wrap; }
`

// 화면 제목은 시안에 보이지 않지만 스크린 리더용으로 남긴다.
const VisuallyHidden = styled.h1`
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`

const Chip = styled.button`
  ${placePill}

  &:disabled { opacity: 0.5; cursor: default; }
`

const PlanViewport = styled.div.attrs({ 'data-snow-surface': '' })`
  position: relative;
  display: flex;
  flex: 1;
  min-height: ${({ $management }) => $management ? '300px' : '0'};
  overflow: hidden;
  border: 1.5px solid ${({ theme }) => theme.rd.color.borderGlass};
  border-radius: ${({ theme }) => theme.rd.radius.xl};
  background: ${({ theme }) => theme.rd.gradient.mapCard};
  box-shadow: ${({ theme }) => theme.rd.shadow.panel}, ${({ theme }) => theme.rd.shadow.highlight};
  backdrop-filter: blur(10px);
`

const PlanFrame = styled.div`
  position: relative;
  z-index: 1;
  flex: 1;
  width: 100%;
  min-height: 0;
  overflow: auto;

  @media (max-width: 980px) {
    min-height: ${({ $hasFloorPlan, $management }) => $hasFloorPlan && !$management ? 'max(264px, calc(100dvh - 216px))' : '280px'};
  }
`

const EmptyPlan = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 172px;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.rd.space.sm};
  padding: ${({ theme }) => theme.rd.space.lg};
  color: ${({ theme }) => theme.rd.color.textSecondary};
  ${rdText('b2Medium')}
  text-align: center;
`

// 평면도 오른쪽 아래 크기 조절바: 흰 알약 안에 원형 −/+ 버튼과 현재 배율.
const ZoomControls = styled.div`
  position: absolute;
  z-index: 1;
  inset-inline-end: ${({ theme }) => theme.rd.space.lg};
  inset-block-end: 24px;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px;
  border-radius: ${({ theme }) => theme.rd.radius.full};
  background: ${({ theme }) => theme.rd.color.glassStrong};
  box-shadow: 0 4px 12px #1a1a661a;

  /* 좁은 화면에서는 범례와 겹치지 않게 범례 위로 올린다. */
  @media (max-width: 600px) {
    inset-inline-end: ${({ theme }) => theme.rd.space.sm};
    inset-block-end: 60px;
  }
`

const ZoomButton = styled.button`
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: ${({ theme }) => theme.rd.color.pin.low};
  cursor: pointer;

  img { width: 16px; height: 16px; }
  &:hover:not(:disabled) { background: ${({ theme }) => theme.rd.color.borderStrong}; }
  &:disabled { opacity: 0.4; cursor: default; }
  &:focus-visible { outline: 2px solid ${({ theme }) => theme.rd.color.borderFocus}; outline-offset: 2px; }
`

const ZoomValue = styled.button`
  min-width: 48px;
  padding: 0 4px;
  border: 0;
  background: transparent;
  color: ${({ theme }) => theme.rd.color.textPrimary};
  ${rdText('b2Medium')}
  font-variant-numeric: tabular-nums;
  cursor: pointer;

  &:focus-visible { outline: 2px solid ${({ theme }) => theme.rd.color.borderFocus}; outline-offset: 2px; border-radius: 4px; }
`

// 지도 카드 위쪽 양옆의 반짝이 장식
const Sparkle = styled.img`
  position: absolute;
  z-index: 0;
  top: 22%;
  width: ${({ $size }) => $size}px;
  height: ${({ $size }) => $size}px;
  pointer-events: none;
  ${({ $side }) => $side === 'left' ? 'left: 4%;' : 'right: 4%; top: calc(22% - 12px);'}
`

const Legend = styled.p`
  position: absolute;
  z-index: 1;
  inset-inline-start: ${({ theme }) => theme.rd.space.lg};
  inset-block-end: 28px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.rd.space.sm};
  margin: 0;
  padding: ${({ theme }) => theme.rd.space.xs} ${({ theme }) => theme.rd.space.md};
  border-radius: ${({ theme }) => theme.rd.radius.full};
  background: ${({ theme }) => theme.rd.color.glassStrong};
  color: ${({ theme }) => theme.rd.color.textPrimary};
  ${rdText('c1Medium')}
  pointer-events: none;

  @media (max-width: 600px) {
    inset-inline-start: ${({ theme }) => theme.rd.space.sm};
    inset-block-end: ${({ theme }) => theme.rd.space.sm};
  }
`

const LegendItem = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;

  &::before {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: ${({ theme, $level }) => theme.rd.color.pin[$level]};
    content: '';
  }
`

const zoomStep = 25
const minZoom = zoomStep
const maxZoom = 200

function clampZoom(value) {
  return Math.min(maxZoom, Math.max(minZoom, value))
}

export default function FloorPlan({
  floorPlaces, quickPlaces, selectedPlaceId, selectedRoom, roomCounts, onPlaceChange, onRoomSelect, onPinSelect,
  usePreview, floorResult, placesLoading, placesError, onRetryPlaces, onRetryFloor, roomIdsByName, roomCountsByName,
  management, onRoomEdit, renderRoomEditor,
}) {
  const frameRef = useRef(null)
  const places = [...floorPlaces, ...quickPlaces]
  const selectedPlace = places.find((place) => place.id === selectedPlaceId) ?? places[0]
  const [, building, floor] = buildingFloorPattern.exec(selectedPlace?.name ?? '') ?? []
  const isFloor = Boolean(building || (selectedPlace?.gridRows != null && selectedPlace?.gridCols != null))
  const defaultZoom = 100
  const [zoomBuilding, setZoomBuilding] = useState(building)
  const [zoom, setZoom] = useState(defaultZoom)
  if (zoomBuilding !== building) {
    setZoomBuilding(building)
    setZoom(defaultZoom)
  }
  const liveData = floorResult?.data
  const livePlanValid = Number.isInteger(liveData?.gridCols) && liveData.gridCols > 0 &&
    Number.isInteger(liveData?.gridRows) && liveData.gridRows > 0 && Array.isArray(liveData.rooms) &&
    liveData.rooms.every((room) => room?.id != null && typeof room.name === 'string' && Array.isArray(room.cells))
  const fallback = !management && !usePreview && floorResult && (floorResult.error || liveData == null || (isFloor && !livePlanValid))
  const data = usePreview || fallback ? getPreviewFloorPlan(selectedPlaceId, building, floor) : floorResult?.data
  const validPlan = Number.isInteger(data?.gridCols) && data.gridCols > 0 &&
    Number.isInteger(data.gridRows) && data.gridRows > 0 && Array.isArray(data.rooms) &&
    data.rooms.every((room) => room?.id != null && typeof room.name === 'string' && Array.isArray(room.cells))
  const hasFloorPlan = validPlan
  const title = building === '창의관' ? `${floor}층` : selectedPlace?.name
  const expectsPlan = !usePreview && (isFloor || (management && selectedPlace))
  const noGrid = data?.gridRows === null && data?.gridCols === null
  let emptyMessage = selectedPlace ? '표시할 평면도가 없습니다.' : '조회할 장소가 없습니다.'
  let retry
  if (placesLoading) {
    emptyMessage = '장소 목록을 불러오는 중입니다.'
  } else if (placesError) {
    emptyMessage = placesError
    retry = onRetryPlaces
  } else if (expectsPlan && !floorResult) {
    emptyMessage = '평면도를 불러오는 중입니다.'
  } else if (expectsPlan && !validPlan && !noGrid) {
    emptyMessage = floorResult?.error ?? '평면도를 불러오지 못했습니다.'
    retry = onRetryFloor
  }

  useEffect(() => {
    const frame = frameRef.current
    if (!frame || !hasFloorPlan || management) return

    function zoomWithWheel(event) {
      if (event.deltaY === 0 || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return

      event.preventDefault()
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? frame.clientHeight : 1
      const factor = Math.exp(-event.deltaY * unit * 0.0015)
      setZoom((value) => clampZoom(value * factor))
    }

    frame.addEventListener('wheel', zoomWithWheel, { passive: false })
    return () => frame.removeEventListener('wheel', zoomWithWheel)
  }, [hasFloorPlan, management])

  const zoomLabel = Math.round(zoom)
  const zoomOut = () => setZoom((value) => clampZoom((Math.ceil(Math.round(value) / zoomStep) - 1) * zoomStep))
  const zoomIn = () => setZoom((value) => clampZoom((Math.floor(Math.round(value) / zoomStep) + 1) * zoomStep))

  return (
    <MapArea $hasFloorPlan={hasFloorPlan} $management={management}>
      <MapHeader>
        <VisuallyHidden>{management ? '교내 지도 커스텀' : '교내 지도'}</VisuallyHidden>
        {floorPlaces.length > 0 && <PlaceDropdown places={floorPlaces} selectedPlaceId={selectedPlaceId} onSelect={onPlaceChange} />}
        {quickPlaces.map((place) => <Chip key={place.id} type="button" $selected={place.id === selectedPlaceId} aria-pressed={place.id === selectedPlaceId} onClick={() => onPlaceChange(place.id)}>{place.name}</Chip>)}
      </MapHeader>
      <PlanViewport ref={frameRef} $management={management}>
        {hasFloorPlan && (
          <>
            <Sparkle src={sparkle} alt="" $side="left" $size={18} />
            <Sparkle src={sparkle} alt="" $side="right" $size={24} />
          </>
        )}
        <PlanFrame $hasFloorPlan={hasFloorPlan} $management={management} aria-label={`${selectedPlace?.name ?? '선택한 장소'} 평면도`}>
          {hasFloorPlan ? (
            <CreativeFloorPlan
              title={title}
              grid={data}
              splitSupportRoom={building === '창의관' && floor === '1'}
              zoom={zoom}
              roomCounts={fallback ? new Map(data.rooms.map((room) => [room.id, roomCountsByName.get(room.name) ?? 0])) : roomCounts}
              selectedRoom={fallback ? null : selectedRoom}
              onRoomSelect={fallback ? (_, name) => onRoomSelect(roomIdsByName.get(name), name) : onRoomSelect}
              onRoomEdit={onRoomEdit}
              onPinSelect={onPinSelect}
              roomIdsByName={fallback ? roomIdsByName : undefined}
              renderRoomEditor={renderRoomEditor}
              enlarge={management && building === '창의관'}
            />
          ) : (
            <EmptyPlan>
              <span role="status">{emptyMessage}</span>
              {retry && <Chip type="button" onClick={retry}>다시 시도</Chip>}
            </EmptyPlan>
          )}
        </PlanFrame>
        {hasFloorPlan && !management && (
          <ZoomControls role="group" aria-label="평면도 확대 및 축소">
            <ZoomButton type="button" aria-label="축소" disabled={zoom === minZoom} onClick={zoomOut}><img src={minusIcon} alt="" width="16" height="16" /></ZoomButton>
            <ZoomValue type="button" aria-label={`현재 ${zoomLabel}%, 기본 크기로 되돌리기`} onClick={() => setZoom(defaultZoom)}>{zoomLabel}%</ZoomValue>
            <ZoomButton type="button" aria-label="확대" disabled={zoom === maxZoom} onClick={zoomIn}><img src={plusIcon} alt="" width="16" height="16" /></ZoomButton>
          </ZoomControls>
        )}
        <Legend><LegendItem $level="low">1~2건</LegendItem><LegendItem $level="mid">3~4건</LegendItem><LegendItem $level="high">5건 이상</LegendItem></Legend>
      </PlanViewport>
    </MapArea>
  )
}
