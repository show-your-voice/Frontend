import { useEffect, useId, useState } from 'react'
import OutlineButton from '../../components/OutlineButton.jsx'
import PageIntro from '../../components/PageIntro.jsx'
import { fetchManagers } from '../reports/reportApi.js'
import { Content, GlassPanel, Page, StateMessage } from './ManagerPageLayout.jsx'
import ManagerTable from './ManagerTable.jsx'

export default function ManagerInfoPage() {
  const headingId = useId()
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState(null)
  const currentResult = result?.attempt === attempt ? result : null

  useEffect(() => {
    let ignore = false

    fetchManagers()
      .then((managers) => {
        if (!ignore) setResult({ attempt, managers })
      })
      .catch((error) => {
        if (!ignore) setResult({ attempt, errorMessage: error.status === 401
          ? '로그인 후 다시 시도해 주세요.'
          : '담당자 정보를 불러오지 못했어요.' })
      })

    return () => { ignore = true }
  }, [attempt])

  return (
    <Page>
      <Content>
        <PageIntro
          title="담당자 정보"
          description="장소별로 불편 신고를 처리하는 담당 선생님을 확인할 수 있어요."
          headingId={headingId}
        />
        {!currentResult && (
          <GlassPanel>
            <StateMessage role="status"><p>담당자 정보를 불러오는 중이에요.</p></StateMessage>
          </GlassPanel>
        )}
        {currentResult?.errorMessage && (
          <GlassPanel>
            <StateMessage role="alert">
              <p>{currentResult.errorMessage}</p>
              <OutlineButton onClick={() => setAttempt((value) => value + 1)}>다시 시도</OutlineButton>
            </StateMessage>
          </GlassPanel>
        )}
        {currentResult?.managers && <ManagerTable managers={currentResult.managers} labelledBy={headingId} />}
      </Content>
    </Page>
  )
}
