import styled from 'styled-components'
import FieldError from '../../components/FieldError.jsx'
import { rdText } from '../../styles/theme.js'

const Group = styled.fieldset`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.rd.space.xs};
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
`

const Legend = styled.legend`
  float: left;
  width: 100%;
  margin: 0;
  padding: 0;
  color: ${({ theme }) => theme.rd.color.textPrimary};
  font-size: 13px;
  font-weight: 500;
  line-height: 16px;
`

const Options = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.rd.space.xs};
`

const Radio = styled.input`
  position: absolute;
  width: 1px;
  height: 1px;
  margin: 0;
  opacity: 0;
  pointer-events: none;
`

// 피그마 Chip: 높이 34px 프로스트 알약. 선택되면 브랜드색 바탕에 흰 글자.
const Chip = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 34px;
  padding: 0 ${({ theme }) => theme.rd.space.md};
  border: 1px solid #ffffffcc;
  border-radius: ${({ theme }) => theme.rd.radius.full};
  background: ${({ theme }) => theme.rd.color.frostPanel};
  backdrop-filter: blur(8px);
  box-shadow: ${({ theme }) => theme.rd.shadow.highlight};
  color: ${({ theme }) => theme.rd.color.textSecondary};
  ${rdText('b2Medium')}
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.15s ease;

  &:hover { background: ${({ theme }) => theme.rd.color.solid}; }

  ${Radio}:checked + & {
    border-color: transparent;
    background: ${({ theme }) => theme.rd.color.brand};
    box-shadow: ${({ theme }) => theme.rd.shadow.glowPrimary};
    color: ${({ theme }) => theme.rd.color.textOnBrand};
  }

  ${Radio}:focus-visible + & {
    outline: 2px solid ${({ theme }) => theme.rd.color.borderFocus};
    outline-offset: 2px;
  }
`

export default function ReportCategoryField({ name, categories, value, error, onChange }) {
  const errorId = error ? `${name}-error` : undefined

  return (
    <Group aria-describedby={errorId}>
      <Legend>카테고리</Legend>
      <Options>
        {categories.map((category) => (
          <label key={category}>
            <Radio
              type="radio"
              name={name}
              value={category}
              checked={value === category}
              onChange={onChange}
              aria-invalid={Boolean(error) || undefined}
            />
            <Chip>{category}</Chip>
          </label>
        ))}
      </Options>
      <FieldError id={errorId}>{error}</FieldError>
    </Group>
  )
}
