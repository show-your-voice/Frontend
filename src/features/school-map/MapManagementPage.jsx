import { useCallback, useEffect, useId, useState } from 'react'
import styled from 'styled-components'
import { ApiError, request } from '../../api/client.js'
import Button from '../../components/Button.jsx'
import checkIcon from '../../assets/redesign/map/icon-check.svg'
import closeIcon from '../../assets/redesign/map/icon-close.svg'
import editIcon from '../../assets/redesign/map/icon-edit.svg'
import pinIcon from '../../assets/redesign/map/icon-pin.svg'
import searchIcon from '../../assets/redesign/map/icon-search.svg'
import { rdText } from '../../styles/theme.js'
import FloorPlan from './FloorPlan.jsx'
import MapIcon from './MapIcon.jsx'
import { splitPlacesByDisplayType } from './schoolMapPreviewData.js'

// 지도 커스텀(R-10). 왼쪽은 사용자 지도와 같은 지도 카드, 오른쪽은 실 목록 패널.
const Page = styled.main`
  display: grid;
  grid-template-columns: minmax(0, 1fr) 420px;
  gap: 20px;
  height: calc(100dvh - ${({ theme }) => theme.rd.layout.headerHeight});
  padding: ${({ theme }) => theme.rd.space.lg} ${({ theme }) => theme.rd.layout.pageInset} ${({ theme }) => theme.rd.space.md};
  overflow: hidden;
  color: ${({ theme }) => theme.rd.color.textPrimary};
  font-family: ${({ theme }) => theme.rd.font.family};

  @media (max-width: 1200px) { padding-inline: ${({ theme }) => theme.rd.space.lg}; }
  @media (max-width: 980px) { height: auto; min-height: calc(100dvh - ${({ theme }) => theme.rd.layout.headerHeight}); grid-template-columns: 1fr; overflow: visible; }
  @media (max-width: 600px) { padding: ${({ theme }) => theme.rd.space.sm}; }
`

const MapActions = styled.div`
  position: absolute;
  z-index: 2;
  inset-block-start: ${({ theme }) => theme.rd.space.md};
  inset-inline-end: ${({ theme }) => theme.rd.space.md};
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  align-items: center;
  gap: ${({ theme }) => theme.rd.space.xs};

  [role='alert'] {
    padding: 4px 12px;
    border-radius: ${({ theme }) => theme.rd.radius.full};
    background: ${({ theme }) => theme.rd.color.dangerSoft};
    color: ${({ theme }) => theme.rd.color.danger};
    ${rdText('c1Medium')}
  }
`

const SidePanel = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.rd.space.md};
  box-sizing: border-box;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  padding: 36px ${({ theme }) => theme.rd.space.lg} ${({ theme }) => theme.rd.space.lg};
  border: 1.5px solid ${({ theme }) => theme.rd.color.borderGlass};
  border-radius: ${({ theme }) => theme.rd.radius.xl};
  background: ${({ theme }) => theme.rd.gradient.sidePanel};
  box-shadow: 0 12px 16px #1a1a6624, ${({ theme }) => theme.rd.shadow.highlight};
  backdrop-filter: blur(10px);

  h2 {
    display: flex;
    gap: ${({ theme }) => theme.rd.space.xs};
    margin: 0;
    ${rdText('h3')}
  }
  h2 span { color: #24248c; }

  @media (max-width: 600px) { padding: ${({ theme }) => theme.rd.space.lg} ${({ theme }) => theme.rd.space.md}; border-radius: ${({ theme }) => theme.rd.radius.md}; }
`

const SearchField = styled.label`
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: ${({ theme }) => theme.rd.space.xs};
  height: 44px;
  padding: 0 ${({ theme }) => theme.rd.space.md};
  border: 1px solid ${({ theme }) => theme.rd.color.border};
  border-radius: 12px;
  background: ${({ theme }) => theme.rd.color.input};
  color: ${({ theme }) => theme.rd.color.textSecondary};

  input {
    flex: 1;
    min-width: 0;
    padding: 0;
    border: 0;
    outline: none;
    background: transparent;
    color: ${({ theme }) => theme.rd.color.textPrimary};
    font: inherit;
    ${rdText('b2')}
  }
  input::placeholder { color: ${({ theme }) => theme.rd.color.textSecondary}; }

  &:focus-within { border-color: ${({ theme }) => theme.rd.color.borderFocus}; }
`

// 머리말과 검색칸은 고정하고 실 목록만 스크롤한다.
const RoomList = styled.ul`
  display: grid;
  flex: 1;
  align-content: start;
  gap: 4px;
  min-height: 0;
  margin: 0 -4px;
  padding: 0 4px 4px;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: #8f94f766 transparent;
  list-style: none;

  @media (max-width: 980px) { max-height: 60dvh; }
`

const roomRow = ({ theme }) => `
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  box-sizing: border-box;
  width: 100%;
  border: 1px solid ${theme.rd.color.border};
  border-radius: 12px;
  background: ${theme.rd.color.solid};
  color: ${theme.rd.color.textPrimary};
  font: inherit;
  ${rdText('b2')}
  text-align: left;
`

const RoomButton = styled.button`
  ${roomRow}
  height: 46px;
  padding: 0 12px;
  cursor: pointer;

  > span:nth-child(2) { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  > :first-child { color: ${({ theme }) => theme.rd.color.brand}; }
  > :last-child { color: ${({ theme }) => theme.rd.color.textSecondary}; }

  &:hover { border-color: ${({ theme }) => theme.rd.color.borderStrong}; }
  &:focus-visible { outline: 2px solid ${({ theme }) => theme.rd.color.borderFocus}; outline-offset: 2px; }
  &:disabled { cursor: default; }
`

// 목록에서 이름을 고치는 중인 실(R-10-1 Room Row · Editing).
const RoomEditRow = styled.form`
  ${roomRow}
  height: 52px;
  padding: 0 8px 0 13px;
  border-color: ${({ theme }) => theme.rd.color.brand};

  &::before {
    position: absolute;
    top: 12px;
    bottom: 12px;
    left: 0;
    width: 3px;
    border-radius: 999px;
    background: ${({ theme }) => theme.rd.color.brand};
    content: '';
  }

  > :first-child { color: ${({ theme }) => theme.rd.color.brand}; }

  input {
    flex: 1;
    min-width: 0;
    height: 36px;
    padding: 0 13px;
    border: 1px solid ${({ theme }) => theme.rd.color.borderFocus};
    border-radius: 10px;
    outline: none;
    background: ${({ theme }) => theme.rd.color.input};
    color: inherit;
    font: inherit;
  }

  button {
    display: grid;
    flex: 0 0 auto;
    place-items: center;
    width: 30px;
    height: 30px;
    padding: 0;
    border: 0;
    border-radius: ${({ theme }) => theme.rd.radius.full};
    cursor: pointer;
  }
  button[type='submit'] { background: ${({ theme }) => theme.rd.color.brand}; color: ${({ theme }) => theme.rd.color.textOnBrand}; }
  button[type='button'] { background: ${({ theme }) => theme.rd.color.brandSoft}; color: ${({ theme }) => theme.rd.color.textSecondary}; }
  button:disabled { opacity: 0.5; cursor: default; }
  button:focus-visible { outline: 2px solid ${({ theme }) => theme.rd.color.borderFocus}; outline-offset: 2px; }
`

const PanelMessage = styled.p`
  margin: auto 0;
  padding: ${({ theme }) => theme.rd.space.lg} 0;
  color: ${({ theme }) => theme.rd.color.textSecondary};
  ${rdText('b2Medium')}
  text-align: center;
`

const Editor = styled.form`
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;

  textarea {
    field-sizing: content;
    width: 100%;
    min-width: 0;
    max-height: 100%;
    padding: 0;
    border: 0;
    outline: none;
    background: transparent;
    color: inherit;
    caret-color: ${({ theme }) => theme.rd.color.brand};
    font: inherit;
    font-size: calc(var(--cell-size) * ${({ $length }) => Math.min(0.15, 0.7 / Math.ceil(Math.sqrt(Math.max(1, $length))))});
    text-align: center;
    overflow-wrap: anywhere;
    overflow: hidden;
    resize: none;
  }

`

const noReports = new Map()
const roomNameMaxLength = 50

function getMapError(error, fallback) {
  if (error instanceof ApiError) {
    if (error.status === 401) return '로그인이 만료됐습니다. 다시 로그인해 주세요.'
    if (error.status === 403) return '지도 관리 권한이 없습니다.'
  }
  return fallback
}

export default function MapManagementPage() {
  const editorFormId = useId()
  const [places, setPlaces] = useState(null)
  const [placesError, setPlacesError] = useState('')
  const [placesAttempt, setPlacesAttempt] = useState(0)
  const [placeId, setPlaceId] = useState(null)
  const [floorResult, setFloorResult] = useState(null)
  const [floorAttempt, setFloorAttempt] = useState(0)
  const [editor, setEditor] = useState(null)
  const [saving, setSaving] = useState(false)
  const [roomQuery, setRoomQuery] = useState('')
  const { floorPlaces, quickPlaces } = splitPlacesByDisplayType(places ?? [])
  const selected = places?.find((place) => place.id === placeId) ??
    floorPlaces.find((place) => place.name === '창의관 4층') ?? floorPlaces[0] ?? quickPlaces[0]
  const selectedId = selected?.id
  const editing = editor !== null
  const currentFloor = floorResult?.placeId === selectedId ? floorResult : null
  const rooms = Array.isArray(currentFloor?.data?.rooms) ? currentFloor.data.rooms : null
  const query = roomQuery.trim()
  const visibleRooms = rooms && (query ? rooms.filter((room) => String(room.name ?? '').includes(query)) : rooms)
  const selectRoom = (id, name) => { if (!saving) setEditor({ id, name }) }
  const focusRoomName = useCallback((field) => {
    if (!field) return
    field.focus()
    const end = field.value.length
    field.setSelectionRange(end, end)
  }, [])

  useEffect(() => {
    if (!editing || saving) return

    function cancelOnOutsideClick(event) {
      if (event.target instanceof Element && event.target.closest('[data-area-id], [data-map-edit-actions]')) return
      setEditor(null)
    }

    document.addEventListener('click', cancelOnOutsideClick, true)
    return () => document.removeEventListener('click', cancelOnOutsideClick, true)
  }, [editing, saving])

  useEffect(() => {
    let ignore = false
    request('/api/places').then((data) => {
      if (!Array.isArray(data)) throw new Error('Invalid places response')
      if (!ignore) setPlaces(data)
    }).catch((error) => {
      if (!ignore) setPlacesError(getMapError(error, '장소 목록을 불러오지 못했습니다.'))
    })
    return () => { ignore = true }
  }, [placesAttempt])

  useEffect(() => {
    if (selectedId == null) return
    let ignore = false
    request(`/api/places/${selectedId}/floor-plan`).then((data) => {
      if (!ignore) setFloorResult({ placeId: selectedId, data })
    }).catch((error) => {
      if (!ignore) setFloorResult({ placeId: selectedId, error: getMapError(error, '평면도를 불러오지 못했습니다.') })
    })
    return () => { ignore = true }
  }, [selectedId, floorAttempt])

  async function saveName(event) {
    event.preventDefault()
    const name = editor.name.trim()
    if (!name || name.length > roomNameMaxLength || saving) return
    setSaving(true)
    try {
      const updated = await request(`/api/rooms/${editor.id}`, { method: 'PATCH', body: { name } })
      if (updated?.id !== editor.id || typeof updated.name !== 'string' || !updated.name.trim()) {
        throw new Error('Invalid room update response')
      }
      setFloorResult((result) => ({
        ...result,
        data: { ...result.data, rooms: result.data.rooms.map((room) => room.id === editor.id ? { ...room, name: updated.name } : room) },
      }))
      setEditor(null)
    } catch (error) {
      const nameError = error instanceof ApiError && error.fieldErrors.find(({ field }) => field === 'name')?.reason
      const fallback = error instanceof ApiError && error.status === 404
        ? '실을 찾을 수 없습니다. 페이지를 새로고침해 주세요.'
        : '이름을 저장하지 못했습니다. 다시 시도해 주세요.'
      setEditor({ ...editor, error: nameError || getMapError(error, fallback) })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Page>
      <FloorPlan
        management
        floorPlaces={floorPlaces} quickPlaces={quickPlaces} selectedPlaceId={selectedId}
        placesLoading={!places && !placesError} placesError={placesError}
        floorResult={currentFloor}
        onRetryPlaces={() => { setPlacesError(''); setPlacesAttempt((attempt) => attempt + 1) }}
        onRetryFloor={() => { setFloorResult(null); setFloorAttempt((attempt) => attempt + 1) }}
        onPlaceChange={(id) => {
          if (saving || id === selectedId) return
          setEditor(null)
          setFloorResult(null)
          setPlaceId(id)
        }}
        roomCounts={noReports} selectedRoom={editor?.id}
        onRoomSelect={selectRoom}
        mapActions={editor && (
          <MapActions data-map-edit-actions>
            {editor.error && <span role="alert">{editor.error}</span>}
            <Button size="small" variant="neutral" disabled={saving} onClick={() => setEditor(null)}>취소</Button>
            <Button size="small" type="submit" form={editorFormId} fullWidth={false} disabled={saving || !editor.name.trim()}>완료</Button>
          </MapActions>
        )}
        renderRoomEditor={() => editor && (
          <Editor id={editorFormId} $length={editor.name.length} onSubmit={saveName} onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return
            if (event.key === 'Escape' && !saving) setEditor(null)
            if (event.key === 'Enter' && event.target instanceof HTMLTextAreaElement) {
              event.preventDefault()
              event.currentTarget.requestSubmit()
            }
          }}>
            <textarea
              ref={focusRoomName}
              aria-label="실 이름" rows={1} maxLength={roomNameMaxLength} required value={editor.name} readOnly={saving}
              onChange={(event) => setEditor({ ...editor, name: event.target.value, error: '' })}
            />
          </Editor>
        )}
      />
      <SidePanel aria-labelledby="room-list-heading">
        <h2 id="room-list-heading">실 목록 <span>{rooms?.length ?? 0}</span></h2>
        <SearchField>
          <MapIcon $src={searchIcon} $size={16} />
          <input type="search" aria-label="실 이름 검색" placeholder="실 이름 검색" value={roomQuery} onChange={(event) => setRoomQuery(event.target.value)} />
        </SearchField>
        {!rooms && <PanelMessage role="status">{currentFloor?.error ?? (selectedId == null && !places ? '장소 목록을 불러오는 중입니다.' : currentFloor ? '표시할 실이 없습니다.' : '실 목록을 불러오는 중입니다.')}</PanelMessage>}
        {visibleRooms?.length === 0 && <PanelMessage role="status">{query ? '검색 결과가 없습니다.' : '표시할 실이 없습니다.'}</PanelMessage>}
        {visibleRooms?.length > 0 && (
          <RoomList data-map-edit-actions>
            {visibleRooms.map((room) => (
              <li key={room.id}>
                {editor?.id === room.id ? (
                  <RoomEditRow onSubmit={saveName} onKeyDown={(event) => {
                    if (event.key === 'Escape' && !saving) setEditor(null)
                  }}>
                    <MapIcon $src={pinIcon} $size={18} />
                    <input
                      aria-label={`${room.name} 새 이름`} maxLength={roomNameMaxLength} required value={editor.name} readOnly={saving}
                      onChange={(event) => setEditor({ ...editor, name: event.target.value, error: '' })}
                    />
                    <button type="submit" aria-label="이름 저장" disabled={saving || !editor.name.trim()}><MapIcon $src={checkIcon} $size={14} /></button>
                    <button type="button" aria-label="수정 취소" disabled={saving} onClick={() => setEditor(null)}><MapIcon $src={closeIcon} $size={14} /></button>
                  </RoomEditRow>
                ) : (
                  <RoomButton type="button" disabled={saving} aria-label={`${room.name} 이름 수정`} onClick={() => selectRoom(room.id, room.name)}>
                    <MapIcon $src={pinIcon} $size={18} />
                    <span>{room.name}</span>
                    <MapIcon $src={editIcon} $size={14} />
                  </RoomButton>
                )}
              </li>
            ))}
          </RoomList>
        )}
      </SidePanel>
    </Page>
  )
}
