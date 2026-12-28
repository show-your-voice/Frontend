import styled from 'styled-components'
import { rdText } from '../styles/theme.js'

// 피그마 R-08 Title: 밤하늘 배경 위에 흰색 H1 제목과 14px 설명을 8px 간격으로 놓는다.
const Intro = styled.header`
  display: grid;
  gap: ${({ theme }) => theme.rd.space.xs};
  color: ${({ theme }) => theme.rd.color.textOnScene};
  font-family: ${({ theme }) => theme.rd.font.family};
  word-break: keep-all;
  overflow-wrap: anywhere;
`

const Heading = styled.h1`
  margin: 0;
  ${rdText('h1')}

  @media (max-width: 640px) {
    ${rdText('h2')}
  }
`

const Description = styled.p`
  margin: 0;
  ${rdText('b2')}
`

export default function PageIntro({ title, description, headingId }) {
  return (
    <Intro>
      <Heading id={headingId}>{title}</Heading>
      {description && <Description>{description}</Description>}
    </Intro>
  )
}
