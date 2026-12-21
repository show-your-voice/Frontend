import styled from 'styled-components'
import { rdText } from '../styles/theme.js'

// 피그마 Button Style=Secondary를 폭 100% 버튼으로 쓴다. large는 Large(52px), 기본은 Medium(40px) 크기다.
const Button = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: ${({ $large }) => $large ? '52px' : '40px'};
  padding: ${({ theme }) => theme.rd.space.xs} ${({ theme, $large }) => $large ? theme.rd.space.xl : theme.rd.space.lg};
  border: 1px solid ${({ theme, $danger, $tonal }) =>
    $tonal ? 'transparent' : $danger ? theme.rd.color.danger : theme.rd.color.borderStrong};
  border-radius: ${({ theme }) => theme.rd.radius.full};
  background: ${({ theme, $tonal }) => $tonal ? theme.rd.color.dangerSoft : theme.rd.color.input};
  color: ${({ theme, $danger }) => $danger ? theme.rd.color.danger : theme.rd.color.textPrimary};
  font-family: ${({ theme }) => theme.rd.font.family};
  ${({ $large }) => rdText($large ? 'b1Medium' : 'b2Medium')}
  cursor: pointer;
  transition: background-color 0.15s ease;

  &:hover:not(:disabled),
  &:active:not(:disabled) {
    background: ${({ theme, $danger }) => $danger ? theme.rd.color.dangerSoft : theme.rd.color.brandSoft};
  }

  &:active:not(:disabled) {
    filter: brightness(0.97);
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.rd.color.borderFocus};
    outline-offset: 3px;
  }

  &:disabled {
    opacity: 0.45;
    cursor: default;
  }
`

export default function OutlineButton({ children, danger = false, large = false, tonal = false, ...props }) {
  return (
    <Button type="button" $danger={danger} $large={large} $tonal={tonal} {...props}>
      {children}
    </Button>
  )
}
