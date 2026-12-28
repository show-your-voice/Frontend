import { useEffect, useMemo, useRef, useState } from 'react'
import styled from 'styled-components'
import Modal from '../../components/Modal.jsx'
import OutlineButton from '../../components/OutlineButton.jsx'
import TextField from '../../components/TextField.jsx'
import { rdText } from '../../styles/theme.js'
import pinIcon from '../../assets/redesign/reports/icon-pin.svg'
import { addReportCoAssignee, fetchManagers } from './reportApi.js'
import { DialogActions, DialogButton, DialogError, MaskIcon } from './reportStyles.js'

// 피그마 Dialog · 공동 담당자 추가: 폭 440px, 안쪽 여백 28px, 항목 간격 12px.
const CoAssigneeModal = styled(Modal)`
  max-width: 440px;
  padding: 28px;

  > p { ${rdText('c1')} }

  @media (max-width: 480px) {
    padding: 20px;
  }
`

const ModalForm = styled.form`
  display: grid;
  gap: ${({ theme }) => theme.rd.space.sm};
  margin: ${({ theme }) => theme.rd.space.sm} 0 0;

  > div:last-child { margin-top: 0; }
`

const Results = styled.div`
  display: grid;
  gap: 4px;
  max-height: 188px;
  overflow-y: auto;
  scrollbar-width: thin;
`

const ResultState = styled.div`
  display: grid;
  justify-items: center;
  gap: ${({ theme }) => theme.rd.space.sm};
  min-height: 60px;
  padding: ${({ theme }) => theme.rd.space.md};
  color: ${({ theme }) => theme.rd.color.textSecondary};
  ${rdText('b2')}
  text-align: center;

  p { margin: 0; }
`

// 피그마 Search Option: 60px 행, 핀 아이콘 + 이름/보조 줄. 선택되면 흰 바탕과 왼쪽 브랜드색 막대.
const ManagerOption = styled.label`
  position: relative;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: ${({ theme }) => theme.rd.space.sm};
  min-height: 60px;
  padding: ${({ theme }) => theme.rd.space.xs} ${({ theme }) => theme.rd.space.md};
  border-radius: ${({ theme }) => theme.rd.space.sm};
  background: ${({ $selected }) => $selected ? '#ffffffcc' : 'transparent'};
  color: ${({ theme }) => theme.rd.color.brand};
  cursor: pointer;
  transition: background-color 0.15s ease;

  &::before {
    position: absolute;
    top: 15px;
    bottom: 15px;
    left: 0;
    width: 3px;
    border-radius: 2px;
    background: ${({ theme, $selected }) => $selected ? theme.rd.color.brand : 'transparent'};
    content: '';
  }

  &:hover { background: #ffffffb3; }
  &:has(input:focus-visible) {
    outline: 2px solid ${({ theme }) => theme.rd.color.borderFocus};
    outline-offset: -2px;
  }
  &:has(input:disabled) { cursor: wait; opacity: 0.72; }

  input {
    position: absolute;
    width: 1px;
    height: 1px;
    opacity: 0;
  }
`

const ManagerIdentity = styled.span`
  display: grid;
  min-width: 0;
  overflow-wrap: anywhere;

  strong {
    color: ${({ theme, $selected }) => $selected ? theme.rd.color.textLink : theme.rd.color.textPrimary};
    ${rdText('b2Medium')}
  }

  small {
    color: ${({ theme }) => theme.rd.color.textSecondary};
    ${rdText('c1')}
  }
`

export default function ReportCoAssigneeModal({ report, onCancel, onAdded }) {
  const searchInputRef = useRef(null)
  const [query, setQuery] = useState('')
  const [managers, setManagers] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [requestVersion, setRequestVersion] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  useEffect(() => {
    let ignore = false

    fetchManagers()
      .then((nextManagers) => {
        if (!ignore) setManagers(nextManagers)
      })
      .catch(() => {
        if (!ignore) setLoadError('관리자 목록을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.')
      })
      .finally(() => {
        if (!ignore) setIsLoading(false)
      })

    return () => {
      ignore = true
    }
  }, [requestVersion])

  const excludedIds = useMemo(
    () => new Set([report.primaryAssigneeId, ...report.coAssignees.map((manager) => manager.id)]
      .filter((id) => id !== null && id !== undefined)
      .map(String)),
    [report],
  )
  const normalizedQuery = query.trim().toLocaleLowerCase('ko-KR')
  const availableManagers = managers.filter((manager) => !excludedIds.has(String(manager.id)))
  const visibleManagers = availableManagers.filter((manager) => {
    if (!normalizedQuery) return true
    return manager.name.toLocaleLowerCase('ko-KR').includes(normalizedQuery)
      || (manager.email ?? '').toLocaleLowerCase('ko-KR').includes(normalizedQuery)
  })

  function retryManagers() {
    setIsLoading(true)
    setLoadError('')
    setRequestVersion((version) => version + 1)
  }

  function changeQuery(event) {
    setQuery(event.target.value)
    setSelectedId(null)
    setSubmitError('')
  }

  async function addManager() {
    if (selectedId === null || isSubmitting) return

    setIsSubmitting(true)
    setSubmitError('')
    try {
      const updatedReport = await addReportCoAssignee(report.id, selectedId)
      onAdded(updatedReport)
    } catch {
      setSubmitError('공동 담당자를 추가하지 못했어요. 잠시 후 다시 시도해 주세요.')
      setIsSubmitting(false)
    }
  }

  function submitManager(event) {
    event.preventDefault()
    addManager()
  }

  return (
    <CoAssigneeModal
      title="공동 담당자 추가"
      description="이 신고를 함께 처리할 관리자를 선택하세요."
      onClose={isSubmitting ? () => {} : onCancel}
      initialFocusRef={searchInputRef}
    >
      <ModalForm onSubmit={submitManager}>
        <TextField
          id="co-assignee-search"
          ref={searchInputRef}
          label="관리자 검색"
          value={query}
          onChange={changeQuery}
          placeholder="이름 또는 이메일로 검색"
          autoComplete="off"
          autoFocus
          disabled={isSubmitting}
        />
        <Results role={visibleManagers.length > 0 ? 'radiogroup' : undefined} aria-label={visibleManagers.length > 0 ? '공동 담당자 검색 결과' : undefined}>
          {isLoading && <ResultState role="status" aria-live="polite"><p>관리자 목록을 불러오는 중이에요.</p></ResultState>}
          {!isLoading && loadError && (
            <ResultState role="alert">
              <p>{loadError}</p>
              <OutlineButton onClick={retryManagers}>다시 시도</OutlineButton>
            </ResultState>
          )}
          {!isLoading && !loadError && visibleManagers.length === 0 && (
            <ResultState role="status"><p>{normalizedQuery ? '검색 결과가 없어요.' : '추가할 수 있는 관리자가 없어요.'}</p></ResultState>
          )}
          {!isLoading && !loadError && visibleManagers.map((manager) => {
            const selected = manager.id === selectedId
            return (
              <ManagerOption key={manager.id} $selected={selected}>
                <input
                  type="radio"
                  name="co-assignee"
                  value={manager.id}
                  checked={selected}
                  onChange={() => {
                    setSelectedId(manager.id)
                    setSubmitError('')
                  }}
                  disabled={isSubmitting}
                />
                <MaskIcon $src={pinIcon} $size={16} aria-hidden="true" />
                <ManagerIdentity $selected={selected}>
                  <strong>{manager.name}</strong>
                  {manager.email && <small>{manager.email}</small>}
                </ManagerIdentity>
              </ManagerOption>
            )
          })}
        </Results>
        {submitError && <DialogError role="alert">{submitError}</DialogError>}
        <DialogActions>
          <DialogButton variant="secondary" onClick={onCancel} disabled={isSubmitting}>취소</DialogButton>
          <DialogButton type="submit" disabled={selectedId === null || isLoading || Boolean(loadError) || isSubmitting}>
            {isSubmitting ? '추가 중…' : '추가하기'}
          </DialogButton>
        </DialogActions>
      </ModalForm>
    </CoAssigneeModal>
  )
}
