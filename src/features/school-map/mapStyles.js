import { rdText } from '../../styles/theme.js'

// 장소 선택 알약. 선택되면 브랜드색 + 글로우, 아니면 반투명 프로스트 패널.
export const placePill = ({ theme, $selected }) => `
  position: relative;
  display: inline-flex;
  box-sizing: border-box;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 40px;
  padding: 0 16px;
  border: 1px solid ${$selected ? 'transparent' : '#ffffffcc'};
  border-radius: ${theme.rd.radius.full};
  background: ${$selected ? theme.rd.color.brand : theme.rd.color.frostPanel};
  box-shadow: ${$selected ? theme.rd.shadow.glowPrimary : theme.rd.shadow.highlight};
  backdrop-filter: ${$selected ? 'none' : 'blur(8px)'};
  color: ${$selected ? theme.rd.color.textOnBrand : theme.rd.color.textPrimary};
  font: inherit;
  ${rdText('b2Medium')}
  white-space: nowrap;
  cursor: pointer;

  &:hover { background: ${$selected ? theme.rd.color.brandPressed : theme.rd.color.solid}; }
  &:focus-visible { outline: 2px solid ${theme.rd.color.borderFocus}; outline-offset: 3px; }
`
