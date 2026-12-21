import styled, { css } from 'styled-components'
import { MaskIcon } from './reportStyles.js'
import checkIcon from '../../assets/redesign/reports/icon-check.svg'

// 피그마 04 Feedback · Status Progress(369x76): 20px 점 세 개를 3px 선으로 잇고, 아래에 단계 이름과 날짜를 둔다.
const Timeline = styled.ol`
  position: relative;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin: 0;
  padding: 4px 0 0;
  list-style: none;
`

const Step = styled.li`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 0;
  text-align: center;

  &:first-child {
    align-items: flex-start;
    text-align: left;
  }

  &:last-child {
    align-items: flex-end;
    text-align: right;
  }

  /* 다음 단계까지 잇는 선. 끝난 단계에서 나가는 선은 브랜드색이다. */
  &:not(:last-child)::after {
    position: absolute;
    top: 8.5px;
    left: ${({ $index }) => $index === 0 ? '20px' : 'calc(50% + 10px)'};
    width: calc(150% - 30px);
    height: 3px;
    border-radius: 2px;
    background: ${({ theme, $state }) => $state === 'done' ? theme.rd.color.brand : theme.rd.color.border};
    content: '';
  }
`

const dotByState = {
  done: css`
    background: ${({ theme }) => theme.rd.color.brand};
    color: ${({ theme }) => theme.rd.color.textOnBrand};
  `,
  current: css`
    background: ${({ theme }) => theme.rd.color.brand};
    box-shadow: 0 0 0 4px #5558de40;

    &::after {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: ${({ theme }) => theme.rd.color.textOnBrand};
      content: '';
    }
  `,
  upcoming: css`
    border: 2px solid ${({ theme }) => theme.rd.color.borderStrong};
    background: ${({ theme }) => theme.rd.color.solid};
  `,
}

const Dot = styled.span`
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  box-sizing: border-box;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  ${({ $state }) => dotByState[$state]}
`

const Label = styled.span`
  margin-top: 10px;
  color: ${({ theme, $state }) => $state === 'current' ? theme.rd.color.brand : $state === 'done' ? theme.rd.color.textPrimary : theme.rd.color.textSecondary};
  font-size: 13px;
  font-weight: ${({ $state }) => $state === 'upcoming' ? 400 : 700};
  line-height: 18px;
  white-space: nowrap;
`

const Date = styled.span`
  color: ${({ theme }) => theme.rd.color.textSecondary};
  font-size: 11px;
  line-height: 14px;
`

function formatDate(value) {
  return value.slice(5, 10).replace('-', '.')
}

const statusOrder = ['received', 'inProgress', 'completed']

export default function ReportStatusTimeline({ currentStatus, receivedAt, startedAt, completedAt }) {
  const steps = [
    { status: 'received', label: '접수', date: receivedAt },
    { status: 'inProgress', label: '처리 중', date: startedAt },
    { status: 'completed', label: '처리 완료', date: completedAt },
  ]
  const currentIndex = statusOrder.indexOf(currentStatus)

  return (
    <Timeline aria-label="처리 이력">
      {steps.map(({ status, label, date }, index) => {
        // 처리 완료는 마지막 단계라 현재 단계로 표시한다(피그마 Step=처리 완료).
        const state = index < currentIndex ? 'done' : index === currentIndex ? 'current' : 'upcoming'
        const dotState = state === 'current' && status === 'completed' ? 'done' : state
        return (
          <Step key={status} $index={index} $state={state} aria-current={state === 'current' ? 'step' : undefined}>
            <Dot $state={dotState} aria-hidden="true">
              {dotState === 'done' && <MaskIcon $src={checkIcon} $size={14} />}
            </Dot>
            <Label $state={state}>{label}</Label>
            <Date>
              {date ? (
                <time dateTime={date} title={date.length > 10 ? date.slice(11, 16) : undefined}>{formatDate(date)}</time>
              ) : '—'}
            </Date>
          </Step>
        )
      })}
    </Timeline>
  )
}
