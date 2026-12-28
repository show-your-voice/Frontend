import { useState } from 'react'
import Modal from '../../components/Modal.jsx'
import { DialogActions, DialogButton, DialogError } from './reportStyles.js'

// 피그마 R-06-1 / R-09-2 삭제 확인: 취소(Secondary) + 삭제하기(Danger)
export default function ReportDeleteModal({ onCancel, onConfirm }) {
  const [isDeleting, setIsDeleting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  function cancel() {
    if (!isDeleting) onCancel()
  }

  async function confirm() {
    if (isDeleting) return

    setIsDeleting(true)
    setErrorMessage('')
    try {
      await onConfirm()
      onCancel()
    } catch (error) {
      setErrorMessage(error.status === 401
        ? '로그인 후 다시 시도해 주세요.'
        : '신고를 삭제하지 못했어요. 다시 시도해 주세요.')
      setIsDeleting(false)
    }
  }

  return (
    <Modal title="게시물을 삭제할까요?" description="삭제한 게시물은 되돌릴 수 없어요." onClose={cancel}>
      {errorMessage && <DialogError role="alert">{errorMessage}</DialogError>}
      <DialogActions>
        <DialogButton variant="secondary" autoFocus disabled={isDeleting} onClick={cancel}>취소</DialogButton>
        <DialogButton variant="danger" disabled={isDeleting} onClick={confirm}>{isDeleting ? '삭제 중…' : '삭제하기'}</DialogButton>
      </DialogActions>
    </Modal>
  )
}
