import styled from 'styled-components'
import lockIcon from '../../assets/redesign/auth/icon-lock.svg'
import mailIcon from '../../assets/redesign/auth/icon-mail.svg'
import Button from '../../components/Button.jsx'
import { rdText } from '../../styles/theme.js'
import AuthField from './AuthField.jsx'
import { AuthLink } from './AuthLayout.jsx'
import { CODE_RULE, CODE_SENT, EMAIL_VERIFIED } from './authValidation.js'

// 시안의 "Button · 인증번호 받기": 입력칸과 같은 높이의 전체 폭 Secondary 버튼.
const SendButton = styled(Button)`
  height: var(--auth-field-height, 46px);
`

// 입력칸 오른쪽 끝에 붙는 작은 확인 버튼. 칸 높이(46px) 안에 들어가도록 줄인다.
const ConfirmButton = styled(Button)`
  height: 32px;
  margin-right: -8px;
  padding: 0 14px;
`

const Timer = styled.span`
  flex-shrink: 0;
  color: ${({ theme }) => theme.rd.color.brand};
  ${rdText('b2Medium')}
  font-variant-numeric: tabular-nums;
`

const Resend = styled(AuthLink)`
  flex-shrink: 0;
  color: ${({ theme }) => theme.rd.color.textLink};
`

function formatTime(seconds) {
  const minutes = String(Math.floor(seconds / 60)).padStart(2, '0')
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}`
}

// Enter는 가입 제출 대신 이 칸의 동작(번호 받기·확인)을 실행한다.
function onEnter(action) {
  return (event) => {
    if (event.key !== 'Enter') return
    event.preventDefault()
    action()
  }
}

// 피그마 R-02 기본 → R-02-1 인증 요청 → R-02-2 번호 입력 → R-02-3 불일치 → R-02-4 인증 완료
// 칸에 속하지 않은 오류(errors.form)는 폼 공통 오류 자리에 보이도록 SignupForm이 넘긴다.
export default function EmailVerificationFields({ email, emailError, onEmailChange, verification }) {
  const { status, code, errors, secondsLeft, canConfirm, sending, verifying, codeRef } = verification
  const verified = status === 'verified'
  const sent = status === 'sent'
  const emailHelper = verified ? EMAIL_VERIFIED : sent ? CODE_SENT : undefined
  const send = () => verification.send(email)
  const confirm = () => verification.confirm(email)

  return (
    <>
      <AuthField
        id="signup-email"
        name="email"
        type="email"
        label="이메일"
        icon={mailIcon}
        placeholder="이메일 (@dsm.hs.kr)"
        autoComplete="email"
        value={email}
        onChange={onEmailChange}
        onKeyDown={verified ? undefined : onEnter(send)}
        readOnly={verified}
        helper={emailHelper}
        success={verified}
        error={errors.email ?? emailError}
      >
        {sent && (
          <Resend disabled={sending} aria-busy={sending} onClick={send}>
            재전송
          </Resend>
        )}
      </AuthField>
      {/* 이메일을 입력하기 시작하면(R-02-1) 인증번호 받기 버튼이 나타난다. */}
      {!sent && !verified && email.trim() && (
        <SendButton variant="secondary" fullWidth disabled={sending} aria-busy={sending} onClick={send}>
          인증번호 받기
        </SendButton>
      )}
      {sent && (
        <AuthField
          ref={codeRef}
          id="signup-code"
          name="code"
          label="인증번호"
          icon={lockIcon}
          placeholder="인증번호 6자리"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          value={code}
          onChange={(event) => verification.changeCode(event.target.value)}
          onKeyDown={onEnter(confirm)}
          helper={CODE_RULE}
          error={errors.code}
        >
          <Timer role="timer" aria-label={`남은 시간 ${formatTime(secondsLeft)}`}>
            {formatTime(secondsLeft)}
          </Timer>
          <ConfirmButton size="small" disabled={!canConfirm} aria-busy={verifying} onClick={confirm}>
            확인
          </ConfirmButton>
        </AuthField>
      )}
    </>
  )
}
