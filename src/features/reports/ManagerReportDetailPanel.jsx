import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import OutlineButton from '../../components/OutlineButton.jsx'
import Toast from '../../components/Toast.jsx'
import ReportCoAssigneeModal from './ReportCoAssigneeModal.jsx'
import ReportDetail from './ReportDetail.jsx'
import ReportStatusControl from './ReportStatusControl.jsx'
import { changeReportStatus, deleteReport, fetchReportDetail } from './reportApi.js'
import { DetailState, DetailSurface } from './reportStyles.js'

// 피그마 R-09: 지도 오른쪽 패널에 관리자용 신고 상세(처리 상태 변경·공동 담당자 추가·삭제)를 띄운다.
export default function ManagerReportDetailPanel({ reportId, listLocation, onLoad }) {
  const navigate = useNavigate()
  const [requestVersion, setRequestVersion] = useState(0)
  const requestKey = `${reportId}:${requestVersion}`
  const [requestState, setRequestState] = useState({ key: '', report: null, errorMessage: '' })
  const [isCoAssigneeModalOpen, setIsCoAssigneeModalOpen] = useState(false)
  const [toastMessage, setToastMessage] = useState('')
  const closeToast = useCallback(() => setToastMessage(''), [])
  const isLoading = requestState.key !== requestKey
  const report = isLoading ? null : requestState.report
  const errorMessage = isLoading ? '' : requestState.errorMessage

  useEffect(() => {
    let ignore = false

    fetchReportDetail(reportId)
      .then((nextReport) => {
        if (ignore) return
        setRequestState({ key: requestKey, report: nextReport, errorMessage: '' })
        // 상세를 열면 지도도 해당 장소로 옮기고 실을 강조한다.
        onLoad?.(nextReport)
      })
      .catch((error) => {
        if (!ignore) {
          setRequestState({
            key: requestKey,
            report: null,
            errorMessage: error.status === 404
              ? '신고 상세를 찾지 못했어요.'
              : '신고 상세를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.',
          })
        }
      })

    return () => {
      ignore = true
    }
  }, [onLoad, reportId, requestKey])

  function retryReport() {
    setRequestVersion((version) => version + 1)
  }

  async function deleteAndReturnToList(id) {
    await deleteReport(id)
    navigate(listLocation, { replace: true, state: { toast: '게시물이 삭제됐어요' } })
  }

  async function saveStatus(status) {
    const { status: savedStatus, startedAt, completedAt } = await changeReportStatus(reportId, status)
    updateReport({ status: savedStatus, startedAt, completedAt })
  }

  function updateReport(changes) {
    setRequestState((current) => current.key === requestKey
      ? { ...current, report: { ...current.report, ...changes } }
      : current)
  }

  if (isLoading) {
    return (
      <DetailSurface>
        <DetailState role="status" aria-live="polite">
          <p>신고 상세를 불러오는 중이에요.</p>
        </DetailState>
      </DetailSurface>
    )
  }

  if (errorMessage || !report) {
    return (
      <DetailSurface>
        <DetailState role="alert">
          <p>{errorMessage || '신고 상세를 찾지 못했어요.'}</p>
          <OutlineButton onClick={retryReport}>다시 시도</OutlineButton>
          <OutlineButton onClick={() => navigate(listLocation)}>목록으로</OutlineButton>
        </DetailState>
      </DetailSurface>
    )
  }

  return (
    <>
      <DetailSurface>
        <ReportDetail
          key={report.id}
          report={report}
          statusControls={report.canChangeStatus && <ReportStatusControl currentStatus={report.status.code} onChange={saveStatus} />}
          onBack={() => navigate(listLocation)}
          onDelete={deleteAndReturnToList}
          onAddCoAssignee={() => setIsCoAssigneeModalOpen(true)}
        />
      </DetailSurface>
      {isCoAssigneeModalOpen && (
        <ReportCoAssigneeModal
          report={report}
          onCancel={() => setIsCoAssigneeModalOpen(false)}
          onAdded={({ coAssignees, canChangeStatus }) => {
            updateReport({ coAssignees, canChangeStatus })
            setIsCoAssigneeModalOpen(false)
            setToastMessage('공동 담당자가 추가됐어요')
          }}
        />
      )}
      {toastMessage && <Toast message={toastMessage} onClose={closeToast} />}
    </>
  )
}
