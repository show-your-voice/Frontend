import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import styled from 'styled-components'
import { rdText } from '../styles/theme.js'

// 피그마 04 Feedback · Dialog: 폭 400px, 안쪽 여백 32px, 거의 불투명한 흰 글래스 패널.
const Dialog = styled.dialog`
  width: calc(100% - ${({ theme }) => theme.rd.space.xl});
  max-width: 400px;
  max-height: calc(100dvh - ${({ theme }) => theme.rd.space.xl});
  margin: auto;
  padding: ${({ theme }) => theme.rd.space.xl};
  overflow-y: auto;
  border: 1px solid ${({ theme }) => theme.rd.color.borderGlass};
  border-radius: 24px;
  background: ${({ theme }) => theme.rd.color.glassStrong};
  box-shadow: ${({ theme }) => theme.rd.shadow.panel}, ${({ theme }) => theme.rd.shadow.highlight};
  color: ${({ theme }) => theme.rd.color.textPrimary};
  font-family: ${({ theme }) => theme.rd.font.family};
  ${rdText('b2')}
  color-scheme: light;

  &::backdrop {
    background: ${({ theme }) => theme.rd.color.overlay};
    backdrop-filter: blur(2px);
  }

  @media (max-width: 480px) {
    padding: ${({ theme }) => theme.rd.space.lg};
  }
`

const Title = styled.h2`
  margin: 0;
  color: ${({ theme }) => theme.rd.color.textPrimary};
  ${rdText('h3')}
  word-break: keep-all;
  overflow-wrap: anywhere;
`

const Description = styled.p`
  margin: 4px 0 0;
  color: ${({ theme }) => theme.rd.color.textSecondary};
  ${rdText('b2')}
  word-break: keep-all;
  overflow-wrap: anywhere;
`

export default function Modal({ title, description, onClose, children, className, initialFocusRef }) {
  const dialogRef = useRef(null)
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow

    dialog.showModal()
    document.body.style.overflow = 'hidden'
    initialFocusRef?.current?.focus({ preventScroll: true })

    return () => {
      dialog.close()
      document.body.style.overflow = previousOverflow
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true })
    }
  }, [initialFocusRef])

  function cancel(event) {
    event.preventDefault()
    onClose()
  }

  function keepFocus(event) {
    if (event.key !== 'Tab') return

    const dialog = event.currentTarget
    const controls = Array.from(dialog.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]',
    )).filter((element) => element.tabIndex >= 0 && !element.matches(':disabled') && element.getClientRects().length > 0)
    const first = controls[0]
    const last = controls[controls.length - 1]

    if (!first) {
      event.preventDefault()
      dialog.focus()
    } else if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  return createPortal(
    <Dialog className={className} ref={dialogRef} aria-labelledby={titleId} aria-describedby={description ? descriptionId : undefined} onCancel={cancel} onKeyDown={keepFocus}>
      <Title id={titleId}>{title}</Title>
      {description && <Description id={descriptionId}>{description}</Description>}
      {children}
    </Dialog>,
    document.body,
  )
}
