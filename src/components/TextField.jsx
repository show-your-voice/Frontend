import styled, { css } from 'styled-components'
import { rdText } from '../styles/theme.js'

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.rd.space.xs};
  width: 100%;
`

const Label = styled.label`
  color: ${({ theme }) => theme.rd.color.textPrimary};
  ${rdText('b2Medium')}
`

// 피그마 03 Inputs · Textarea: 모서리 24px, 안쪽 여백 15px 20px, 높이 74px.
const multiline = css`
  height: auto;
  min-height: 74px;
  padding: 15px 20px;
  border-radius: 24px;
  resize: vertical;
`

// 피그마 03 Inputs · Input: 높이 52px 알약형 프로스트 입력칸. 배경은 흐림 효과가 들어간 반투명 흰색이다.
const Input = styled.input`
  display: block;
  width: 100%;
  height: 52px;
  padding: 0 22px;
  border: ${({ theme, $invalid }) =>
    $invalid ? `1.5px solid ${theme.rd.color.danger}` : '1.2px solid #ffffffbf'};
  border-radius: ${({ theme }) => theme.rd.radius.full};
  background: #ffffffd4;
  backdrop-filter: blur(7px);
  box-shadow: 0 4px 14px #3333801a, ${({ theme }) => theme.rd.shadow.highlight};
  color: ${({ theme }) => theme.rd.color.textPrimary};
  font-family: ${({ theme }) => theme.rd.font.family};
  ${rdText('b1')}
  outline: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;

  &::placeholder {
    color: ${({ theme }) => theme.rd.color.textSecondary};
    opacity: 1;
  }

  &:focus {
    border: 1.5px solid ${({ theme, $invalid }) => $invalid ? theme.rd.color.danger : theme.rd.color.borderFocus};
    box-shadow: 0 0 0 3px #6e73f02e, 0 4px 14px #3333801a, ${({ theme }) => theme.rd.shadow.highlight};
  }

  &:disabled {
    opacity: 0.45;
    cursor: default;
  }

  /* 인증을 마친 이메일처럼 더 고칠 수 없는 값은 테두리 없이 흐리게 보인다. */
  &:read-only {
    border-color: transparent;
    background: ${({ theme }) => theme.rd.color.inset};
    box-shadow: none;
    color: ${({ theme }) => theme.rd.color.textSecondary};
  }

  ${({ $multiline }) => $multiline && multiline}
`

const Control = styled.div`
  position: relative;
`

const Helper = styled.p`
  margin: 0;
  color: ${({ theme, $invalid, $success }) =>
    $invalid ? theme.rd.color.danger : $success ? 'var(--rd-status-done-fg)' : theme.rd.color.textSecondary};
  ${rdText('c1Medium')}
  word-break: keep-all;
  overflow-wrap: anywhere;
`

// invalid는 메시지 없이 오류 테두리만 보여야 할 때 쓴다. success는 안내 문구를 완료 색으로 보인다.
export default function TextField({
  id,
  label,
  helper,
  error,
  invalid = Boolean(error),
  success = false,
  multiline = false,
  children,
  ...inputProps
}) {
  const message = error || helper
  const messageId = message ? `${id}-message` : undefined

  return (
    <Field>
      <Label htmlFor={id}>{label}</Label>
      <Control>
        <Input
          as={multiline ? 'textarea' : 'input'}
          id={id}
          $invalid={invalid}
          $multiline={multiline}
          aria-invalid={invalid || undefined}
          aria-describedby={messageId}
          {...inputProps}
        />
        {children}
      </Control>
      {message && (
        <Helper id={messageId} $invalid={Boolean(error)} $success={success}>
          {message}
        </Helper>
      )}
    </Field>
  )
}
