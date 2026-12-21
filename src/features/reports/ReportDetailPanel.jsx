import { useEffect, useState } from 'react'
import OutlineButton from '../../components/OutlineButton.jsx'
import ReportDetail from './ReportDetail.jsx'
import { deleteReport, fetchReportDetail } from './reportApi.js'
import { DetailState, DetailSurface } from './reportStyles.js'

export default function ReportDetailPanel({ reportId, onLoad, onBack, onDeleted }) {
  const [attempt, setAttempt] = useState(0)
  const requestKey = `${reportId}:${attempt}`
  const [result, setResult] = useState({ key: '' })
  const isLoading = result.key !== requestKey

  useEffect(() => {
    let ignore = false
    fetchReportDetail(reportId)
      .then((report) => {
        if (ignore) return
        setResult({ key: requestKey, report })
        onLoad?.(report)
      })
      .catch(() => { if (!ignore) setResult({ key: requestKey, error: true }) })
    return () => { ignore = true }
  }, [onLoad, reportId, requestKey])

  async function removeReport() {
    await deleteReport(reportId)
    onDeleted()
  }

  return (
    <DetailSurface>
      {isLoading && <DetailState role="status"><p>신고 상세를 불러오는 중이에요.</p></DetailState>}
      {!isLoading && result.error && (
        <DetailState role="alert">
          <p>신고 상세를 불러오지 못했어요.</p>
          <OutlineButton onClick={() => setAttempt((value) => value + 1)}>다시 시도</OutlineButton>
          <OutlineButton onClick={onBack}>목록으로</OutlineButton>
        </DetailState>
      )}
      {!isLoading && result.report && (
        <ReportDetail report={result.report} onBack={onBack} onDelete={result.report.canEdit ? removeReport : undefined} />
      )}
    </DetailSurface>
  )
}
