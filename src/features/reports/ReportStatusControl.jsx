import { useId, useRef, useState } from 'react'
import styled from 'styled-components'
import Modal from '../../components/Modal.jsx'
import { rdText } from '../../styles/theme.js'
import { DialogActions, DialogButton, DialogError } from './reportStyles.js'

// 조사(으로/로)가 단계마다 달라 문구를 직접 둔다.
const nextStepLabels = {
  IN_PROGRESS: '처리 중으로 변경',
  RESOLVED: '처리 완료로 변경',
}

const nextStatusByCode = {
  UNRESOLVED: 'IN_PROGRESS',
  IN_PROGRESS: 'RESOLVED',
}

// 피그마 Next Step Button: 다음 단계로만 바꿀 수 있으므로 버튼 하나(높이 32px, 브랜드색 10% 바탕)만 둔다.
const Section = styled.section`
  display: grid;
  gap: ${({ theme }) => theme.rd.space.xs};

  h2 {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`

const NextStepButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 32px;
  padding: ${({ theme }) => theme.rd.space.xs};
  border: 0;
  border-radius: ${({ theme }) => theme.rd.space.sm};
  background: #5558de1a;
  color: ${({ theme }) => theme.rd.color.textLink};
  font-family: inherit;
  ${rdText('c1Medium')}
  cursor: pointer;
  transition: background-color 0.15s ease;

  &:hover:not(:disabled) { background: #5558de2e; }
  &:disabled { cursor: wait; opacity: 0.6; }
  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.rd.color.borderFocus};
    outline-offset: 2px;
  }
`

// 피그마 Next Step Note: 처리 완료 뒤에는 버튼 자리에 안내 문구만 보인다.
const NextStepNote = styled.p`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 28px;
  margin: 0;
  color: ${({ theme }) => theme.rd.color.textSecondary};
  ${rdText('c1')}
`

const ErrorMessage = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.rd.color.danger};
  ${rdText('c1Medium')}
  word-break: keep-all;
`

export default function ReportStatusControl({ currentStatus, onChange }) {
  const titleId = useId()
  const cancelRef = useRef(null)
  const [isConfirming, setIsConfirming] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const nextStatus = nextStatusByCode[currentStatus]

  async function save(status) {
    if (isSaving || status !== nextStatus) return

    setIsSaving(true)
    setErrorMessage('')
    try {
      await onChange(status)
      setIsConfirming(false)
    } catch (error) {
      if (error.code === 'P008') {
        setIsConfirming(false)
        setErrorMessage('처리 상태는 접수 → 처리 중 → 처리 완료 순서로만 변경할 수 있어요. 새로고침해서 현재 상태를 확인해 주세요.')
        return
      }
      setErrorMessage(error.status === 401
        ? '로그인 후 다시 시도해 주세요.'
        : '처리 상태를 저장하지 못했어요. 다시 시도해 주세요.')
    } finally {
      setIsSaving(false)
    }
  }

  function select(status) {
    if (status === 'RESOLVED') {
      setErrorMessage('')
      setIsConfirming(true)
    } else {
      void save(status)
    }
  }

  function cancel() {
    if (isSaving) return
    setErrorMessage('')
    setIsConfirming(false)
  }


  return (
    <Section aria-labelledby={titleId} aria-busy={isSaving}>
      <h2 id={titleId}>처리 상태 변경</h2>
      {nextStatus ? (
        <NextStepButton type="button" disabled={isSaving} onClick={() => select(nextStatus)}>
          {isSaving && !isConfirming ? '저장 중…' : nextStepLabels[nextStatus]}
        </NextStepButton>
      ) : (
        <NextStepNote>처리가 완료된 신고예요</NextStepNote>
      )}
      {!isConfirming && errorMessage && <ErrorMessage role="alert">{errorMessage}</ErrorMessage>}
      {isConfirming && (
        <Modal
          title="처리 완료로 변경할까요?"
          description="변경하면 신고가 처리 완료 상태로 표시돼요."
          onClose={cancel}
          initialFocusRef={cancelRef}
        >
          {errorMessage && <DialogError role="alert">{errorMessage}</DialogError>}
          <DialogActions>
            <DialogButton variant="secondary" ref={cancelRef} disabled={isSaving} onClick={cancel}>취소</DialogButton>
            <DialogButton disabled={isSaving} onClick={() => save('RESOLVED')}>
              {isSaving ? '변경 중…' : '변경하기'}
            </DialogButton>
          </DialogActions>
        </Modal>
      )}
    </Section>
  )
}
