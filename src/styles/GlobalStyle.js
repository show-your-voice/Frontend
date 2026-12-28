import { createGlobalStyle } from 'styled-components'
import pageBackground from '../assets/redesign/page-background.png'

export const GlobalStyle = createGlobalStyle`
  :root {
    color-scheme: light;

    --surface-primary: #ffffff;
    --surface-secondary: #f7f6f4;
    --surface-elevated: #ffffff;
    --surface-warm: #f5f2ef;
    --text-primary: #111111;
    --text-secondary: #4e4e4e;
    --text-tertiary: #777169;
    --border-default: #e5e2dd;
    --border-subtle: rgba(0, 0, 0, 0.05);
    --accent-primary: #111111;
    --accent-warm: #e9ded4;
    --focus-ring: rgba(70, 130, 210, 0.5);
    --status-success: #2e7d55;
    --status-warning: #9a6a1f;
    --status-error: #b3403d;

    --space-1: 4px;
    --space-2: 8px;
    --space-3: 12px;
    --space-4: 16px;
    --space-5: 20px;
    --space-6: 24px;
    --space-8: 32px;
    --space-10: 40px;
    --space-12: 48px;
    --space-16: 64px;
    --space-20: 80px;

    --radius-sm: 8px;
    --radius-md: 16px;
    --radius-lg: 24px;
    --radius-full: 9999px;

    --shadow-card: 0 0 0 1px rgba(0, 0, 0, 0.04), 0 8px 28px rgba(78, 50, 23, 0.06);
    --shadow-warm-lift: 0 10px 30px rgba(78, 50, 23, 0.08);

    /* 리디자인(겨울 밤) 시맨틱 토큰. 피그마 'Color · Semantic' 변수와 이름을 맞춘다. */
    --rd-bg-scene-top: #12104a;
    --rd-bg-scene-mid: #2b2a9a;
    --rd-bg-scene-bottom: #6e73f0;
    --rd-surface-glass: #f4f4ffe0;
    --rd-surface-glass-strong: #fffffff5;
    --rd-surface-glass-dark: #12104a8c;
    --rd-surface-frost-panel: #ffffffd6;
    --rd-surface-solid: #fffffff2;
    --rd-surface-input: #ffffffeb;
    --rd-surface-inset: #e8e9ff;
    --rd-surface-overlay: #12104a99;
    --rd-text-primary: #1b1a3f;
    --rd-text-secondary: #4e5074;
    --rd-text-on-brand: #ffffff;
    --rd-text-on-scene: #ffffff;
    --rd-text-link: #5558de;
    --rd-text-disabled: #b3b3d1;
    --rd-brand-primary: #5558de;
    --rd-brand-primary-pressed: #4244c8;
    --rd-brand-soft: #e8e9ff;
    --rd-brand-disabled: #d3d5fd;
    --rd-border-default: #d3d5fd;
    --rd-border-strong: #8f94f7;
    --rd-border-focus: #6e73f0;
    --rd-border-glass: #ffffff99;
    --rd-status-received-bg: #fff0d6;
    --rd-status-received-fg: #b86f00;
    --rd-status-received-dot: #ffb84d;
    --rd-status-progress-bg: #ece6ff;
    --rd-status-progress-fg: #5b3fc4;
    --rd-status-progress-dot: #8b6cf0;
    --rd-status-done-bg: #d9f7f0;
    --rd-status-done-fg: #1e8f7b;
    --rd-status-done-dot: #3fcfb4;
    --rd-feedback-danger: #c42f6f;
    --rd-feedback-danger-soft: #fce6ef;
    --rd-pin-low: #b4b7fb;
    --rd-pin-mid: #8b6cf0;
    --rd-pin-high: #5558de;
    --rd-accent-glow: #ffb84d;
    --rd-accent-aurora: #3fcfb4;
    --rd-indigo-700: #4244c8;
    --rd-glow-primary: 0 6px 18px #6e73f08c;
    --rd-shadow-panel: 0 12px 32px #1a1a6624;
    --rd-highlight-inset: inset 0 1px 0 #ffffff99;

    font-family: ${({ theme }) => theme.report.font.family};
    background: var(--surface-primary);
    color: var(--text-primary);
    font-synthesis: none;
    text-rendering: optimizeLegibility;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }


  * {
    box-sizing: border-box;
  }

  html {
    min-width: 320px;
    background: var(--rd-bg-scene-top);
  }

  body {
    margin: 0;
    min-width: 320px;
    min-height: 100dvh;
    color: var(--rd-text-primary);
    /* 모든 화면이 같은 겨울 밤 배경 위에 글래스 패널을 띄운다. */
    background:
      url(${pageBackground}) center / cover no-repeat fixed,
      linear-gradient(180deg, var(--rd-bg-scene-top), var(--rd-bg-scene-mid) 55%, var(--rd-bg-scene-bottom));
  }

  body,
  button,
  input,
  textarea,
  select {
    font: inherit;
  }

  button,
  a {
    -webkit-tap-highlight-color: transparent;
  }

  a {
    color: inherit;
    text-decoration: none;
  }

  img,
  svg {
    display: block;
    max-width: 100%;
  }

  #root {
    min-height: 100dvh;
  }

  ::selection {
    background: var(--rd-brand-soft);
    color: var(--rd-text-primary);
  }

  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      scroll-behavior: auto !important;
      animation-duration: 0.001ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.001ms !important;
    }
  }
`
