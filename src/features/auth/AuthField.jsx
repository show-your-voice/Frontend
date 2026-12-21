import { useState } from 'react'
import styled, { css } from 'styled-components'
import eyeIcon from '../../assets/redesign/auth/icon-eye.svg'
import eyeOffIcon from '../../assets/redesign/auth/icon-eye-off.svg'
import { rdText } from '../../styles/theme.js'

// 피그마 Auth 입력칸: 앞쪽 아이콘이 있는 알약 모양 프로스트 입력칸.
// 라벨은 시안에서 숨겨져 있어 화면에는 감추고 스크린 리더에만 읽힌다.
const Label = styled.label`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`

const Control = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  /* 입력칸 높이는 카드가 정한다(로그인 52px, 회원가입 46px). */
  height: var(--auth-field-height, 52px);
  padding: 0 20px;
  border: 1.2px solid #ffffffbf;
  border-radius: ${({ theme }) => theme.rd.radius.full};
  background: #ffffffe0;
  box-shadow: 0 4px 14px #3333801a, inset 0 1px 0 #ffffff99;
  backdrop-filter: blur(7px);
  transition: border-color 0.15s ease, box-shadow 0.15s ease;

  &:focus-within {
    border-color: ${({ theme }) => theme.rd.color.borderFocus};
    box-shadow: 0 4px 14px #3333801a, inset 0 1px 0 #ffffff99, 0 0 0 3px #6e73f040;
  }

  ${({ $invalid }) => $invalid && css`
    &,
    &:focus-within {
      border: 1.5px solid ${({ theme }) => theme.rd.color.danger};
    }
  `}
`

const Icon = styled.img`
  flex-shrink: 0;
  width: 20px;
  height: 20px;
`

const Input = styled.input`
  flex: 1;
  min-width: 0;
  height: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  color: ${({ theme }) => theme.rd.color.textPrimary};
  ${rdText('b1')}
  outline: none;

  &::placeholder {
    color: ${({ theme }) => theme.rd.color.textSecondary};
    opacity: 1;
  }

  /* 인증을 마친 이메일처럼 더 고칠 수 없는 값은 보조 글자색으로 흐리게 보인다. */
  &:read-only {
    color: ${({ theme }) => theme.rd.color.textSecondary};
    cursor: default;
  }
`

const Toggle = styled.button`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  margin-right: -4px;
  padding: 0;
  border: 0;
  border-radius: ${({ theme }) => theme.rd.radius.full};
  background: transparent;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.rd.color.borderFocus};
  }

  img {
    width: 20px;
    height: 20px;
  }
`

// 오류는 시안처럼 위험 색이다. 안내·완료 문구는 보라 유리 카드 위에서 읽히도록 기본 글자색을 쓴다.
function noteColor(theme, tone) {
  return tone === 'error' ? theme.rd.color.danger : theme.rd.color.textPrimary
}

// 시안의 Note: 칸 바로 아래 12px 안내·오류 문구. 카드의 간격으로 칸과 떨어진다.
export const Note = styled.p`
  margin: 0;
  color: ${({ theme, $tone }) => noteColor(theme, $tone)};
  ${rdText('c1Medium')}
  line-height: 1.2;
  word-break: keep-all;
  overflow-wrap: anywhere;
`

// error가 있으면 오류 테두리와 문구, 없으면 helper를 success 여부에 따라 안내·완료 색으로 보인다.
// invalid는 메시지 없이 오류 테두리만 보여야 할 때 쓴다. children은 입력칸 오른쪽 끝(타이머·버튼)에 놓인다.
export default function AuthField({
  ref,
  id,
  label,
  icon,
  type = 'text',
  helper,
  error,
  invalid = Boolean(error),
  success = false,
  children,
  ...inputProps
}) {
  const [revealed, setRevealed] = useState(false)
  const password = type === 'password'
  const message = error || helper
  const messageId = message ? `${id}-message` : undefined
  const tone = error ? 'error' : success ? 'success' : 'info'

  return (
    <>
      <Control $invalid={invalid}>
        <Label htmlFor={id}>{label}</Label>
        <Icon src={icon} width="20" height="20" alt="" />
        <Input
          ref={ref}
          id={id}
          type={password && revealed ? 'text' : type}
          aria-invalid={invalid || undefined}
          aria-describedby={messageId}
          {...inputProps}
        />
        {password && (
          <Toggle
            type="button"
            aria-label={revealed ? '비밀번호 숨기기' : '비밀번호 보기'}
            aria-pressed={revealed}
            onClick={() => setRevealed((current) => !current)}
          >
            <img src={revealed ? eyeIcon : eyeOffIcon} width="20" height="20" alt="" />
          </Toggle>
        )}
        {children}
      </Control>
      {message && <Note id={messageId} $tone={tone} role={error ? 'alert' : undefined}>{message}</Note>}
    </>
  )
}
