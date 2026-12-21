import styled from 'styled-components'
import { rdText } from '../styles/theme.js'

// 피그마 R-05-1 예외처리처럼 아이콘 없이 12px 위험 색 문구만 보인다.
const Message = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.rd.color.danger};
  ${rdText('c1Medium')}
  word-break: keep-all;
  overflow-wrap: anywhere;
`

export default function FieldError({ id, children }) {
  if (!children) return null

  return (
    <Message id={id} role="alert">
      {children}
    </Message>
  )
}
