import styled from 'styled-components'
import Modal from '../../components/Modal.jsx'
import Button from '../../components/Button.jsx'
import closeIcon from '../../assets/redesign/map/icon-close.svg'
import MapIcon from './MapIcon.jsx'

// 장소 선택 후 액션 고르기(R-04-1). 다이얼로그 겉모습은 공용 Modal을 따르고 폭과 버튼 배치만 정한다.
const ActionModal = styled(Modal)`
  max-width: 400px;

  > h2 { padding-right: 32px; }
`

const Close = styled.button`
  position: absolute;
  top: 24px;
  right: 24px;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: 0;
  border-radius: ${({ theme }) => theme.rd.radius.full};
  background: transparent;
  color: ${({ theme }) => theme.rd.color.textSecondary};
  cursor: pointer;

  &:hover { background: ${({ theme }) => theme.rd.color.brandSoft}; }
  &:focus-visible { outline: 2px solid ${({ theme }) => theme.rd.color.borderFocus}; outline-offset: 2px; }
`

const Actions = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${({ theme }) => theme.rd.space.xs};
  margin-top: ${({ theme }) => theme.rd.space.lg};

  @media (max-width: 360px) { grid-template-columns: 1fr; }
`

export default function PlaceActionModal({ roomName, onClose, onRoadview, onReport }) {
  return (
    <ActionModal title={roomName} onClose={onClose}>
      <Close type="button" aria-label="닫기" onClick={onClose}><MapIcon $src={closeIcon} $size={22} /></Close>
      <Actions>
        <Button variant="secondary" fullWidth onClick={onRoadview}>로드뷰 보기</Button>
        <Button fullWidth onClick={onReport}>불편 신고하기</Button>
      </Actions>
    </ActionModal>
  )
}
