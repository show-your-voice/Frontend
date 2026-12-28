import styled from 'styled-components'
import StatusBadge from '../../components/StatusBadge.jsx'
import { rdText } from '../../styles/theme.js'

// 사이드 패널의 신고 한 건(시안 Report Item).
const Card = styled.article`
  position: relative;
  display: grid;
  gap: 6px;
  min-width: 0;
  padding: ${({ theme }) => theme.rd.space.md};
  border: 1px solid ${({ theme }) => theme.rd.color.border};
  border-radius: ${({ theme }) => theme.rd.radius.md};
  background: ${({ theme }) => theme.rd.color.solid};
  transition: border-color 0.15s ease, box-shadow 0.15s ease;

  &:has(button:hover) {
    border-color: ${({ theme }) => theme.rd.color.borderStrong};
    box-shadow: ${({ theme }) => theme.rd.shadow.panel};
  }

  &:has(:focus-visible) {
    outline: 2px solid ${({ theme }) => theme.rd.color.borderFocus};
    outline-offset: 2px;
  }
`

const OpenButton = styled.button`
  display: block;
  width: 100%;
  overflow: hidden;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;

  &::after {
    position: absolute;
    inset: 0;
    content: '';
    border-radius: ${({ theme }) => theme.rd.radius.md};
  }

  &:focus-visible { outline: none; }
`

const CardHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.rd.space.xs};
`

const Title = styled.h2`
  flex: 1;
  min-width: 0;
  margin: 0;
  overflow: hidden;
  color: ${({ theme }) => theme.rd.color.textPrimary};
  ${rdText('b1Medium')}
  text-overflow: ellipsis;
  white-space: nowrap;
`

const Description = styled.p`
  margin: 0;
  overflow: hidden;
  color: ${({ theme }) => theme.rd.color.textSecondary};
  ${rdText('b2')}
  text-overflow: ellipsis;
  white-space: nowrap;
`

const Metadata = styled.ul`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 2px 0;
  margin: 0;
  padding: 0;
  list-style: none;
  color: ${({ theme }) => theme.rd.color.textSecondary};
  ${rdText('c1')}

  li {
    min-width: 0;
    overflow-wrap: anywhere;
  }

  li + li::before {
    content: '·';
    margin-inline: 4px;
  }

  @media (max-width: ${({ theme }) => theme.report.layout.mobileBreakpoint}) {
    li:last-child {
      flex-basis: 100%;
    }

    li:last-child::before {
      content: none;
    }
  }
`

export default function ReportCard({ title, description, date, author, location, status, onOpen, buttonRef }) {
  return (
    <Card>
      <CardHeader>
        <Title title={title}>
          {onOpen ? (
            <OpenButton ref={buttonRef} type="button" onClick={onOpen} aria-label={`${title} 상세 보기`}>
              {title}
            </OpenButton>
          ) : title}
        </Title>
        <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
      </CardHeader>
      <Description title={description}>{description}</Description>
      <Metadata aria-label="신고 정보">
        <li><time dateTime={date}>{date.replaceAll('-', '.')}</time></li>
        <li>{author}</li>
        {location && <li>{location}</li>}
      </Metadata>
    </Card>
  )
}
