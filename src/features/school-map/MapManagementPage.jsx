import { useCallback, useEffect, useState } from 'react'
import styled from 'styled-components'
import { ApiError, request } from '../../api/client.js'
import Button from '../../components/Button.jsx'
import { rdText } from '../../styles/theme.js'
import FloorPlan from './FloorPlan.jsx'
import { splitPlacesByDisplayType } from './schoolMapPreviewData.js'

// 지도 관리. 지도 카드만 전체 폭으로 보여주고, 실을 더블클릭하면 그 자리에서 이름을 고친다.
const Page = styled.main`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  height: calc(100dvh - ${({ theme }) => theme.rd.layout.headerHeight});
  padding: ${({ theme }) => theme.rd.space.lg} ${({ theme }) => theme.rd.layout.pageInset} ${({ theme }) => theme.rd.space.md};
  overflow: hidden;
  color: ${({ theme }) => theme.rd.color.textPrimary};
  font-family: ${({ theme }) => theme.rd.font.family};

  @media (max-width: 1200px) { padding-inline: ${({ theme }) => theme.rd.space.lg}; }
  @media (max-width: 980px) { height: auto; min-height: calc(100dvh - ${({ theme }) => theme.rd.layout.headerHeight}); overflow: visible; }
  @media (max-width: 600px) { padding: ${({ theme }) => theme.rd.space.sm}; }
`

const Editor = styled.form`
  display: grid;
  gap: ${({ theme }) => theme.rd.space.xs};

  input {
    box-sizing: border-box;
    width: 100%;
    height: 44px;
    padding: 0 ${({ theme }) => theme.rd.space.md};
    border: 2px solid ${({ theme }) => theme.rd.color.brand};
    border-radius: 12px;
    outline: none;
    background: #fff;
    box-shadow: ${({ theme }) => theme.rd.shadow.glowPrimary};
    color: ${({ theme }) => theme.rd.color.textPrimary};
    font: inherit;
    ${rdText('b1Medium')}
  }
  input[aria-invalid='true'] { border-color: ${({ theme }) => theme.rd.color.danger}; }

  > div { display: flex; align-items: flex-start; justify-content: flex-end; gap: ${({ theme }) => theme.rd.space.xs}; }

  [role='alert'] {
    flex: 1;
    min-width: 0;
    margin: 0;
    padding: 4px 12px;
    border-radius: 12px;
    background: ${({ theme }) => theme.rd.color.dangerSoft};
    color: ${({ theme }) => theme.rd.color.danger};
    ${rdText('c1Medium')}
    word-break: keep-all;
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
  const [places, setPlaces] = useState(null)
  const [placesError, setPlacesError] = useState('')
  const [placesAttempt, setPlacesAttempt] = useState(0)
  const [placeId, setPlaceId] = useState(null)
  const [floorResult, setFloorResult] = useState(null)
  const [floorAttempt, setFloorAttempt] = useState(0)
  const [editor, setEditor] = useState(null)
  const [saving, setSaving] = useState(false)
  const { floorPlaces, quickPlaces } = splitPlacesByDisplayType(places ?? [])
  const selected = places?.find((place) => place.id === placeId) ??
    floorPlaces.find((place) => place.name === '창의관 4층') ?? floorPlaces[0] ?? quickPlaces[0]
  const selectedId = selected?.id
  const editing = editor !== null
  const currentFloor = floorResult?.placeId === selectedId ? floorResult : null
  const editRoom = (id, name) => { if (!saving) setEditor({ id, name }) }
  const focusRoomName = useCallback((field) => {
    if (!field) return
    field.focus()
    field.select()
  }, [])

  useEffect(() => {
    if (!editing || saving) return

    function cancelOnOutsideClick(event) {
      if (event.target instanceof Element && event.target.closest('[data-room-editor]')) return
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
        onRoomEdit={editRoom}
        renderRoomEditor={() => editor && (
          <Editor data-room-editor onSubmit={saveName} onKeyDown={(event) => {
            if (event.key === 'Escape' && !event.nativeEvent.isComposing && !saving) setEditor(null)
          }}>
            <input
              key={editor.id} ref={focusRoomName} type="text" autoComplete="off"
              aria-label="실 이름" aria-invalid={Boolean(editor.error)} aria-describedby={editor.error ? 'room-name-error' : undefined}
              maxLength={roomNameMaxLength} required value={editor.name} readOnly={saving}
              onChange={(event) => setEditor({ ...editor, name: event.target.value, error: '' })}
            />
            <div>
              {editor.error && <p id="room-name-error" role="alert">{editor.error}</p>}
              <Button size="small" type="submit" fullWidth={false} disabled={saving || !editor.name.trim()}>완료</Button>
            </div>
          </Editor>
        )}
      />
    </Page>
  )
}
