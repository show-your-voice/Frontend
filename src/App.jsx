import { useCallback, useEffect, useMemo, useState } from 'react'
import { Navigate, Outlet, RouterProvider, createBrowserRouter, redirect, useLoaderData, useLocation, useMatches, useNavigate, useParams, useRevalidator, useSearchParams } from 'react-router-dom'
import styled from 'styled-components'
import { ApiError, request } from './api/client.js'
import Header from './components/Header.jsx'
import OutlineButton from './components/OutlineButton.jsx'
import Toast from './components/Toast.jsx'
import { rdText } from './styles/theme.js'
import { fetchSession, logout } from './features/auth/authApi.js'
import LoginForm from './features/auth/LoginForm.jsx'
import { loginRedirectPath } from './features/auth/loginRedirect.js'
import SignupForm from './features/auth/SignupForm.jsx'
import ManagerInfoPage from './features/managers/ManagerInfoPage.jsx'
import FloorPlan from './features/school-map/FloorPlan.jsx'
import MapManagementPage from './features/school-map/MapManagementPage.jsx'
import PlaceActionModal from './features/school-map/PlaceActionModal.jsx'
import RoomRoadviewPage from './features/school-map/RoomRoadviewPage.jsx'
import { schoolMapPreviewData, splitPlacesByDisplayType } from './features/school-map/schoolMapPreviewData.js'
import ReportForm from './features/reports/ReportForm.jsx'
import ReportList from './features/reports/ReportList.jsx'
import ManagerReportDetailPanel from './features/reports/ManagerReportDetailPanel.jsx'
import ReportDetailPanel from './features/reports/ReportDetailPanel.jsx'
import { toReportFieldErrors } from './features/reports/reportFormValidation.js'
import { createReport, fetchActivePlaceReports, fetchAssignedReports, fetchReportDetail, fetchReportPage, fetchRooms, paginateReports, reportStatuses, updateReport } from './features/reports/reportApi.js'
import { mapReportPreviewData } from './features/reports/reportPreviewData.js'

// 세션 확인·오류처럼 본문만 잠깐 보여 주는 화면. 배경은 body의 밤하늘을 그대로 쓴다.
const ReportPage = styled.main`
  display: flex;
  align-items: flex-start;
  justify-content: center;
  min-height: calc(100dvh - ${({ theme }) => theme.rd.layout.headerHeight});
  padding: ${({ theme }) => theme.report.layout.pagePadding};
  color: ${({ theme }) => theme.rd.color.textOnScene};
  font-family: ${({ theme }) => theme.rd.font.family};
  color-scheme: light;

  @media (max-width: ${({ theme }) => theme.report.layout.mobileBreakpoint}) {
    padding: ${({ theme }) => theme.space[3]};
  }
`

const SchoolMapLayout = styled.main`
  height: calc(100dvh - ${({ theme }) => theme.rd.layout.headerHeight});
  overflow: hidden;
  color: ${({ theme }) => theme.rd.color.textPrimary};
  font-family: ${({ theme }) => theme.rd.font.family};

  @media (max-width: 980px) {
    height: auto;
    min-height: calc(100dvh - ${({ theme }) => theme.rd.layout.headerHeight});
    overflow: visible;
  }
`

// 왼쪽 지도(장소 알약 + 지도 카드)와 오른쪽 420px 사이드 패널. 1440 기준 좌우 40px 여백.
const SchoolMapContent = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) 420px;
  gap: 20px;
  height: 100%;
  padding: ${({ theme }) => theme.rd.space.lg} ${({ theme }) => theme.rd.layout.pageInset} ${({ theme }) => theme.rd.space.md};
  overflow: hidden;

  @media (max-width: 1200px) { padding-inline: ${({ theme }) => theme.rd.space.lg}; }
  @media (max-width: 980px) { height: auto; min-height: 100%; grid-template-columns: 1fr; overflow: visible; }
  @media (max-width: 600px) { padding: ${({ theme }) => theme.rd.space.sm}; }
`

const RoomFilterChip = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 100%;
  height: 30px;
  padding: 0 ${({ theme }) => theme.rd.space.sm};
  border: 0;
  border-radius: ${({ theme }) => theme.rd.radius.full};
  background: ${({ theme }) => theme.rd.color.brandSoft};
  color: ${({ theme }) => theme.rd.color.indigo700};
  font: inherit;
  ${rdText('c1Medium')}
  cursor: pointer;

  span:first-child {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &:hover { background: ${({ theme }) => theme.rd.color.solid}; }
  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.rd.color.borderFocus};
    outline-offset: 2px;
  }
`

const PickRoomGuide = styled.div`
  position: fixed;
  top: calc(${({ theme }) => theme.rd.layout.headerHeight} + 12px);
  left: 50%;
  z-index: 20;
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.rd.space.sm};
  padding: 6px 6px 6px 20px;
  border: 1px solid #ffffffcc;
  border-radius: ${({ theme }) => theme.rd.radius.full};
  background: ${({ theme }) => theme.rd.color.glassStrong};
  box-shadow: ${({ theme }) => theme.rd.shadow.panel}, ${({ theme }) => theme.rd.shadow.highlight};
  backdrop-filter: blur(10px);
  color: ${({ theme }) => theme.rd.color.textPrimary};
  ${rdText('b2Medium')}
  white-space: nowrap;
  transform: translateX(-50%);

  button {
    height: 32px;
    padding: 0 14px;
    border: 0;
    border-radius: ${({ theme }) => theme.rd.radius.full};
    background: ${({ theme }) => theme.rd.color.brandSoft};
    color: ${({ theme }) => theme.rd.color.indigo700};
    font: inherit;
    cursor: pointer;
  }

  button:focus-visible {
    outline: 2px solid ${({ theme }) => theme.rd.color.borderFocus};
    outline-offset: 2px;
  }

  @media (max-width: 600px) {
    right: 12px;
    left: 12px;
    justify-content: space-between;
    transform: none;
  }
`

const ReportToggles = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0 ${({ theme }) => theme.rd.space.sm};
`

const ReportToggle = styled.label`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.rd.space.xs};
  min-height: 32px;
  color: ${({ theme }) => theme.rd.color.textSecondary};
  ${rdText('c1Medium')}
  white-space: nowrap;
  cursor: pointer;

  input {
    appearance: none;
    display: grid;
    place-items: center;
    width: 18px;
    height: 18px;
    margin: 0;
    border: 1.5px solid ${({ theme }) => theme.rd.color.borderStrong};
    border-radius: 6px;
    background: ${({ theme }) => theme.rd.color.solid};
    cursor: inherit;
  }

  input:checked { border-color: ${({ theme }) => theme.rd.color.brand}; background: ${({ theme }) => theme.rd.color.brand}; }
  input:checked::after {
    content: '';
    width: 8px;
    height: 5px;
    border: solid ${({ theme }) => theme.rd.color.textOnBrand};
    border-width: 0 0 2px 2px;
    transform: translateY(-1px) rotate(-45deg);
  }
  input:focus-visible {
    outline: 2px solid ${({ theme }) => theme.rd.color.borderFocus};
    outline-offset: 2px;
  }

  @media (forced-colors: active) {
    input { appearance: auto; }
    input:checked::after { content: none; }
  }
`

function LoginPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  function handleLogin(user) {
    navigate(loginRedirectPath(searchParams.get('next') ?? '', user.role), { replace: true })
  }

  return <LoginForm onLogin={handleLogin} onSignupClick={() => navigate('/signup')} />
}

function SignupPage() {
  const navigate = useNavigate()

  return <SignupForm onSignup={() => navigate('/login', { replace: true })} onLoginClick={() => navigate('/login')} />
}

function HeaderLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const matches = useMatches()
  const header = [...matches].reverse().find((match) => match.handle?.header)?.handle.header
  const account = matches.find((match) => (
    ['user-session', 'manager', 'manager-directory', 'manager-map'].includes(match.id)
  ))?.loaderData
  const isTeacher = account?.role === 'TEACHER'
  const [loggingOut, setLoggingOut] = useState(false)

  async function handleLogout() {
    setLoggingOut(true)
    await logout().catch(() => {})
    navigate('/login', { replace: true })
  }

  return (
    <>
      {account && (
        <Header
          brand="너목보"
          navigationLabel={header?.navigationLabel}
          userName={account.name}
          userRole={isTeacher ? '관리자' : undefined}
          variant={isTeacher ? 'admin' : 'user'}
          loggingOut={loggingOut}
          onLogout={handleLogout}
        />
      )}
      <Outlet />
      {location.state?.toast && (
        <Toast message={location.state.toast} onClose={() => navigate({ pathname: location.pathname, search: location.search }, { replace: true, state: { ...location.state, toast: null } })} />
      )}
    </>
  )
}

async function loadSession({ request }) {
  try {
    return await fetchSession()
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      const { pathname, search } = new URL(request.url)
      const next = pathname + search
      throw redirect(`/login?${new URLSearchParams({ next })}`)
    }
    throw error
  }
}

async function loadManager(args) {
  const user = await loadSession(args)
  return user.role === 'TEACHER' ? user : redirect('/')
}

function SessionLoading() {
  return <ReportPage><p role="status">로그인 정보를 확인하는 중이에요.</p></ReportPage>
}

function SessionError() {
  const { revalidate, state } = useRevalidator()

  return (
    <ReportPage>
      <section role="alert">
        <p>로그인 정보를 확인하지 못했어요.</p>
        <OutlineButton onClick={revalidate} disabled={state !== 'idle'}>다시 시도</OutlineButton>
      </section>
    </ReportPage>
  )
}

async function loadReportForm({ params, request }) {
  try {
    const [rooms, report] = await Promise.all([
      fetchRooms(),
      params.reportId ? fetchReportDetail(params.reportId) : null,
    ])
    if (report && !report.canEdit) return { error: '작성자만 게시물을 수정할 수 있어요.' }
    return { rooms, report }
  } catch (error) {
    if (error.status === 401 && params.reportId) {
      const { pathname, search } = new URL(request.url)
      throw redirect(`/login?${new URLSearchParams({ next: pathname + search })}`)
    }
    if (error.status === 404 && params.reportId) return { error: '게시물을 찾을 수 없어요.' }
    return { error: mapRequestError(error, '신고 작성 정보를'), retryable: true }
  }
}

function ReportFormPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { reportId } = useParams()
  const { rooms, report, error, retryable } = useLoaderData()
  const { revalidate, state } = useRevalidator()
  const detailPath = location.pathname.replace(/\/edit\/?$/, '')

  function cancel() {
    navigate(reportId ? { pathname: detailPath, search: location.search } : '/', { replace: Boolean(reportId) })
  }

  if (error) return (
    <ReportPage>
      <section role="alert">
        <p>{error}</p>
        {retryable && <OutlineButton onClick={revalidate} disabled={state !== 'idle'}>다시 시도</OutlineButton>}
        <OutlineButton onClick={cancel}>돌아가기</OutlineButton>
      </section>
    </ReportPage>
  )

  return <ReportEditor key={reportId ?? 'create'} rooms={rooms} report={report} detailPath={detailPath} onCancel={cancel} />
}

function ReportEditor({ rooms, report, detailPath, onCancel }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [serverErrors, setServerErrors] = useState({})
  const [pickedRoomId, setPickedRoomId] = useState(null)
  const [pickingRoom, setPickingRoom] = useState(false)
  const room = rooms.find((item) => item.id === (pickedRoomId ?? report?.roomId ?? location.state?.roomId))

  function pickRoom(id) {
    setPickedRoomId(id)
    setPickingRoom(false)
    clearServerError('room')
  }

  function clearServerError(name) {
    setServerErrors((current) => {
      if (!current[name]) return current
      const next = { ...current }
      delete next[name]
      return next
    })
  }

  async function submitReport(values) {
    if (submitting) return
    setSubmitting(true)
    setSubmitError('')
    setServerErrors({})
    try {
      const saved = report ? await updateReport(report.id, values, report) : await createReport(values)
      navigate({ pathname: report ? detailPath : `/reports/${saved.id}`, search: location.search }, {
        replace: true,
        state: { toast: report ? '게시물을 수정했어요' : '신고가 접수됐어요', placeId: saved.place?.id, roomId: saved.room?.id },
      })
    } catch (error) {
      const fallback = report ? '게시물을 수정하지 못했어요.' : '신고를 등록하지 못했어요.'
      if (error instanceof ApiError) {
        const { fields, others } = toReportFieldErrors(error.fieldErrors)
        setServerErrors(fields)
        setSubmitError(others[0] ?? (Object.keys(fields).length ? '' : error.message))
      } else {
        setSubmitError(fallback)
      }
      setSubmitting(false)
    }
  }

  return (
    <>
      <div hidden={pickingRoom}>
        <ReportForm room={room} initialReport={report}
          submitting={submitting} submitError={submitError} serverErrors={serverErrors} onFieldEdit={clearServerError} onPickRoom={() => setPickingRoom(true)}
          onSubmit={submitReport} onCancel={onCancel} />
      </div>
      {pickingRoom && (
        <SchoolMapContentPage pickPlaceId={room?.placeId} onPickRoom={pickRoom} onCancelPick={() => setPickingRoom(false)} />
      )}
    </>
  )
}

function toPreviewReportCard(report, location) {
  return {
    id: report.id,
    title: report.title,
    description: report.content,
    date: report.created_at.slice(0, 10),
    author: report.author_name,
    location,
    status: reportStatuses.find(({ code }) => code === report.status),
  }
}

function isActivePreviewReport(report) {
  return ['UNRESOLVED', 'IN_PROGRESS'].includes(report.status)
}

function mapRequestError(error, subject) {
  return error instanceof ApiError && error.status === 401
    ? '로그인 후 다시 시도해 주세요.'
    : `${subject} 불러오지 못했습니다.`
}

function SchoolMapPage() {
  const matches = useMatches()
  const [searchParams] = useSearchParams()
  const usePreview = searchParams.get('preview') === '1'
  const isManager = matches.some((match) => match.id === 'manager' && match.data?.role === 'TEACHER')
  if (isManager) return <ManagerReportsPage usePreview={usePreview} />
  return <SchoolMapContentPage key={String(usePreview)} usePreview={usePreview} />
}

function SchoolMapContentPage({ usePreview, renderReports, listLocation = '/', pickPlaceId, onPickRoom, onCancelPick }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { reportId: detailId } = useParams()
  const reportId = onPickRoom ? undefined : detailId
  const [livePlaces, setLivePlaces] = useState(null)
  const [placesError, setPlacesError] = useState('')
  const [placesAttempt, setPlacesAttempt] = useState(0)
  const [floorAttempt, setFloorAttempt] = useState(0)
  const [reportsAttempt, setReportsAttempt] = useState(0)
  const [liveFloor, setLiveFloor] = useState(null)
  const [liveReports, setLiveReports] = useState(null)
  const [liveList, setLiveList] = useState(null)
  const [listPage, setListPage] = useState({ key: '', page: 0 })
  const [selectedRoom, setSelectedRoom] = useState(() => location.state?.roomId ? { id: location.state.roomId, placeId: location.state.placeId, isLive: true } : null)
  const [actionRoom, setActionRoom] = useState(null)
  const [roadviewRoom, setRoadviewRoom] = useState(null)
  const [detailRoom, setDetailRoom] = useState(null)
  const [selectedPlace, setSelectedPlace] = useState(() => pickPlaceId != null ? { id: pickPlaceId, isLive: true } : null)
  const [selectedStatus, setSelectedStatus] = useState('all')
  const places = usePreview ? schoolMapPreviewData.places : livePlaces
  const { floorPlaces, quickPlaces } = useMemo(() => splitPlacesByDisplayType(places ?? []), [places])
  const isLive = !usePreview
  const currentPlace = places?.find((place) => selectedPlace?.isLive === isLive && selectedPlace.id === place.id) ?? floorPlaces[0] ?? quickPlaces[0]
  const selectedPlaceId = currentPlace?.id
  const isFloor = floorPlaces.some((place) => place.id === selectedPlaceId) ||
    (currentPlace?.gridRows != null && currentPlace?.gridCols != null)
  const floorResult = liveFloor?.placeId === selectedPlaceId && liveFloor?.attempt === floorAttempt ? liveFloor : null
  const reportsResult = liveReports?.placeId === selectedPlaceId && liveReports?.attempt === reportsAttempt ? liveReports : null
  const placesLoading = isLive && livePlaces === null && !placesError

  useEffect(() => {
    if (usePreview) return
    let ignore = false
    request('/api/places').then((data) => {
      if (!Array.isArray(data)) throw new Error('Invalid places response')
      if (!ignore) setLivePlaces(data)
    }).catch((error) => {
      if (!ignore) setPlacesError(mapRequestError(error, '장소 목록을'))
    })
    return () => { ignore = true }
  }, [placesAttempt, usePreview])

  useEffect(() => {
    if (!isLive || selectedPlaceId == null || !isFloor) return
    let ignore = false
    request(`/api/places/${selectedPlaceId}/floor-plan`)
      .then((data) => { if (!ignore) setLiveFloor({ placeId: selectedPlaceId, attempt: floorAttempt, data }) })
      .catch((error) => {
        if (!ignore) setLiveFloor({ placeId: selectedPlaceId, attempt: floorAttempt, error: mapRequestError(error, '평면도를') })
      })
    return () => { ignore = true }
  }, [floorAttempt, isLive, isFloor, selectedPlaceId])

  useEffect(() => {
    if (!isLive || selectedPlaceId == null) return
    let ignore = false
    fetchActivePlaceReports(selectedPlaceId)
      .then((data) => {
        if (!ignore) setLiveReports({ placeId: selectedPlaceId, attempt: reportsAttempt, data })
      })
      .catch((error) => {
        if (!ignore) setLiveReports({ placeId: selectedPlaceId, attempt: reportsAttempt, error: mapRequestError(error, '신고 목록을') })
      })
    return () => { ignore = true }
  }, [isLive, reportsAttempt, selectedPlaceId])

  const roomsById = useMemo(() => new Map(schoolMapPreviewData.rooms.map((room) => [room.id, room])), [])
  const selectedPlaceReports = useMemo(
    () => isLive
      ? (reportsResult?.data ?? [])
      : mapReportPreviewData.filter((report) => roomsById.get(report.room_id)?.place_id === selectedPlaceId),
    [isLive, reportsResult, roomsById, selectedPlaceId],
  )
  const activePlaceReports = useMemo(
    () => isLive ? selectedPlaceReports : selectedPlaceReports.filter(isActivePreviewReport),
    [isLive, selectedPlaceReports],
  )
  const roomCounts = useMemo(() => {
    const counts = new Map()
    for (const report of activePlaceReports) {
      const key = report.roomId ?? report.room_id
      if (key != null) counts.set(key, (counts.get(key) ?? 0) + 1)
    }
    return counts
  }, [activePlaceReports])
  const roomIdsByName = useMemo(() => new Map(selectedPlaceReports.map((report) => {
    const roomId = report.roomId ?? report.room_id
    const roomName = report.roomName ?? roomsById.get(roomId)?.name
    return [roomName, roomId]
  }).filter(([name, id]) => name && id != null)), [roomsById, selectedPlaceReports])
  const roomCountsByName = useMemo(() => {
    const counts = new Map()
    for (const report of activePlaceReports) {
      const roomId = report.roomId ?? report.room_id
      const roomName = report.roomName ?? roomsById.get(roomId)?.name
      if (roomName) counts.set(roomName, (counts.get(roomName) ?? 0) + 1)
    }
    return counts
  }, [activePlaceReports, roomsById])
  const roomSelection = selectedRoom?.placeId === selectedPlaceId && selectedRoom?.isLive === isLive ? selectedRoom : null
  const roomFilterName = roomSelection && (
    selectedPlaceReports.find((report) => (report.roomId ?? report.room_id) === roomSelection.id)?.roomName
    ?? floorResult?.data?.rooms?.find((room) => room.id === roomSelection.id)?.name
    ?? (isLive ? undefined : roomsById.get(roomSelection.id)?.name)
    ?? '선택한 실'
  )
  const listKey = `${selectedPlaceId}:${roomSelection?.id ?? ''}:${selectedStatus}`
  if (listPage.key !== listKey) setListPage({ key: listKey, page: 0 })
  const page = listPage.key === listKey ? listPage.page : 0
  const showList = !renderReports && !reportId
  const listQueryKey = `${listKey}:${page}:${reportsAttempt}`
  const liveListResult = liveList?.key === listQueryKey ? liveList : null

  useEffect(() => {
    if (!isLive || !showList || selectedPlaceId == null) return
    let ignore = false
    fetchReportPage({ placeId: selectedPlaceId, roomId: roomSelection?.id, status: selectedStatus, page })
      .then((result) => { if (!ignore) setLiveList({ key: listQueryKey, ...result }) })
      .catch((error) => { if (!ignore) setLiveList({ key: listQueryKey, error: mapRequestError(error, '신고 목록을') }) })
    return () => { ignore = true }
  }, [isLive, listQueryKey, page, roomSelection?.id, selectedPlaceId, selectedStatus, showList])

  const previewList = useMemo(() => {
    if (isLive) return null
    const reports = selectedPlaceReports
      .filter((report) => roomSelection === null || roomSelection.id === report.room_id)
      .map((report) => toPreviewReportCard(report, [currentPlace?.name, roomsById.get(report.room_id)?.name].filter(Boolean).join(' · ')))
      .filter((report) => selectedStatus === 'all' || report.status.tone === selectedStatus)
    return paginateReports(reports, page)
  }, [currentPlace?.name, isLive, page, roomSelection, roomsById, selectedPlaceReports, selectedStatus])
  const reportList = isLive ? liveListResult : previewList

  function changePlace(placeId) {
    if (placeId !== selectedPlaceId) {
      setLiveFloor(null)
      setLiveReports(null)
    }
    setSelectedPlace({ id: placeId, isLive })
    setSelectedRoom(null)
    setSelectedStatus('all')
  }

  const showReportLocation = useCallback((report) => {
    setSelectedPlace({ id: report.placeId, isLive: true })
    setDetailRoom({ id: report.roomId, placeId: report.placeId })
  }, [])

  function selectRoom(id, name) {
    const roomId = id ?? roomIdsByName.get(name)
    if (!onPickRoom) setActionRoom({ id: roomId, name })
    else if (roomId != null) onPickRoom(roomId)
  }

  function selectPin(roomId) {
    setSelectedRoom(roomSelection?.id === roomId ? null : { id: roomId, placeId: selectedPlaceId, isLive })
    setSelectedStatus('all')
    if (reportId) navigate(listLocation)
  }

  if (roadviewRoom) {
    return (
      <SchoolMapLayout>
        <RoomRoadviewPage
          room={roadviewRoom}
          roomId={isLive ? roadviewRoom.id : undefined}
          placeName={currentPlace?.name}
          onExit={() => setRoadviewRoom(null)}
          onReport={() => navigate('/reports/new', { state: { roomId: isLive ? roadviewRoom.id : undefined } })}
        />
      </SchoolMapLayout>
    )
  }

  return (
    <SchoolMapLayout>
      <SchoolMapContent>
        <FloorPlan
          floorPlaces={floorPlaces} quickPlaces={quickPlaces} selectedPlaceId={selectedPlaceId}
          onPlaceChange={changePlace} roomCounts={roomCounts} selectedRoom={reportId && detailRoom && detailRoom.placeId === selectedPlaceId ? detailRoom.id : roomSelection?.id}
          onRoomSelect={selectRoom} onPinSelect={onPickRoom ?? selectPin} usePreview={usePreview} floorResult={floorResult}
          roomIdsByName={roomIdsByName} roomCountsByName={roomCountsByName}
          placesLoading={placesLoading} placesError={placesError}
          onRetryPlaces={() => { setPlacesError(''); setPlacesAttempt((attempt) => attempt + 1) }}
          onRetryFloor={() => setFloorAttempt((attempt) => attempt + 1)}
        />
        {renderReports ? renderReports({ placeId: selectedPlaceId, placeName: currentPlace?.name, roomId: roomSelection?.id, reportId, onReportLoad: showReportLocation }) : reportId ? (
          <ReportDetailPanel
            reportId={reportId}
            onLoad={showReportLocation}
            onBack={() => navigate('/')}
            onDeleted={() => {
              setReportsAttempt((attempt) => attempt + 1)
              navigate('/', { replace: true, state: { toast: '게시물이 삭제됐어요' } })
            }}
          />
        ) : (
          <ReportList
            reports={reportList?.reports ?? []} selectedStatus={selectedStatus} onStatusChange={setSelectedStatus}
            totalCount={reportList?.totalCount} page={page} totalPages={reportList?.totalPages}
            onPageChange={(nextPage) => setListPage({ key: listKey, page: nextPage })}
            headingAction={roomSelection && (
              <RoomFilterChip type="button" aria-label={`${roomFilterName} 필터 해제하고 전체 보기`} onClick={() => setSelectedRoom(null)}>
                <span>{roomFilterName}만 보는 중</span>
                <span aria-hidden="true">✕</span>
              </RoomFilterChip>
            )}
            onSelectReport={isLive && !onPickRoom ? (report) => navigate(`/reports/${report.id}`) : undefined}
            isLoading={placesLoading || (isLive && selectedPlaceId != null && !liveListResult)}
            errorMessage={placesError || liveListResult?.error}
            onRetry={liveListResult?.error ? () => setReportsAttempt((attempt) => attempt + 1) : undefined}
            emptyMessage={selectedPlaceId == null ? '조회할 장소가 없습니다.' : undefined}
          />
        )}
      </SchoolMapContent>
      {onPickRoom && (
        <PickRoomGuide role="status">
          신고할 실을 지도에서 눌러 주세요
          <button type="button" onClick={onCancelPick}>취소</button>
        </PickRoomGuide>
      )}
      {actionRoom && (
        <PlaceActionModal
          roomName={actionRoom.name}
          onClose={() => setActionRoom(null)}
          onRoadview={() => {
            setRoadviewRoom(actionRoom)
            setActionRoom(null)
          }}
          onReport={() => navigate('/reports/new', { state: { roomId: isLive ? actionRoom.id : undefined } })}
        />
      )}
    </SchoolMapLayout>
  )
}

function ManagerReportList({ placeId, placeName, roomId, assignedOnly, placeOnly, selectedStatus, ...listProps }) {
  const [attempt, setAttempt] = useState(0)
  const [listPage, setListPage] = useState({ key: '', page: 0 })
  const [result, setResult] = useState(null)
  // '이 층만 보기'를 켰을 때만 지도에서 고른 층으로 좁힌다. 끄면 층을 바꿔도 목록이 그대로다.
  const listPlaceId = placeOnly ? placeId : undefined
  const filterKey = `${assignedOnly}:${placeOnly ? placeId : 'all'}:${roomId ?? ''}:${selectedStatus}`
  if (listPage.key !== filterKey) setListPage({ key: filterKey, page: 0 })
  const page = listPage.key === filterKey ? listPage.page : 0
  const pageQuery = useMemo(
    () => assignedOnly ? null : { placeId: listPlaceId, roomId, status: selectedStatus, page },
    [assignedOnly, listPlaceId, page, roomId, selectedStatus],
  )
  const canLoad = !placeOnly || placeId != null
  const queryKey = `${assignedOnly ? 'assigned' : `${filterKey}:${page}`}:${attempt}`
  const currentResult = result?.key === queryKey ? result : null

  useEffect(() => {
    if (!canLoad) return
    let ignore = false
    const load = pageQuery ? fetchReportPage(pageQuery) : fetchAssignedReports()
    load
      .then((data) => { if (!ignore) setResult({ key: queryKey, data }) })
      .catch((error) => { if (!ignore) setResult({ key: queryKey, errorMessage: mapRequestError(error, '신고 목록을') }) })
    return () => { ignore = true }
  }, [canLoad, pageQuery, queryKey])

  const reportList = useMemo(() => {
    if (!currentResult?.data) return null
    if (!assignedOnly) return currentResult.data
    const reports = currentResult.data.filter((report) => (!placeOnly || report.placeName === placeName) &&
      (roomId == null || report.roomId === roomId) &&
      (selectedStatus === 'all' || report.status.tone === selectedStatus))
    return paginateReports(reports, page)
  }, [assignedOnly, currentResult, page, placeName, placeOnly, roomId, selectedStatus])

  return (
    <ReportList
      {...listProps}
      reports={reportList?.reports ?? []}
      selectedStatus={selectedStatus}
      totalCount={reportList?.totalCount}
      page={page}
      totalPages={reportList?.totalPages}
      onPageChange={(nextPage) => setListPage({ key: filterKey, page: nextPage })}
      isLoading={canLoad && !currentResult}
      errorMessage={currentResult?.errorMessage}
      onRetry={() => setAttempt((value) => value + 1)}
    />
  )
}

function ManagerReportsPage({ usePreview }) {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const assignedOnly = searchParams.get('scope') !== 'all'
  // 처음 들어오면 모든 층의 신고를 보여준다.
  const placeOnly = searchParams.get('place') === 'current'
  const statusParam = searchParams.get('status')
  const selectedStatus = ['received', 'inProgress', 'completed'].includes(statusParam) ? statusParam : 'all'
  // 상세에서 목록으로 돌아갈 때 필터(scope, place, status)를 유지한다.
  const listLocation = { pathname: '/manager/reports', search: searchParams.toString() }

  function updateFilter(name, value) {
    const next = new URLSearchParams(searchParams)
    if (value == null) next.delete(name)
    else next.set(name, value)
    setSearchParams(next, { replace: true })
  }

  return (
    <SchoolMapContentPage usePreview={usePreview} listLocation={listLocation} renderReports={({ placeId, placeName, roomId, reportId, onReportLoad }) => reportId ? (
      // 피그마 R-09: 관리자 신고 상세도 학생과 같이 지도 오른쪽 패널에 띄운다.
      <ManagerReportDetailPanel key={reportId} reportId={reportId} listLocation={listLocation} onLoad={onReportLoad} />
    ) : (
        <ManagerReportList
          placeId={placeId}
          placeName={placeName}
          roomId={roomId}
          assignedOnly={assignedOnly}
          placeOnly={placeOnly}
          selectedStatus={selectedStatus}
          title={assignedOnly ? '내 담당 신고' : '전체 불편 신고'}
          headingAction={(
            <ReportToggles>
              <ReportToggle>
                <input
                  type="checkbox"
                  checked={assignedOnly}
                  onChange={(event) => updateFilter('scope', event.target.checked ? null : 'all')}
                />
                내 담당만 보기
              </ReportToggle>
              <ReportToggle>
                <input
                  type="checkbox"
                  checked={placeOnly}
                  onChange={(event) => updateFilter('place', event.target.checked ? 'current' : null)}
                />
                이 층만 보기
              </ReportToggle>
            </ReportToggles>
          )}
          onStatusChange={(status) => updateFilter('status', status === 'all' ? null : status)}
          onSelectReport={(report) => navigate({ pathname: `/manager/reports/${report.id}`, search: searchParams.toString() })}
          emptyMessage={`${placeOnly ? '이 층에 ' : ''}${assignedOnly ? '내게 배정된 신고가 없어요.' : '등록된 신고가 없어요.'}`}
        />
    )} />
  )
}

const reportFormRoute = {
  loader: loadReportForm,
  element: <ReportFormPage />,
  HydrateFallback: () => <ReportPage><p role="status">신고 정보를 불러오는 중이에요.</p></ReportPage>,
}
const editRoute = { ...reportFormRoute, handle: { header: { navigationLabel: '게시물 수정' } } }

const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/signup', element: <SignupPage /> },
  {
    element: <HeaderLayout />,
    children: [
      {
        id: 'user-session',
        loader: loadSession,
        HydrateFallback: SessionLoading,
        ErrorBoundary: SessionError,
        children: [
          { path: '/reports/:reportId', element: <SchoolMapPage />, handle: { header: { navigationLabel: '교내 지도' } } },
          { path: '/reports/new', ...reportFormRoute, handle: { header: { navigationLabel: '신고 작성' } } },
          { path: '/reports/:reportId/edit', ...editRoute },
          { index: true, element: <SchoolMapPage />, handle: { header: { navigationLabel: '교내 지도' } } },
        ],
      },
      {
        id: 'manager',
        path: '/manager/reports',
        loader: loadManager,
        HydrateFallback: SessionLoading,
        ErrorBoundary: SessionError,
        handle: { header: { navigationLabel: '교내 지도' } },
        children: [
          { index: true, element: <SchoolMapPage /> },
          { path: ':reportId', element: <SchoolMapPage /> },
          { path: ':reportId/edit', ...editRoute },
        ],
      },
      {
        id: 'manager-map',
        path: '/manager/map',
        loader: loadManager,
        HydrateFallback: SessionLoading,
        ErrorBoundary: SessionError,
        element: <MapManagementPage />,
        handle: { header: { navigationLabel: '교내 지도' } },
      },
      {
        id: 'manager-directory',
        path: '/managers',
        loader: loadSession,
        HydrateFallback: SessionLoading,
        ErrorBoundary: SessionError,
        element: <ManagerInfoPage />,
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
])

export default function App() {
  return <RouterProvider router={router} />
}
