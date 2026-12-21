import styled from 'styled-components'
import { rdText } from '../../styles/theme.js'
import ManagerLocations from './ManagerLocations.jsx'

// 피그마 05 Data · Table Row(Type=Body): 위 경계선 1px + 위아래 16px 여백으로 장소 배지 한 줄일 때 59px 높이가 된다.
const Row = styled.tr`
  > th,
  > td {
    padding: ${({ theme }) => theme.rd.space.md} ${({ theme }) => theme.rd.space.lg};
    border-top: 1px solid ${({ theme }) => theme.rd.color.border};
    vertical-align: middle;
    text-align: left;
    overflow-wrap: anywhere;
  }

  > th {
    color: ${({ theme }) => theme.rd.color.textPrimary};
    ${rdText('b1Medium')}
    word-break: keep-all;
  }

  > td:first-of-type {
    color: ${({ theme }) => theme.rd.color.textSecondary};
  }

  @media (max-width: 1280px) {
    > th,
    > td {
      padding-inline: ${({ theme }) => theme.rd.space.md};
    }
  }

  @media (max-width: 640px) {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
    align-items: center;
    gap: ${({ theme }) => theme.rd.space.sm};
    padding: ${({ theme }) => theme.rd.space.md};
    border-top: 1px solid ${({ theme }) => theme.rd.color.border};

    &:first-child {
      border-top: 0;
    }

    > th,
    > td {
      min-width: 0;
      padding: 0;
      border: 0;
    }

    > td:last-child {
      grid-column: 1 / -1;
    }
  }
`

export default function ManagerTableRow({ manager }) {
  return (
    <Row role="row">
      <th scope="row" role="rowheader">{manager.name || '—'}</th>
      <td role="cell">{manager.email || '—'}</td>
      <td role="cell"><ManagerLocations locations={manager.locations} /></td>
    </Row>
  )
}
