import styled from 'styled-components'
import { NavLink } from 'react-router-dom'
import logo from '../assets/redesign/logo.png'
import userIcon from '../assets/redesign/icon-user.svg'
import { rdText } from '../styles/theme.js'

const HeaderContainer = styled.header`
  position: relative;
  z-index: 10;
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.rd.space.xl};
  height: ${({ theme }) => theme.rd.layout.headerHeight};
  padding: 0 ${({ theme }) => theme.rd.space.xl};
  border-bottom: 1px solid #ffffff73;
  background: #ffffff1f;
  backdrop-filter: blur(12px);
  color: ${({ theme }) => theme.rd.color.textOnScene};

  .brand { display: flex; flex: 0 0 auto; width: 104px; height: 35px; }
  .brand img { width: 100%; height: 100%; object-fit: contain; }
  nav ul { display: flex; flex-wrap: wrap; gap: 4px 32px; margin: 0; padding: 0; list-style: none; }
  nav li { white-space: nowrap; }
  nav a, nav li[aria-current='page'] {
    display: inline-flex;
    padding: 4px 0;
    color: #ccd1ff;
    font-size: 17px;
    line-height: 22px;
    font-weight: 400;
  }
  nav a:hover { color: ${({ theme }) => theme.rd.color.textOnScene}; }
  nav [aria-current='page'] {
    color: ${({ theme }) => theme.rd.color.textOnScene};
    font-weight: 500;
  }
  nav a:focus-visible { outline: 2px solid ${({ theme }) => theme.rd.color.textOnScene}; outline-offset: 2px; border-radius: 4px; }
  .account { display: flex; align-items: center; gap: 12px; margin-left: auto; }
  p { display: inline-flex; align-items: center; gap: 8px; margin: 0; ${rdText('b1Medium')} line-height: 20px; }
  .user-icon { width: 20px; height: 20px; }
  .logout { display: inline-flex; align-items: center; justify-content: center; width: 36px; height: 36px; padding: 0; border: 0; border-radius: 999px; background: transparent; color: #ccd1ff; cursor: pointer; }
  .logout svg { width: 20px; height: 20px; }
  .logout:hover { background: #ffffff1f; color: ${({ theme }) => theme.rd.color.textOnScene}; }
  .logout:focus-visible { outline: 2px solid ${({ theme }) => theme.rd.color.textOnScene}; outline-offset: 2px; }
  .logout:disabled { opacity: 0.6; cursor: default; }

  @media (max-width: 720px) { gap: 20px; padding: 0 20px; nav ul { column-gap: 20px; } nav a, nav li[aria-current='page'] { font-size: 15px; } }

  @media (max-width: 480px) {
    gap: 12px;
    padding: 0 12px;

    .brand { width: 72px; height: 24px; }
    nav ul { column-gap: 12px; }
    nav a, nav li[aria-current='page'] { font-size: 13px; }
    p { gap: 4px; font-size: 12px; }
    .user-icon { width: 18px; height: 18px; }
    .user-role { display: none; }
    .account { gap: 4px; }
    .logout { width: 32px; height: 32px; }
  }
`

export default function Header({ brand, navigationLabel, userName, userRole, variant = 'user', onLogout, loggingOut }) {
  return (
    <HeaderContainer>
      <div className="brand"><img src={logo} alt={brand} /></div>
      <nav aria-label="주요 메뉴">
        <ul>
          {variant === 'admin' && (
            <>
              <li><NavLink to="/manager/reports">교내 지도</NavLink></li>
              <li><NavLink to="/manager/map" end>지도 관리</NavLink></li>
              <li><NavLink to="/manager/assignment-rules" end>담당 규칙</NavLink></li>
            </>
          )}
          {variant === 'user' && !navigationLabel && (
            <li><NavLink to="/" end>교내 지도</NavLink></li>
          )}
          {navigationLabel && (variant !== 'admin' || navigationLabel !== '교내 지도') && (
            <li aria-current="page">{navigationLabel}</li>
          )}
          <li><NavLink to="/managers" end>담당자 정보</NavLink></li>
        </ul>
      </nav>
      <div className="account">
        <p>
          <img className="user-icon" src={userIcon} alt="" width="20" height="20" />
          {userName}{userRole && <span className="user-role"> ({userRole})</span>}
        </p>
        {onLogout && (
          <button className="logout" type="button" aria-label="로그아웃" title="로그아웃" disabled={loggingOut} onClick={onLogout}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <path d="m16 17 5-5-5-5" />
              <path d="M21 12H9" />
            </svg>
          </button>
        )}
      </div>
    </HeaderContainer>
  )
}
