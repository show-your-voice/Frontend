import styled, { css } from 'styled-components'
import sparkle from '../../assets/auth/sparkle.svg'
import authBackground from '../../assets/redesign/auth/auth-background.png'
import snowCap from '../../assets/redesign/auth/snow-cap.png'
import logo from '../../assets/redesign/logo.png'
import Button from '../../components/Button.jsx'
import { rdText } from '../../styles/theme.js'
import { Note } from './AuthField.jsx'

// 피그마 R-01(로그인)·R-02(회원가입) 1440×810 시안의 수치다.
// login: 큰 로고 + 소개 문구, signup: 작은 로고 + 반짝이 제목. 카드 폭·여백·간격도 시안마다 다르다.
const variants = {
  login: {
    pageTop: '71.5px',
    logoWidth: '460px',
    headerGap: '9.5px',
    cardTop: '62px',
    cardWidth: '421px',
    cardPadding: '42px 35.5px 34px',
    fieldHeight: '52px',
    actionOffset: '6px',
  },
  signup: {
    pageTop: '35.7px',
    logoWidth: '290px',
    headerGap: '22.6px',
    cardTop: '29px',
    cardWidth: '445px',
    cardPadding: '53px 41px 34px',
    fieldHeight: '46px',
    actionOffset: '14px',
  },
}

// 시안의 Snow Cap 인스턴스는 카드보다 14px 왼쪽, 카드 폭의 106.5%이고 높이의 62.6%만큼 카드 위로 올라온다.
// 회원가입용(472.7)과 로그인용(448.3)은 같은 이미지를 비율만 키운 것이라 한 에셋을 쓴다.
const SNOW_CAP_RATIO = 448.32 / 100.4

const Page = styled.main`
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 100dvh;
  padding: ${({ $variant }) => variants[$variant].pageTop} ${({ theme }) => theme.rd.space.md} 20px;
  background: url(${authBackground}) center / cover no-repeat fixed, ${({ theme }) => theme.rd.color.sceneTop};
  font-family: ${({ theme }) => theme.rd.font.family};
  color-scheme: light;

  @media (max-width: 520px) {
    padding-top: ${({ theme }) => theme.rd.space.lg};
  }
`

const Brand = styled.header`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${({ $variant }) => variants[$variant].headerGap};
  width: 100%;
  text-align: center;
`

const Logo = styled.img`
  display: block;
  width: ${({ $variant }) => variants[$variant].logoWidth};
  max-width: 80%;
  height: auto;
  aspect-ratio: 3;
  object-fit: contain;
`

const Tagline = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.rd.color.textOnScene};
  font-size: 19px;
  font-weight: 500;
  line-height: 22px;
  word-break: keep-all;
`

const TitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 40px;

  img {
    width: 26px;
    height: 26px;
    /* 기존 반짝이 에셋을 시안의 흰 반짝이처럼 보이게 흰색으로 바꾼다. */
    filter: brightness(0) invert(1);
  }
`

const Title = styled.h1`
  margin: 0;
  color: ${({ theme }) => theme.rd.color.textOnScene};
  font-size: 28px;
  font-weight: 700;
  line-height: 30px;
`

const HiddenTitle = styled.h1`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`

const CardArea = styled.div`
  position: relative;
  width: 100%;
  max-width: ${({ $variant }) => variants[$variant].cardWidth};
  margin-top: ${({ $variant }) => variants[$variant].cardTop};
`

// 시안의 Login/Signup Card: 위→아래 보라 그라데이션 유리 카드. 양 끝은 SnowCap 그림이 있어 내리는 눈은 가운데에만 쌓인다.
const Card = styled.form.attrs({ 'data-snow-surface': '', 'data-snow-inset': '0.2 0.27' })`
  --auth-field-height: ${({ $variant }) => variants[$variant].fieldHeight};

  position: relative;
  display: flex;
  flex-direction: column;
  gap: ${({ $gap }) => $gap};
  width: 100%;
  padding: ${({ $variant }) => variants[$variant].cardPadding};
  border: 1.5px solid ${({ theme }) => theme.rd.color.borderGlass};
  border-radius: 40px;
  background: linear-gradient(180deg, #8080e085, #c7c7f780);
  box-shadow: 0 12px 32px #33339940, inset 0 1px 0 #ffffffb3;
  backdrop-filter: blur(12px);

  @media (max-width: 520px) {
    padding-right: 24px;
    padding-left: 24px;
  }
`

const SnowCap = styled.div`
  position: absolute;
  z-index: 1;
  top: 0;
  left: -3.33%;
  width: 106.49%;
  aspect-ratio: ${SNOW_CAP_RATIO};
  overflow: hidden;
  pointer-events: none;
  transform: translateY(-62.6%);

  img {
    position: absolute;
    top: -23.62%;
    left: -0.78%;
    width: 101.48%;
    height: 157.29%;
    max-width: none;
    object-fit: cover;
  }
`

const Action = styled.div`
  padding-top: ${({ $variant }) => variants[$variant].actionOffset};
`

const Links = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding-top: ${({ $variant }) => variants[$variant].actionOffset};
  color: ${({ theme }) => theme.rd.color.textSecondary};
  ${rdText('b2')}
`

const linkLook = css`
  padding: 0;
  border: 0;
  background: transparent;
  color: ${({ theme }) => theme.rd.color.textSecondary};
  ${rdText('b2Medium')}
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.rd.color.borderFocus};
    outline-offset: 2px;
  }
`

export const AuthLink = styled.button.attrs({ type: 'button' })`
  ${linkLook}
`

export default function AuthLayout({
  variant = 'login',
  title,
  submitLabel,
  submitting = false,
  submitDisabled = false,
  formError,
  gap = variant === 'login' ? '17px' : '13px',
  links,
  onSubmit,
  children,
}) {
  return (
    <Page $variant={variant}>
      <Brand $variant={variant}>
        <Logo src={logo} width="460" height="153" alt="너목보" $variant={variant} />
        {variant === 'login' ? (
          <>
            <HiddenTitle id="auth-title">{title}</HiddenTitle>
            <Tagline>
              교내 불편함을 지도 위에서
              <br />
              바로 신고하고 확인하세요
            </Tagline>
          </>
        ) : (
          <TitleRow>
            <img src={sparkle} width="26" height="26" alt="" />
            <Title id="auth-title">{title}</Title>
            <img src={sparkle} width="26" height="26" alt="" />
          </TitleRow>
        )}
      </Brand>
      <CardArea $variant={variant}>
        <Card noValidate onSubmit={onSubmit} aria-labelledby="auth-title" $variant={variant} $gap={gap}>
          {children}
          {formError && <Note $tone="error" role="alert">{formError}</Note>}
          <Action $variant={variant}>
            <Button type="submit" fullWidth disabled={submitting || submitDisabled} aria-busy={submitting}>
              {submitLabel}
            </Button>
          </Action>
          <Links $variant={variant}>{links}</Links>
        </Card>
        <SnowCap aria-hidden="true">
          <img src={snowCap} width="2128" height="739" alt="" />
        </SnowCap>
      </CardArea>
    </Page>
  )
}
