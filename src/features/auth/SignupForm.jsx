import { ApiError } from '../../api/client.js'
import lockIcon from '../../assets/redesign/auth/icon-lock.svg'
import userIcon from '../../assets/redesign/auth/icon-user.svg'
import AuthField from './AuthField.jsx'
import AuthLayout, { AuthLink } from './AuthLayout.jsx'
import { signUp } from './authApi.js'
import { LOGIN_ID_RULE, PASSWORD_RULE, signupErrorsFrom, validateSignup } from './authValidation.js'
import EmailVerificationFields from './EmailVerificationFields.jsx'
import useAuthForm from './useAuthForm.js'
import useEmailVerification from './useEmailVerification.js'

export default function SignupForm({ onSignup, onLoginClick }) {
  const verification = useEmailVerification()
  const { values, errors, submitting, handleChange, handleSubmit } = useAuthForm(
    { email: '', loginId: '', name: '', password: '', passwordConfirm: '' },
    validateSignup,
    async (form) => {
      try {
        onSignup(await signUp(form))
      } catch (error) {
        // 인증 후 30분이 지나 서버가 인증을 받지 않으면(E005) 처음부터 다시 인증한다.
        if (error instanceof ApiError && error.code === 'E005') verification.reset()
        return signupErrorsFrom(error)
      }
    },
  )
  function handleEmailChange(event) {
    handleChange(event)
    verification.reset()
  }

  return (
    <AuthLayout
      variant="signup"
      title="회원가입"
      submitLabel="가입하기"
      submitting={submitting}
      submitDisabled={verification.status !== 'verified'}
      formError={verification.errors.form ?? errors.form}
      // 인증번호 입력 중(R-02-2·R-02-3)에는 칸이 늘어나 간격을 9px로 줄인다.
      gap={verification.status === 'sent' ? '9px' : '13px'}
      links={(
        <>
          이미 계정이 있나요?
          <AuthLink onClick={onLoginClick}>로그인</AuthLink>
        </>
      )}
      onSubmit={handleSubmit}
    >
      <EmailVerificationFields
        email={values.email}
        emailError={errors.email}
        onEmailChange={handleEmailChange}
        verification={verification}
      />
      <AuthField
        id="signup-login-id"
        name="loginId"
        label="아이디"
        icon={userIcon}
        placeholder={`아이디 (${LOGIN_ID_RULE})`}
        autoComplete="username"
        maxLength={20}
        value={values.loginId}
        onChange={handleChange}
        error={errors.loginId}
      />
      <AuthField
        id="signup-name"
        name="name"
        label="이름"
        icon={userIcon}
        placeholder="이름"
        autoComplete="name"
        maxLength={50}
        value={values.name}
        onChange={handleChange}
        error={errors.name}
      />
      <AuthField
        id="signup-password"
        name="password"
        type="password"
        label="비밀번호"
        icon={lockIcon}
        placeholder={`비밀번호 (${PASSWORD_RULE})`}
        autoComplete="new-password"
        maxLength={50}
        value={values.password}
        onChange={handleChange}
        error={errors.password}
      />
      <AuthField
        id="signup-password-confirm"
        name="passwordConfirm"
        type="password"
        label="비밀번호 확인"
        icon={lockIcon}
        placeholder="비밀번호 확인"
        autoComplete="new-password"
        maxLength={50}
        value={values.passwordConfirm}
        onChange={handleChange}
        error={errors.passwordConfirm}
      />
    </AuthLayout>
  )
}
