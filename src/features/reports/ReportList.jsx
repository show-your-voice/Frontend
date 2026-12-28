import { useEffect, useRef } from 'react'
import styled from 'styled-components'
import FilterChip from '../../components/FilterChip.jsx'
import OutlineButton from '../../components/OutlineButton.jsx'
import Pagination from '../../components/Pagination.jsx'
import ReportCard from './ReportCard.jsx'
import { rdText } from '../../styles/theme.js'

const filters = [
  { value: 'all', label: '전체' },
  { value: 'received', label: '접수' },
  { value: 'inProgress', label: '처리 중' },
  { value: 'completed', label: '처리 완료' },
]

// 지도 오른쪽 사이드 패널(시안 Side Panel). 위에서 아래로 흐려지는 라일락 글래스.
const Panel = styled.section.attrs({ 'data-snow-surface': '' })`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.rd.space.md};
  box-sizing: border-box;
  width: 100%;
  max-width: 420px;
  height: 100%;
  min-height: 0;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: #8f94f766 transparent;
  padding: 36px ${({ theme }) => theme.rd.space.lg} ${({ theme }) => theme.rd.space.lg};
  border: 1.5px solid ${({ theme }) => theme.rd.color.borderGlass};
  border-radius: ${({ theme }) => theme.rd.radius.xl};
  background: ${({ theme }) => theme.rd.gradient.sidePanel};
  box-shadow: 0 12px 16px #1a1a6624, ${({ theme }) => theme.rd.shadow.highlight};
  backdrop-filter: blur(10px);
  font-family: ${({ theme }) => theme.rd.font.family};

  @media (max-width: 980px) { max-width: none; }

  @media (max-width: ${({ theme }) => theme.report.layout.mobileBreakpoint}) {
    padding: ${({ theme }) => theme.rd.space.lg} ${({ theme }) => theme.rd.space.md} ${({ theme }) => theme.rd.space.xl};
    border-radius: ${({ theme }) => theme.rd.radius.md};
  }
`

const HeadingRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.rd.space.xs};
`

const Heading = styled.h2`
  display: flex;
  align-items: baseline;
  gap: ${({ theme }) => theme.rd.space.xs};
  margin: 0;
  color: ${({ theme }) => theme.rd.color.textPrimary};
  ${rdText('h3')}

  &:focus-visible { outline: 2px solid ${({ theme }) => theme.rd.color.borderFocus}; outline-offset: 2px; }
`

const Count = styled.span`
  color: #24248c;
`

const Filters = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.rd.space.xs};
`

const List = styled.ul`
  display: grid;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;

  > li {
    min-width: 0;
  }
`

// 빈 목록·로딩·오류 안내. 목록 영역 가운데에 놓는다.
const State = styled.div`
  display: grid;
  flex: 1;
  align-content: center;
  justify-items: center;
  gap: ${({ theme }) => theme.rd.space.md};
  min-height: 172px;
  padding: ${({ theme }) => theme.rd.space.lg} ${({ theme }) => theme.rd.space.md};
  color: ${({ theme }) => theme.rd.color.textSecondary};
  text-align: center;
`

const StateMessage = styled.p`
  margin: 0;
  ${rdText('b2Medium')}
`

export default function ReportList({
  reports,
  title = '불편 신고',
  headingAction,
  selectedStatus = 'all',
  onStatusChange,
  onSelectReport,
  focusReportId,
  isLoading = false,
  errorMessage,
  onRetry,
  emptyMessage = '등록된 신고가 없어요.',
  totalCount,
  page = 0,
  totalPages = 1,
  onPageChange,
}) {
  const panelRef = useRef(null)
  const headingRef = useRef(null)
  const focusedReportRef = useRef(null)
  useEffect(() => {
    if (focusReportId === undefined) return

    const target = focusedReportRef.current ?? headingRef.current
    target?.focus()
  }, [focusReportId])

  function changePage(nextPage) {
    onPageChange?.(nextPage)
    panelRef.current?.scrollTo({ top: 0 })
    headingRef.current?.focus({ preventScroll: true })
  }

  const noReportsMessage = selectedStatus === 'all'
    ? emptyMessage
    : '선택한 상태의 신고가 없어요.'

  return (
    <Panel ref={panelRef} aria-labelledby="report-list-heading">
      <HeadingRow>
        <Heading id="report-list-heading" ref={headingRef} tabIndex={-1}>
          {title} <Count aria-live="polite">{totalCount ?? reports.length}</Count>
        </Heading>
        {headingAction}
      </HeadingRow>
      <Filters role="group" aria-label="처리 상태 필터">
        {filters.map((filter) => (
          <FilterChip
            key={filter.value}
            selected={selectedStatus === filter.value}
            onClick={() => onStatusChange?.(filter.value)}
          >
            {filter.label}
          </FilterChip>
        ))}
      </Filters>
      {isLoading && (
        <State role="status" aria-live="polite">
          <StateMessage>신고 목록을 불러오는 중이에요.</StateMessage>
        </State>
      )}
      {!isLoading && errorMessage && (
        <State role="alert">
          <StateMessage>{errorMessage}</StateMessage>
          {onRetry && <OutlineButton onClick={onRetry}>다시 시도</OutlineButton>}
        </State>
      )}
      {!isLoading && !errorMessage && reports.length === 0 && (
        <State role="status">
          <StateMessage>{noReportsMessage}</StateMessage>
        </State>
      )}
      {!isLoading && !errorMessage && reports.length > 0 && (
        <List>
          {reports.map((report) => (
            <li key={report.id}>
              <ReportCard
                {...report}
                onOpen={onSelectReport ? () => onSelectReport(report) : undefined}
                buttonRef={report.id === focusReportId ? focusedReportRef : undefined}
              />
            </li>
          ))}
        </List>
      )}
      {!isLoading && !errorMessage && onPageChange && (
        <Pagination page={page} totalPages={totalPages} onPageChange={changePage} label="신고 목록 페이지" />
      )}
    </Panel>
  )
}
