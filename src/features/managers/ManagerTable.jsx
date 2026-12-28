import styled from 'styled-components'
import { rdText } from '../../styles/theme.js'
import { GlassPanel } from './ManagerPageLayout.jsx'
import ManagerTableRow from './ManagerTableRow.jsx'

// 피그마 05 Data · Table Row(Type=Header): 높이 40px, 연한 브랜드 배경에 14px 보조 글자.
const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  color: ${({ theme }) => theme.rd.color.textPrimary};
  ${rdText('b1')}

  col:first-child { width: 15%; }
  col:nth-child(2) { width: 23.333%; }

  thead {
    background: ${({ theme }) => theme.rd.color.brandSoft};
    color: ${({ theme }) => theme.rd.color.textSecondary};
  }

  thead th {
    height: 40px;
    padding: 10px ${({ theme }) => theme.rd.space.lg};
    ${rdText('b2Medium')}
    text-align: left;
    word-break: keep-all;
  }

  @media (max-width: 1280px) {
    col:first-child { width: 144px; }
    col:nth-child(2) { width: 32%; }

    thead th { padding-inline: ${({ theme }) => theme.rd.space.md}; }
  }

  @media (max-width: 640px) {
    display: block;

    colgroup { display: none; }

    thead {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }

    tbody { display: block; }
  }
`

const EmptyCell = styled.td`
  padding: 48px ${({ theme }) => theme.rd.space.lg};
  color: ${({ theme }) => theme.rd.color.textSecondary};
  text-align: center;
  word-break: keep-all;
  overflow-wrap: anywhere;

  @media (max-width: 640px) {
    display: block;
  }
`

export default function ManagerTable({ managers = [], labelledBy }) {
  return (
    <GlassPanel as="div">
      <Table role="table" aria-labelledby={labelledBy} aria-label={labelledBy ? undefined : '담당자 정보'}>
        <colgroup><col /><col /><col /></colgroup>
        <thead role="rowgroup">
          <tr role="row">
            <th scope="col" role="columnheader">담당자</th>
            <th scope="col" role="columnheader">담당자 이메일</th>
            <th scope="col" role="columnheader">담당 장소</th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          {managers.length > 0 ? managers.map((manager) => (
            <ManagerTableRow key={manager.id} manager={manager} />
          )) : (
            <tr role="row">
              <EmptyCell role="cell" colSpan={3}>등록된 담당자 정보가 없어요.</EmptyCell>
            </tr>
          )}
        </tbody>
      </Table>
    </GlassPanel>
  )
}
