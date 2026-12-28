import styled, { css } from 'styled-components'
import { rdText } from '../styles/theme.js'

// 피그마 02 Actions · Button: Large 52px / Medium 40px, 좌우 여백은 32px / 24px이다.
const large = css`
  min-width: 0;
  height: 52px;
  padding: 0 ${({ theme }) => theme.rd.space.xl};
  ${rdText('b1Medium')}
`

const medium = css`
  min-width: 0;
  height: 40px;
  padding: 0 ${({ theme }) => theme.rd.space.lg};
  ${rdText('b2Medium')}
`

// 피그마에 없는 작은 크기. 목록 행 안의 보조 동작처럼 좁은 곳에서만 쓴다.
const small = css`
  min-width: 0;
  height: 36px;
  padding: 0 ${({ theme }) => theme.rd.space.md};
  ${rdText('b2Medium')}
`

const sizes = { large, medium, small }

const primary = css`
  background: ${({ theme }) => theme.rd.color.brand};
  color: ${({ theme }) => theme.rd.color.textOnBrand};
  box-shadow: ${({ theme }) => theme.rd.shadow.glowPrimary};

  &:hover:not(:disabled),
  &:active:not(:disabled) {
    background: ${({ theme }) => theme.rd.color.brandPressed};
  }

  &:disabled { box-shadow: none; }
`

const secondary = css`
  border: 1px solid ${({ theme }) => theme.rd.color.borderStrong};
  background: ${({ theme }) => theme.rd.color.input};
  color: ${({ theme }) => theme.rd.color.textPrimary};

  &:hover:not(:disabled),
  &:active:not(:disabled) {
    background: ${({ theme }) => theme.rd.color.brandSoft};
  }
`

const ghost = css`
  background: transparent;
  color: ${({ theme }) => theme.rd.color.textLink};

  &:hover:not(:disabled),
  &:active:not(:disabled) {
    background: ${({ theme }) => theme.rd.color.brandSoft};
  }
`

const danger = css`
  background: ${({ theme }) => theme.rd.color.danger};
  color: ${({ theme }) => theme.rd.color.textOnBrand};

  &:hover:not(:disabled),
  &:active:not(:disabled) {
    filter: brightness(0.92);
  }
`

// 기존 text 변형은 크기와 상관없이 글자 링크처럼 좁게 쓰여 왔으므로 Ghost 색에 좁은 여백을 유지한다.
const text = css`
  ${ghost}
  height: auto;
  min-height: 32px;
  padding: 0 4px;
  ${rdText('b2Medium')}

  &:hover:not(:disabled),
  &:active:not(:disabled) {
    background: transparent;
    text-decoration: underline;
  }
`

// neutral(취소 등 보조 동작)은 피그마 Secondary, ghost·danger는 피그마 같은 이름의 스타일이다.
const variants = { primary, secondary, neutral: secondary, text, ghost, danger }

const StyledButton = styled.button`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: ${({ $fullWidth }) => $fullWidth ? '100%' : 'auto'};
  border: 0;
  border-radius: ${({ theme }) => theme.rd.radius.full};
  font-family: ${({ theme }) => theme.rd.font.family};
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.15s ease, filter 0.15s ease;

  ${({ $size }) => sizes[$size] ?? large}
  ${({ $variant }) => variants[$variant] ?? primary}

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.rd.color.borderFocus};
    outline-offset: 3px;
  }

  /* 비활성 상태는 피그마처럼 같은 색을 45% 불투명도로 흐리게 보인다. */
  &:disabled {
    opacity: 0.45;
    cursor: default;
  }
`

export default function Button({
  children,
  variant = 'primary',
  size = 'large',
  fullWidth = variant === 'primary' && size === 'large',
  type = 'button',
  ...props
}) {
  return (
    <StyledButton type={type} $variant={variant} $size={size} $fullWidth={fullWidth} {...props}>
      {children}
    </StyledButton>
  )
}
