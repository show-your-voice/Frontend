import { useEffect } from 'react'
import styled from 'styled-components'
import { rdText } from '../styles/theme.js'

// 피그마 04 Feedback · Toast: 높이 46px 알약형, 체크 아이콘과 14px 글자.
const Container = styled.div`
  position: fixed;
  bottom: 40px;
  left: 50%;
  z-index: 20;
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.rd.space.xs};
  min-height: 46px;
  padding: 13px 20px;
  border: 1px solid ${({ theme }) => theme.rd.color.borderGlass};
  border-radius: ${({ theme }) => theme.rd.radius.full};
  background: ${({ theme }) => theme.rd.color.glassStrong};
  backdrop-filter: blur(12px);
  box-shadow: ${({ theme }) => theme.rd.shadow.panel}, ${({ theme }) => theme.rd.shadow.highlight};
  color: ${({ theme }) => theme.rd.color.textPrimary};
  font-family: ${({ theme }) => theme.rd.font.family};
  ${rdText('b2Medium')}
  white-space: nowrap;
  transform: translateX(-50%);

  svg { flex-shrink: 0; width: 20px; height: 20px; color: ${({ theme }) => theme.rd.color.brand}; }
`

export default function Toast({ message, onClose, duration = 3000 }) {
  useEffect(() => {
    const timer = setTimeout(onClose, duration)
    return () => clearTimeout(timer)
  }, [duration, onClose])

  return (
    <Container role="status">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m5 12 5 5 9-10" />
      </svg>
      {message}
    </Container>
  )
}
