import styled from 'styled-components'
import { rdText } from '../../styles/theme.js'

// 피그마 Info Row: 80px 라벨(12px 보조색) + 12px 간격 + 14px 값. 행 간격 10px.
const Info = styled.dl`
  display: grid;
  gap: 10px;
  margin: 0;
`

const Row = styled.div`
  display: grid;
  grid-template-columns: 80px minmax(0, 1fr);
  gap: ${({ theme }) => theme.rd.space.sm};
  align-items: baseline;
  word-break: keep-all;
  overflow-wrap: anywhere;

  dt {
    color: ${({ theme }) => theme.rd.color.textSecondary};
    font-size: 12px;
    line-height: 18px;
  }

  dd {
    min-width: 0;
    margin: 0;
    color: ${({ theme }) => theme.rd.color.textPrimary};
    ${rdText('b2')}
  }
`

const LocationPart = styled.span`
  display: inline-block;
  max-width: 100%;
  margin-right: 4px;
`

const ManagerValue = styled.span`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px ${({ theme }) => theme.rd.space.sm};
`

const AddManagerButton = styled.button`
  padding: 0;
  border: 0;
  background: transparent;
  color: ${({ theme }) => theme.rd.color.textLink};
  font: inherit;
  ${rdText('c1Medium')}
  white-space: nowrap;
  cursor: pointer;

  &:hover, &:active { text-decoration: underline; }
  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.rd.color.borderFocus};
    outline-offset: 3px;
  }
`

export default function ReportInfoList({ location, category, author, date, manager, coAssignees = [], onAddCoAssignee }) {
  const managerNames = [manager, ...coAssignees.map((coAssignee) => coAssignee.name)].filter(Boolean)
  const fields = [
    {
      label: '장소',
      value: location && location.split(' · ').map((part, index) => (
        <LocationPart key={`${index}-${part}`}>{index > 0 && '· '}{part}</LocationPart>
      )),
    },
    { label: '카테고리', value: category },
    { label: '신고자', value: author },
    { label: '접수일', value: date && <time dateTime={date}>{date.replaceAll('-', '.')}</time> },
    {
      label: '담당 관리자',
      value: (
        <ManagerValue>
          <span>{managerNames.join(', ') || '—'}</span>
          {onAddCoAssignee && <AddManagerButton type="button" onClick={onAddCoAssignee}>+ 공동 담당자 추가</AddManagerButton>}
        </ManagerValue>
      ),
    },
  ]

  return (
    <Info aria-label="신고 상세 정보">
      {fields.map(({ label, value }) => (
        <Row key={label}><dt>{label}</dt><dd>{value || '—'}</dd></Row>
      ))}
    </Info>
  )
}
