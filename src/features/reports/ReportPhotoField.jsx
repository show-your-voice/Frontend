import { useRef, useState } from 'react'
import styled, { css } from 'styled-components'
import FieldError from '../../components/FieldError.jsx'
import { REPORT_PHOTO_TYPES } from './reportFormValidation.js'
import { focusRing, MaskIcon } from './reportStyles.js'
import { rdText } from '../../styles/theme.js'
import closeIcon from '../../assets/redesign/reports/icon-close.svg'

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.rd.space.xs};
  min-width: 0;
`

const Label = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.rd.color.textPrimary};
  ${rdText('b2Medium')}
`

const HiddenInput = styled.input`
  display: none;
`

// 피그마 Photo Input: 72px 정사각 타일을 14px 간격으로 놓고, 마지막에 점선 추가 타일을 둔다.
const Photos = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin: 0;
  padding: 0;
  list-style: none;
`

const tile = css`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 72px;
  height: 72px;
  border-radius: ${({ theme }) => theme.rd.radius.md};
`

const Thumb = styled.li`
  ${tile}
  overflow: hidden;
  border: 1px solid #ffffffcc;
  background: #ffffffb3;
  color: ${({ theme }) => theme.rd.color.textSecondary};

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  > svg {
    width: 24px;
    height: 24px;
  }
`

const RemoveButton = styled.button`
  position: absolute;
  top: 5px;
  right: 5px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  padding: 0;
  border: 0;
  border-radius: ${({ theme }) => theme.rd.radius.full};
  background: ${({ theme }) => theme.rd.color.solid};
  box-shadow: 0 1px 4px #1a1a6633;
  color: ${({ theme }) => theme.rd.color.textPrimary};
  cursor: pointer;
  ${focusRing}
`

const AddButton = styled.button`
  ${tile}
  gap: 2px;
  padding: 0;
  border: 1.5px dashed ${({ theme, $invalid }) => $invalid ? theme.rd.color.danger : '#ffffffb3'};
  background: #ffffff24;
  color: ${({ theme }) => theme.rd.color.textOnScene};
  font-family: inherit;
  cursor: pointer;
  transition: background-color 0.15s ease;
  ${focusRing}

  &:hover { background: #ffffff3d; }

  span:first-child {
    font-size: 28px;
    line-height: 33px;
  }

  span:last-child {
    color: #ffffffd9;
    font-size: 11px;
    line-height: 13px;
  }
`

function ImageIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <path d="m21 15-5-5L5 21" />
    </svg>
  )
}

function PhotoPreview({ src, alt }) {
  const [failed, setFailed] = useState(false)

  if (!src || failed) return <ImageIcon />
  return <img src={src} alt={alt} onError={() => setFailed(true)} />
}

function preventDefault(event) {
  event.preventDefault()
}

export default function ReportPhotoField({ photos, maxCount, error, onAdd, onRemove }) {
  const inputRef = useRef(null)
  const labelId = 'report-photos-label'
  const errorId = error ? 'report-photos-error' : undefined

  function openPicker() {
    inputRef.current?.click()
  }

  function handleChange(event) {
    onAdd(event.target.files)
    event.target.value = ''
  }

  function handleDrop(event) {
    event.preventDefault()
    onAdd(event.dataTransfer.files)
  }

  return (
    <Field role="group" aria-labelledby={labelId} aria-describedby={errorId} onDragOver={preventDefault} onDrop={handleDrop}>
      <Label id={labelId}>사진 첨부 (선택)</Label>
      <HiddenInput ref={inputRef} type="file" accept={REPORT_PHOTO_TYPES.join(',')} multiple tabIndex={-1} onChange={handleChange} />
      <Photos>
        {photos.map((photo, index) => (
          <Thumb key={photo.id}>
            <PhotoPreview src={photo.src} alt={`첨부 사진 ${index + 1}`} />
            <RemoveButton type="button" aria-label={`첨부 사진 ${index + 1} 삭제`} onClick={() => onRemove(photo.id)}>
              <MaskIcon $src={closeIcon} $size={14} aria-hidden="true" />
            </RemoveButton>
          </Thumb>
        ))}
        {photos.length < maxCount && (
          <li>
            <AddButton
              type="button"
              $invalid={Boolean(error)}
              aria-label={`사진 추가, ${photos.length}/${maxCount}장 첨부됨. 끌어다 놓아도 추가할 수 있어요.`}
              onClick={openPicker}
            >
              <span aria-hidden="true">+</span>
              <span aria-hidden="true">{photos.length}/{maxCount}</span>
            </AddButton>
          </li>
        )}
      </Photos>
      <FieldError id={errorId}>{error}</FieldError>
    </Field>
  )
}
