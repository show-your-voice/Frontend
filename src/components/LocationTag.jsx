import styled from 'styled-components'
import { rdText } from '../styles/theme.js'

// 피그마 02 Actions · Place Badge: 26px 알약형, 연한 브랜드 배경에 12px 링크 색 글자.
const Tag = styled.span`
  display: inline-flex;
  align-items: center;
  max-width: 100%;
  min-height: 26px;
  padding: 5px 10px;
  border-radius: ${({ theme }) => theme.rd.radius.full};
  background: ${({ theme }) => theme.rd.color.brandSoft};
  color: ${({ theme }) => theme.rd.color.textLink};
  font-family: ${({ theme }) => theme.rd.font.family};
  ${rdText('c1Medium')}
  word-break: keep-all;
  overflow-wrap: anywhere;
`

export default function LocationTag({ children }) {
  return <Tag>{children}</Tag>
}
