import styled from 'styled-components'
import { rdText } from '../styles/theme.js'
import receivedDot from '../assets/redesign/shared/status-dot-received.svg'
import inProgressDot from '../assets/redesign/shared/status-dot-progress.svg'
import completedDot from '../assets/redesign/shared/status-dot-done.svg'

const dots = { received: receivedDot, inProgress: inProgressDot, completed: completedDot }

// 피그마 02 Actions · Status Badge: 26px 알약형, 왼쪽 6px 점과 12px 글자. large는 상세 화면용으로 한 단계 크게 보인다.
const Badge = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: ${({ $large }) => $large ? '30px' : '26px'};
  padding: ${({ $large }) => $large ? '0 14px 0 12px' : '0 12px 0 10px'};
  border-radius: ${({ theme }) => theme.rd.radius.full};
  background: ${({ theme, $tone }) => theme.rd.color.status[$tone]?.background ?? theme.rd.color.inset};
  color: ${({ theme, $tone }) => theme.rd.color.status[$tone]?.text ?? theme.rd.color.textSecondary};
  font-family: ${({ theme }) => theme.rd.font.family};
  ${({ $large }) => rdText($large ? 'b2Medium' : 'c1Medium')}
  white-space: nowrap;

  img { flex-shrink: 0; }
`

export default function StatusBadge({ children, tone, large = false }) {
  const dot = dots[tone]

  return (
    <Badge $tone={tone} $large={large}>
      {dot && <img src={dot} width="6" height="6" alt="" />}
      {children}
    </Badge>
  )
}
