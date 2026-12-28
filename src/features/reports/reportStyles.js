import styled, { css } from 'styled-components'
import Button from '../../components/Button.jsx'

// 피그마에서 받은 흰색 선 아이콘을 마스크로 쓰고 currentColor로 칠한다. 같은 아이콘을 여러 색으로 쓰기 위해서다.
export const MaskIcon = styled.span`
  display: inline-block;
  flex-shrink: 0;
  width: ${({ $size }) => $size}px;
  height: ${({ $size }) => $size}px;
  background: currentColor;
  -webkit-mask: url("${({ $src }) => $src}") center / contain no-repeat;
  mask: url("${({ $src }) => $src}") center / contain no-repeat;
`

// 피그마 Dialog: 버튼 두 개를 같은 폭으로 나란히 둔다(높이 48px).
export const DialogActions = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${({ theme }) => theme.rd.space.sm};
  margin-top: 20px;
`

export const DialogButton = styled(Button).attrs({ fullWidth: true })`
  height: 48px;
  padding: 0 ${({ theme }) => theme.rd.space.md};
`

// 다이얼로그 안 오류 문구
export const DialogError = styled.p`
  margin: ${({ theme }) => theme.rd.space.sm} 0 0;
  color: ${({ theme }) => theme.rd.color.danger};
  font-size: 12px;
  font-weight: 500;
  line-height: 16px;
  word-break: keep-all;
  overflow-wrap: anywhere;
`

// 글래스 위 포커스 링
export const focusRing = css`
  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.rd.color.borderFocus};
    outline-offset: 2px;
  }
`

// 피그마 Report Detail Panel: 420px 사이드 패널, 안쪽 여백 36px 24px 24px, 모서리 32px, 보라 그라데이션 글래스.
export const DetailSurface = styled.section.attrs({ 'data-snow-surface': '' })`
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 420px;
  height: 100%;
  min-height: 0;
  overflow-y: auto;
  padding: 36px ${({ theme }) => theme.rd.space.lg} ${({ theme }) => theme.rd.space.lg};
  border: 1.5px solid ${({ theme }) => theme.rd.color.borderGlass};
  border-radius: ${({ theme }) => theme.rd.radius.xl};
  background: ${({ theme }) => theme.rd.gradient.sidePanel};
  backdrop-filter: blur(14px);
  box-shadow: ${({ theme }) => theme.rd.shadow.panel}, ${({ theme }) => theme.rd.shadow.highlight};
  color: ${({ theme }) => theme.rd.color.textPrimary};
  font-family: ${({ theme }) => theme.rd.font.family};
  scrollbar-width: thin;

  @media (max-width: 980px) {
    max-width: none;
    height: auto;
  }
`

// 패널 안 불러오는 중·오류 상태
export const DetailState = styled.div`
  display: grid;
  justify-items: center;
  gap: ${({ theme }) => theme.rd.space.md};
  margin: auto 0;
  padding: 64px ${({ theme }) => theme.rd.space.md};
  color: ${({ theme }) => theme.rd.color.textSecondary};
  font-size: 14px;
  line-height: 20px;
  text-align: center;

  p { margin: 0; }
`
