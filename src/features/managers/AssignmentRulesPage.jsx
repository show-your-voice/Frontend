import { useEffect, useRef, useState } from 'react'
import styled from 'styled-components'
import { request } from '../../api/client.js'
import Button from '../../components/Button.jsx'
import Modal from '../../components/Modal.jsx'
import OutlineButton from '../../components/OutlineButton.jsx'
import PageIntro from '../../components/PageIntro.jsx'
import { rdText } from '../../styles/theme.js'
import { fetchManagers, fetchRooms } from '../reports/reportApi.js'
import { REPORT_CATEGORY_CODES } from '../reports/reportFormValidation.js'
import { Content, GlassPanel, Page, StateMessage } from './ManagerPageLayout.jsx'

const rulesPath = '/api/assignment-rules'
const categories = Object.entries(REPORT_CATEGORY_CODES)
const categoryLabels = Object.fromEntries(categories.map(([label, code]) => [code, label]))

const Toolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: ${({ theme }) => theme.rd.space.md};
`

// 피그마 프레임은 없지만 R-08 담당자 표와 같은 글래스 패널·행 규칙(경계선 1px, 여백 16px 24px)을 따른다.
const RuleList = styled.ul`
  margin: 0;
  padding: 0;
  list-style: none;

  li {
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1fr) auto;
    align-items: center;
    gap: ${({ theme }) => theme.rd.space.sm};
    padding: ${({ theme }) => theme.rd.space.md} ${({ theme }) => theme.rd.space.lg};
    ${rdText('b1')}
    overflow-wrap: anywhere;
  }

  li + li { border-top: 1px solid ${({ theme }) => theme.rd.color.border}; }

  small {
    display: block;
    margin-bottom: 2px;
    color: ${({ theme }) => theme.rd.color.textSecondary};
    ${rdText('c1Medium')}
  }

  strong { ${rdText('b1Medium')} }

  @media (max-width: 640px) {
    li { grid-template-columns: repeat(2, minmax(0, 1fr)); padding-inline: ${({ theme }) => theme.rd.space.md}; }
    li > :first-child { grid-column: 1 / -1; }
    li > :last-child { grid-column: 1 / -1; }
  }
`

const PanelNotice = styled.p`
  margin: 0;
  padding: ${({ theme }) => theme.rd.space.md} ${({ theme }) => theme.rd.space.lg};
  border-bottom: 1px solid ${({ theme }) => theme.rd.color.border};
  background: ${({ theme }) => theme.rd.color.brandSoft};
  color: ${({ theme }) => theme.rd.color.textSecondary};
  ${rdText('b2')}
`

const Notice = styled.div`
  ${rdText('b2Medium')}

  &[hidden] { display: none; }
`

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.rd.space.xs};
`

// 입력 항목이 있는 대화상자라 확인용 Dialog(400px)보다 조금 넓게 쓴다.
const RuleModal = styled(Modal)`
  max-width: 480px;
`

// 선택 상자는 피그마 03 Inputs · Input과 같은 52px 프로스트 입력칸 모양을 따른다.
const Form = styled.form`
  display: grid;
  gap: ${({ theme }) => theme.rd.space.md};
  margin-top: ${({ theme }) => theme.rd.space.lg};

  label {
    display: grid;
    gap: ${({ theme }) => theme.rd.space.xs};
    color: ${({ theme }) => theme.rd.color.textPrimary};
    ${rdText('b2Medium')}
  }

  select {
    width: 100%;
    min-width: 0;
    height: 52px;
    padding: 0 22px;
    border: 1.2px solid ${({ theme }) => theme.rd.color.border};
    border-radius: ${({ theme }) => theme.rd.radius.full};
    background: ${({ theme }) => theme.rd.color.input};
    box-shadow: 0 4px 14px #3333801a, ${({ theme }) => theme.rd.shadow.highlight};
    color: ${({ theme }) => theme.rd.color.textPrimary};
    font-family: inherit;
    ${rdText('b1')}
  }

  select:focus-visible {
    border-color: ${({ theme }) => theme.rd.color.borderFocus};
    outline: 2px solid ${({ theme }) => theme.rd.color.borderFocus};
    outline-offset: 1px;
  }

  select:disabled { opacity: 0.45; }

  p {
    margin: 0;
    color: ${({ theme }) => theme.rd.color.textSecondary};
    ${rdText('b2')}
  }

  p[role='alert'] {
    color: ${({ theme }) => theme.rd.color.danger};
    ${rdText('c1Medium')}
  }

  ${Actions} { margin-top: ${({ theme }) => theme.rd.space.xs}; }
`

function RuleDialog({ mode, rule, rooms, managers, onClose, onSaved }) {
  const creating = mode === 'create'
  const deleting = mode === 'delete'
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const cancelRef = useRef(null)
  const verb = creating ? '등록' : deleting ? '삭제' : '저장'

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    const values = new FormData(event.currentTarget)
    const teacherId = Number(values.get('teacherId'))
    setError('')
    setBusy(true)
    try {
      if (creating) {
        await request(rulesPath, {
          method: 'POST',
          body: { roomId: Number(values.get('roomId')), category: values.get('category'), teacherId },
        })
      } else {
        const path = `${rulesPath}/${rule.roomId}/${rule.category}`
        await request(path, deleting ? { method: 'DELETE' } : { method: 'PUT', body: { teacherId } })
      }
      onSaved()
    } catch (cause) {
      setError(cause.code === 'L003'
        ? '이 장소와 카테고리의 규칙이 이미 있어요. 목록에서 담당 선생님을 수정해 주세요.'
        : cause.message || '요청을 처리하지 못했어요. 다시 시도해 주세요.')
      setBusy(false)
    }
  }

  return (
    <RuleModal
      title={creating ? '담당 규칙 등록' : deleting ? '담당 규칙 삭제' : '담당 규칙 수정'}
      description={rule && `${rule.placeName} · ${rule.roomName} / ${categoryLabels[rule.category] ?? rule.category}`}
      onClose={() => { if (!busy) onClose(Boolean(error)) }}
      initialFocusRef={deleting ? cancelRef : undefined}
    >
      <Form onSubmit={submit} aria-busy={busy}>
        {creating && (
          <>
            <label>장소(실)
              <select name="roomId" defaultValue="" required disabled={busy}>
                <option value="" disabled>실 선택</option>
                {rooms.map((room) => <option key={room.id} value={room.id}>{room.placeName} · {room.name}</option>)}
              </select>
            </label>
            <label>카테고리
              <select name="category" defaultValue="" required disabled={busy}>
                <option value="" disabled>카테고리 선택</option>
                {categories.map(([label, code]) => <option value={code} key={code}>{label}</option>)}
              </select>
            </label>
          </>
        )}
        {!deleting ? (
          <label>담당 선생님
            <select name="teacherId" defaultValue={managers.some((manager) => manager.id === rule?.teacherId) ? rule.teacherId : ''} required disabled={busy}>
              <option value="" disabled>선생님 선택</option>
              {managers.map((manager) => <option key={manager.id} value={manager.id}>{manager.name} ({manager.email})</option>)}
            </select>
          </label>
        ) : <p>삭제하면 이 조합으로 접수되는 새 신고는 담당자가 미지정돼요.</p>}
        {error && <p role="alert">{error}</p>}
        <Actions>
          <Button size="medium" variant="secondary" ref={cancelRef} onClick={() => onClose(Boolean(error))} disabled={busy}>취소</Button>
          <Button type="submit" size="medium" variant={deleting ? 'danger' : 'primary'} disabled={busy}>{busy ? '처리 중…' : verb}</Button>
        </Actions>
      </Form>
    </RuleModal>
  )
}

export default function AssignmentRulesPage() {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState(null)
  const [dialog, setDialog] = useState(null)
  const [notice, setNotice] = useState('')
  const data = result?.attempt === attempt ? result : null

  useEffect(() => {
    let active = true
    Promise.all([request(rulesPath), fetchRooms(), fetchManagers()])
      .then(([rules, rooms, managers]) => {
        if (active) setResult({ attempt, rules, rooms, managers })
      })
      .catch((error) => {
        if (active) setResult({ attempt, error: error.message || '담당 규칙을 불러오지 못했어요.' })
      })
    return () => { active = false }
  }, [attempt])

  function closeDialog(reload) {
    setDialog(null)
    if (reload) setAttempt((current) => current + 1)
  }

  function openDialog(mode, rule) {
    setNotice('')
    setDialog({ mode, rule })
  }

  return (
    <Page>
      <Content>
        <Toolbar>
          <PageIntro title="담당 규칙 관리" description="실과 카테고리별로 새 신고를 담당할 선생님을 지정해요." />
          {data?.rules && (
            <Button size="medium" onClick={() => openDialog('create')} disabled={!data.rooms.length || !data.managers.length}>규칙 등록</Button>
          )}
        </Toolbar>
        <Notice role="status" hidden={!notice}>{notice}</Notice>
        {!data && (
          <GlassPanel>
            <StateMessage role="status"><p>담당 규칙을 불러오는 중이에요.</p></StateMessage>
          </GlassPanel>
        )}
        {data?.error && (
          <GlassPanel>
            <StateMessage role="alert">
              <p>{data.error}</p>
              <OutlineButton onClick={() => setAttempt((current) => current + 1)}>다시 시도</OutlineButton>
            </StateMessage>
          </GlassPanel>
        )}
        {data?.rules && (
          <GlassPanel aria-label="담당 규칙 목록">
            {(!data.rooms.length || !data.managers.length) && <PanelNotice>규칙을 등록하려면 선택할 실과 선생님 계정이 필요해요.</PanelNotice>}
            {data.rules.length === 0 ? <StateMessage><p>등록된 담당 규칙이 없어요.</p></StateMessage> : (
              <RuleList>
                {data.rules.map((rule) => (
                  <li key={`${rule.roomId}-${rule.category}`}>
                    <span><small>{rule.placeName}</small><strong>{rule.roomName}</strong></span>
                    <span><small>카테고리</small>{categoryLabels[rule.category] ?? rule.category}</span>
                    <span><small>담당 선생님</small>{rule.teacherName}</span>
                    <Actions>
                      <Button size="small" variant="secondary" onClick={() => openDialog('edit', rule)} disabled={!data.managers.length}>수정</Button>
                      <Button size="small" variant="ghost" onClick={() => openDialog('delete', rule)}>삭제</Button>
                    </Actions>
                  </li>
                ))}
              </RuleList>
            )}
          </GlassPanel>
        )}
        {dialog && data?.rules && (
          <RuleDialog {...dialog} rooms={data.rooms} managers={data.managers} onClose={closeDialog} onSaved={() => {
            setNotice({ create: '규칙을 등록했어요.', edit: '담당 선생님을 변경했어요.', delete: '규칙을 삭제했어요.' }[dialog.mode])
            closeDialog(true)
          }} />
        )}
      </Content>
    </Page>
  )
}
