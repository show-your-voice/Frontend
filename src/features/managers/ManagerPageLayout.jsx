import styled from 'styled-components'
import { rdText } from '../../styles/theme.js'

// 피그마 R-08: 헤더 아래 24px, 1440px 화면에서 좌우 120px을 비운 1200px 콘텐츠 폭.
export const Page = styled.main`
  min-height: calc(100dvh - ${({ theme }) => theme.rd.layout.headerHeight});
  padding: ${({ theme }) => theme.rd.space.lg} ${({ theme }) => theme.rd.layout.pageInset} 80px;
  color: ${({ theme }) => theme.rd.color.textOnScene};
  font-family: ${({ theme }) => theme.rd.font.family};

  @media (max-width: 640px) {
    padding: ${({ theme }) => theme.rd.space.lg} ${({ theme }) => theme.rd.space.md} 40px;
  }
`

// 제목 묶음과 표 사이 간격은 피그마 기준 30px이다.
export const Content = styled.div`
  display: grid;
  gap: 30px;
  width: 100%;
  max-width: 1200px;
  margin-inline: auto;

  @media (max-width: 640px) {
    gap: ${({ theme }) => theme.rd.space.lg};
  }
`

// 표와 같은 프로스트 글래스 패널. 표·목록·안내 문구를 모두 이 패널 위에 놓는다.
export const GlassPanel = styled.section.attrs({ 'data-snow-surface': '' })`
  overflow: hidden;
  border: 1.5px solid #ffffffbf;
  border-radius: 24px;
  background: ${({ theme }) => theme.rd.color.frostPanel};
  backdrop-filter: blur(12px);
  box-shadow: ${({ theme }) => theme.rd.shadow.panel}, ${({ theme }) => theme.rd.shadow.highlight};
  color: ${({ theme }) => theme.rd.color.textPrimary};
`

// 불러오는 중·빈 목록·오류 안내를 패널 안 가운데에 보인다.
export const StateMessage = styled.div`
  display: grid;
  justify-items: center;
  gap: ${({ theme }) => theme.rd.space.md};
  padding: 48px ${({ theme }) => theme.rd.space.lg};
  color: ${({ theme }) => theme.rd.color.textSecondary};
  ${rdText('b1')}
  text-align: center;
  word-break: keep-all;
  overflow-wrap: anywhere;

  p { margin: 0; }
  button { width: auto; }
`
