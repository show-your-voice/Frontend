import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import styled from 'styled-components'
import Button from '../../components/Button.jsx'
import { rdText } from '../../styles/theme.js'
import chevronLeftIcon from '../../assets/redesign/reports/icon-chevron-left.svg'
import ReportAttachments from './ReportAttachments.jsx'
import ReportDeleteModal from './ReportDeleteModal.jsx'
import ReportInfoList from './ReportInfoList.jsx'
import ReportStatusTimeline from './ReportStatusTimeline.jsx'
import { focusRing, MaskIcon } from './reportStyles.js'

// 피그마 Report Detail Panel 내용: 항목 간격 16px. 버튼 영역은 패널 아래쪽에 붙는다.
const Panel = styled.article`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.rd.space.md};
  flex: 1 0 auto;
  width: 100%;
  color: ${({ theme }) => theme.rd.color.textPrimary};
  font-family: ${({ theme }) => theme.rd.font.family};
`

const BackButton = styled.button`
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  gap: 4px;
  padding: 0;
  border: 0;
  background: transparent;
  color: ${({ theme }) => theme.rd.color.textSecondary};
  font-family: inherit;
  ${rdText('b2')}
  cursor: pointer;

  &:hover, &:active { color: ${({ theme }) => theme.rd.color.textLink}; }
  ${focusRing}
`

const Heading = styled.h1`
  margin: 0;
  padding: 10px 0 18px;
  outline: none;
  color: ${({ theme }) => theme.rd.color.textPrimary};
  font-size: 18px;
  font-weight: 600;
  line-height: 26px;
  word-break: keep-all;
  overflow-wrap: anywhere;
`

// 진행 단계 · 상태 변경 · 구분선 · 정보 행을 10px 간격으로 쌓는다.
const InfoCard = styled.div`
  display: grid;
  gap: 10px;
`

const Divider = styled.hr`
  width: 100%;
  height: 1px;
  margin: 20px 0 0;
  border: 0;
  background: #1b1a3f14;
`

const ContentCard = styled.div`
  display: grid;
  gap: 14px;
`

const Description = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.rd.color.textPrimary};
  ${rdText('b2')}
  white-space: pre-wrap;
  word-break: keep-all;
  overflow-wrap: anywhere;
`

// 왼쪽 3px 브랜드색 막대와 12px 라벨
const Improvement = styled.aside`
  display: grid;
  gap: 2px;
  padding: 0 0 6px 12px;
  border-left: 3px solid ${({ theme }) => theme.rd.color.brand};

  h2 {
    margin: 0;
    color: ${({ theme }) => theme.rd.color.textLink};
    ${rdText('c1')}
  }

  p {
    margin: 0;
    color: ${({ theme }) => theme.rd.color.textPrimary};
    ${rdText('b2')}
    white-space: pre-wrap;
    word-break: keep-all;
    overflow-wrap: anywhere;
  }
`

const Actions = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.rd.space.xs};
  margin-top: auto;
  padding-top: ${({ theme }) => theme.rd.space.md};
`

const Notice = styled.p`
  margin: auto 0 0;
  padding-top: ${({ theme }) => theme.rd.space.md};
  color: ${({ theme }) => theme.rd.color.textSecondary};
  ${rdText('c1')}
  text-align: center;
`

export default function ReportDetail({ report, onBack, onDelete, onAddCoAssignee, statusControls }) {
  const navigate = useNavigate()
  const { search } = useLocation()
  const headingRef = useRef(null)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  useEffect(() => { headingRef.current?.focus() }, [report.id])

  return (
    <Panel aria-labelledby="report-detail-heading">
      <BackButton type="button" onClick={onBack}>
        <MaskIcon $src={chevronLeftIcon} $size={16} aria-hidden="true" />
        목록으로
      </BackButton>
      <Heading id="report-detail-heading" ref={headingRef} tabIndex={-1}>{report.title}</Heading>
      <InfoCard>
        <ReportStatusTimeline
          currentStatus={report.status.tone}
          receivedAt={report.receivedAt}
          startedAt={report.startedAt}
          completedAt={report.completedAt}
        />
        {statusControls}
        <Divider />
        <ReportInfoList {...report} author={report.authorDisplay ?? report.author} onAddCoAssignee={onAddCoAssignee} />
      </InfoCard>
      <ContentCard>
        <ReportAttachments photos={report.photos} />
        <Description>{report.content ?? report.description}</Description>
        {report.improvement && (
          <Improvement aria-labelledby="report-improvement-heading">
            <h2 id="report-improvement-heading">개선 방향</h2>
            <p>{report.improvement}</p>
          </Improvement>
        )}
      </ContentCard>
      {report.canEdit || onDelete ? (
        <Actions>
          {report.canEdit && (
            <Button variant="secondary" fullWidth onClick={() => navigate({ pathname: 'edit', search })}>게시물 수정</Button>
          )}
          {onDelete && <Button variant="danger" fullWidth onClick={() => setIsDeleteModalOpen(true)}>게시물 삭제</Button>}
        </Actions>
      ) : (
        <Notice>내가 작성한 게시물만 삭제할 수 있어요.</Notice>
      )}
      {isDeleteModalOpen && (
        <ReportDeleteModal onCancel={() => setIsDeleteModalOpen(false)} onConfirm={() => onDelete(report.id)} />
      )}
    </Panel>
  )
}
