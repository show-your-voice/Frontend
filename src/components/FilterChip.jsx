import styled from 'styled-components'
import { rdText } from '../styles/theme.js'

// 피그마 02 Actions · Chip: 34px 알약형. 미선택은 프로스트 패널, 선택은 브랜드 색 배경이다.
const Chip = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 34px;
  padding: 0 ${({ theme }) => theme.rd.space.md};
  border: 1px solid ${({ $selected }) => $selected ? 'transparent' : '#ffffffcc'};
  border-radius: ${({ theme }) => theme.rd.radius.full};
  background: ${({ theme, $selected }) => $selected ? theme.rd.color.brand : theme.rd.color.frostPanel};
  backdrop-filter: ${({ $selected }) => $selected ? 'none' : 'blur(8px)'};
  box-shadow: ${({ theme, $selected }) => $selected ? 'none' : theme.rd.shadow.highlight};
  color: ${({ theme, $selected }) => $selected ? theme.rd.color.textOnBrand : theme.rd.color.textSecondary};
  font-family: ${({ theme }) => theme.rd.font.family};
  ${rdText('b2Medium')}
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.15s ease;

  &:hover {
    background: ${({ theme, $selected }) => $selected ? theme.rd.color.brandPressed : theme.rd.color.solid};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.rd.color.borderFocus};
    outline-offset: 3px;
  }

  @media (max-width: 640px) { padding-inline: ${({ theme }) => theme.rd.space.sm}; }
`

export default function FilterChip({ children, selected = false, onClick }) {
  return (
    <Chip type="button" $selected={selected} aria-pressed={selected} onClick={onClick}>
      {children}
    </Chip>
  )
}
