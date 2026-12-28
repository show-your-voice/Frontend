import styled from 'styled-components'

// 피그마 아이콘 SVG를 마스크로 써서 모양은 그대로 두고 색만 currentColor로 바꾼다.
const MapIcon = styled.span.attrs({ 'aria-hidden': true })`
  display: inline-block;
  flex: 0 0 auto;
  width: ${({ $size }) => $size}px;
  height: ${({ $size }) => $size}px;
  background: currentColor;
  -webkit-mask: url("${({ $src }) => $src}") center / contain no-repeat;
  mask: url("${({ $src }) => $src}") center / contain no-repeat;
`

export default MapIcon
