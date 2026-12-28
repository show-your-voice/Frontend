import lockIcon from '../../assets/redesign/auth/icon-lock.svg'
import userIcon from '../../assets/redesign/auth/icon-user.svg'
import AuthField from './AuthField.jsx'
import AuthLayout, { AuthLink } from './AuthLayout.jsx'
import { login } from './authApi.js'
import { loginErrorsFrom, validateLogin } from './authValidation.js'
import useAuthForm from './useAuthForm.js'

export default function LoginForm({ onLogin, onSignupClick }) {
  const { values, errors, submitting, handleChange, handleSubmit } = useAuthForm(
    { loginId: '', password: '' },
    validateLogin,
    async (credentials) => {
      try {
        onLogin(await login(credentials))
      } catch (error) {
        return loginErrorsFrom(error)
      }
    },
  )

  return (
    <AuthLayout
      variant="login"
      title="로그인"
      submitLabel="로그인"
      submitting={submitting}
      formError={errors.form}
      links={<AuthLink onClick={onSignupClick}>회원가입</AuthLink>}
      onSubmit={handleSubmit}
    >
      {/* 시안은 이메일 칸이지만 로그인 API가 아이디(loginId)를 받으므로 아이디 칸으로 둔다. */}
      <AuthField
        id="login-id"
        name="loginId"
        label="아이디"
        icon={userIcon}
        placeholder="아이디"
        autoComplete="username"
        value={values.loginId}
        onChange={handleChange}
        error={errors.loginId}
      />
      {/* 로그인 실패(R-01-1)는 비밀번호 칸만 오류 테두리와 문구로 보인다. */}
      <AuthField
        id="login-password"
        name="password"
        type="password"
        label="비밀번호"
        icon={lockIcon}
        placeholder="비밀번호"
        autoComplete="current-password"
        value={values.password}
        onChange={handleChange}
        error={errors.password || errors.failure}
      />
    </AuthLayout>
  )
}
