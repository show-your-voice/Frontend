import styled from 'styled-components'
import { rdText } from '../../styles/theme.js'

// 지도 카드 안쪽 캔버스. 1440 시안 기준 12칸이 카드 폭(872px)을 꽉 채운다.
const Canvas = styled.section`
  --room-gap: 4px;
  --room-columns: ${({ $count }) => Math.max(12, $count)};
  --plan-columns: ${({ $count }) => $count};
  display: grid;
  grid-template-columns: calc(100% * var(--plan-columns) / var(--room-columns));
  grid-template-rows: max-content 1fr;
  justify-content: center;
  gap: var(--room-gap);
  box-sizing: border-box;
  width: ${({ $zoom }) => $zoom}%;
  margin-inline: auto;
  container-type: inline-size;
  min-height: 100%;
  padding: 26px ${({ theme }) => theme.rd.space.lg} 72px;
  color: ${({ theme }) => theme.rd.color.indigo700};

  @media (max-width: 720px) { padding: ${({ theme }) => theme.rd.space.md} ${({ theme }) => theme.rd.space.sm} 104px; }
`

const Title = styled.h2`
  margin: 0;
  color: ${({ theme }) => theme.rd.color.indigo700};
  ${rdText('h1')}
  letter-spacing: 0;
  text-align: center;
`

const CoordinateGrid = styled.div`
  --cell-size: calc(100cqw / var(--room-columns));
  --room-inset: calc(var(--cell-size) * 0.035);
  position: relative;
  display: grid;
  align-self: center;
  grid-template-columns: repeat(var(--plan-columns), var(--cell-size));
  grid-template-rows: repeat(${({ $rows }) => $rows}, var(--cell-size));
`

const RoomGroup = styled.span`
  display: grid;
  width: 100%;
  height: 100%;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-template-rows: repeat(2, minmax(0, 1fr));
  font-size: calc(var(--cell-size) * 0.12);

  > span { display: grid; place-items: center; padding-inline: 2px; }
  > :first-child { box-shadow: inset -1.5px 0 ${({ theme }) => theme.rd.color.borderGlass}; font-size: 0.9em; }
  > :last-child { grid-column: 1 / -1; box-shadow: inset 0 1.5px ${({ theme }) => theme.rd.color.borderGlass}; }
`

// 실 칸 색. 신고가 없으면 반투명 흰 유리, 신고 수 구간(1~2 / 3~4 / 5 이상)에 따라 핀과 같은 색으로 채운다.
const roomFill = {
  none: '#ffffff9e',
  low: 'color-mix(in srgb, var(--rd-pin-low) 82%, transparent)',
  mid: 'color-mix(in srgb, var(--rd-pin-mid) 72%, transparent)',
  high: 'var(--rd-pin-high)',
}

function roomBackground(level, passage, utility) {
  if (passage) return '#fffffff0'
  if (utility) return '#ffffff4d'
  return roomFill[level]
}

const Room = styled.button`
  --room-radius: calc(var(--cell-size) * 0.14);
  position: relative;
  display: grid;
  box-sizing: border-box;
  min-width: 0;
  min-height: 0;
  margin: var(--room-inset);
  padding: ${({ $grouped }) => $grouped ? '0' : 'clamp(0px, 0.3cqw, 3px)'};
  overflow: hidden;
  place-items: center;
  border: 1.5px solid ${({ $passage }) => $passage ? 'transparent' : '#ffffffcc'};
  border-radius: ${({ $passage }) => $passage ? 'calc(var(--cell-size) * 0.22)' : 'var(--room-radius)'};
  background: ${({ $level, $passage, $utility }) => roomBackground($level, $passage, $utility)};
  box-shadow: 0 4px 12px #1a1a660f;
  color: ${({ theme, $level, $passage }) => {
    if ($passage) return theme.rd.color.borderFocus
    return $level === 'mid' || $level === 'high' ? theme.rd.color.textOnBrand : theme.rd.color.textPrimary
  }};
  font: inherit;
  font-size: calc(var(--cell-size) * 0.15);
  font-weight: 400;
  line-height: 1.25;
  text-align: center;
  overflow-wrap: anywhere;
  cursor: pointer;
  touch-action: manipulation;
  transition: filter 0.15s ease, box-shadow 0.15s ease;

  &:hover { filter: brightness(1.04); box-shadow: 0 6px 16px #1a1a661f; }
  &[aria-pressed='true'] {
    box-shadow: 0 0 0 2px ${({ theme }) => theme.rd.color.brand}, ${({ theme }) => theme.rd.shadow.glowPrimary};
  }
  &:focus-visible { outline: 2px solid ${({ theme }) => theme.rd.color.textOnBrand}; outline-offset: 1px; }
`

// 실 이름 입력창(관리자 지도 관리). 실 한가운데에 겹쳐 띄우고, 가장자리 실에서도 평면도 밖으로 나가지 않게 가둔다.
const RoomEditorPopover = styled.div`
  --editor-width: min(240px, 100%);
  position: absolute;
  z-index: 2;
  top: calc(${({ $centerY }) => $centerY * 100}% - 22px);
  left: clamp(0px, calc(${({ $centerX }) => $centerX * 100}% - var(--editor-width) / 2), calc(100% - var(--editor-width)));
  width: var(--editor-width);
`

// 미해결 신고 핀. 실 칸의 오른쪽 위 모서리 안쪽에 중심이 오도록 놓는다.
const pinScale = { low: 0.236, mid: 0.27, high: 0.32 }

const Pin = styled.button`
  --pin-size: calc(var(--cell-size) * ${({ $level }) => pinScale[$level]});
  --pin-offset: calc(var(--cell-size) * 0.22 - var(--pin-size) / 2);
  z-index: 1;
  display: grid;
  align-self: start;
  justify-self: end;
  place-items: center;
  box-sizing: border-box;
  width: var(--pin-size);
  height: var(--pin-size);
  margin: var(--pin-offset) var(--pin-offset) 0 0;
  padding: 0;
  border: calc(var(--pin-size) * 0.1) solid ${({ theme }) => theme.rd.color.textOnBrand};
  border-radius: 999px;
  background: ${({ theme, $level }) => theme.rd.color.pin[$level]};
  box-shadow: 0 4.68px 12.48px #120f4a2e;
  color: ${({ theme, $level }) => $level === 'low' ? theme.rd.color.textPrimary : theme.rd.color.textOnBrand};
  font: inherit;
  font-size: calc(var(--pin-size) * 0.5);
  font-weight: 500;
  line-height: 1;
  cursor: pointer;
  transition: transform 0.15s ease;

  &:hover { transform: scale(1.1); }
  &[aria-pressed='true'] {
    transform: scale(1.25);
    box-shadow: 0 0 0 calc(var(--pin-size) * 0.3) color-mix(in srgb, ${({ theme, $level }) => theme.rd.color.pin[$level]} 35%, transparent), 0 4.68px 12.48px #120f4a2e;
  }
  &:focus-visible { outline: 2px solid ${({ theme }) => theme.rd.color.borderFocus}; outline-offset: 2px; }
`

const RoomName = styled.span`
  display: block;
  max-width: 100%;
  font-size: calc(var(--cell-size) * ${({ $length }) => Math.min(0.15, 0.7 / Math.ceil(Math.sqrt($length)))});
  overflow-wrap: anywhere;
`

function getPinArea(cells, gridRows, gridCols) {
  cells = cells.filter((cell) => cell.gridRow >= 0 && cell.gridRow < gridRows && cell.gridCol >= 0 && cell.gridCol < gridCols)
  const top = Math.min(...cells.map((cell) => cell.gridRow))
  const topCols = cells.filter((cell) => cell.gridRow === top).map((cell) => cell.gridCol)
  const left = Math.min(...topCols)
  return `${top + 1} / ${left + 1} / span 1 / span ${Math.max(...topCols) - left + 1}`
}

// 실이 차지하는 칸 전체의 중심. 평면도 크기를 1로 본 비율이다.
function getRoomCenter(cells, gridRows, gridCols) {
  const center = (key, size) => {
    const values = cells.map((cell) => cell[key]).filter((value) => value >= 0 && value < size)
    return (Math.min(...values) + Math.max(...values) + 1) / 2 / size
  }
  return { $centerX: center('gridCol', gridCols), $centerY: center('gridRow', gridRows) }
}

function getRoomRegions(cells, gridRows, gridCols, passage) {
  const valid = cells.filter((cell) => Number.isInteger(cell?.gridRow) && cell.gridRow >= 0 && cell.gridRow < gridRows &&
    Number.isInteger(cell.gridCol) && cell.gridCol >= 0 && cell.gridCol < gridCols)
  const occupied = new Map(valid.map((cell) => [`${cell.gridRow}:${cell.gridCol}`, cell]))
  const positions = [...occupied.values()]
  if (positions.length === 0) return []
  if (!passage) {
    return positions.map(({ gridRow, gridCol }) => ({ gridArea: `${gridRow + 1} / ${gridCol + 1}` }))
  }

  const top = Math.min(...positions.map((cell) => cell.gridRow))
  const left = Math.min(...positions.map((cell) => cell.gridCol))
  const height = Math.max(...positions.map((cell) => cell.gridRow)) - top + 1
  const width = Math.max(...positions.map((cell) => cell.gridCol)) - left + 1
  if (positions.length === height * width) {
    return [{ gridArea: `${top + 1} / ${left + 1} / span ${height} / span ${width}` }]
  }

  return positions.map(({ gridRow, gridCol }) => ({
    gridArea: `${gridRow + 1} / ${gridCol + 1}`,
    borderTopWidth: occupied.has(`${gridRow - 1}:${gridCol}`) ? 0 : undefined,
    borderRightWidth: occupied.has(`${gridRow}:${gridCol + 1}`) ? 0 : undefined,
    borderBottomWidth: occupied.has(`${gridRow + 1}:${gridCol}`) ? 0 : undefined,
    borderLeftWidth: occupied.has(`${gridRow}:${gridCol - 1}`) ? 0 : undefined,
  }))
}

export default function CreativeFloorPlan({ title, grid, splitSupportRoom, zoom, roomCounts, selectedRoom, onRoomSelect, onRoomEdit, onPinSelect, roomIdsByName, renderRoomEditor, enlarge }) {
  return (
    <Canvas $count={grid.gridCols} $zoom={zoom} $enlarge={enlarge} aria-label={`${title} 평면도`}>
      <Title>{title}</Title>
      <CoordinateGrid $rows={grid.gridRows}>
        {grid.rooms.flatMap(({ id, name, cells }) => {
          const spaceName = name.trim()
          const passage = spaceName === '복도' || spaceName === '로비'
          const regions = getRoomRegions(cells, grid.gridRows, grid.gridCols, passage)
          const labels = splitSupportRoom && name === '교육환경지원실' && cells.length === 1
            ? ['청소실무원 휴게실', '재료실', name]
            : null
          const count = roomCounts.get(id) ?? 0
          const countLevel = count >= 5 ? 'high' : count >= 3 ? 'mid' : 'low'
          const roomLevel = count === 0 ? 'none' : countLevel
          const utility = spaceName === '승강기'

          const rooms = regions.map((style, index) => (
            <Room
              key={`${id}:${style.gridArea}`}
              data-area-id={id}
              $grouped={Boolean(labels)}
              $passage={passage}
              $utility={utility}
              $level={roomLevel}
              style={style}
              type="button"
              title={onRoomEdit ? `${name} (더블클릭해서 이름 수정)` : name}
              aria-label={name}
              tabIndex={index === 0 ? undefined : -1}
              aria-pressed={selectedRoom === id}
              onClick={(event) => {
                if (!onRoomEdit) onRoomSelect(id, name)
                // 키보드(Enter·Space)로 누르면 detail이 0이다. 더블클릭을 할 수 없으니 바로 수정한다.
                else if (event.detail === 0) onRoomEdit(id, name)
              }}
              onDoubleClick={onRoomEdit && (() => onRoomEdit(id, name))}
            >
              {index === 0 && (labels ? <RoomGroup>{labels.map((label) => <span key={label}>{label}</span>)}</RoomGroup> : renderRoomEditor ? <RoomName $length={name.length}>{name}</RoomName> : name)}
            </Room>
          ))
          if (regions.length > 0 && selectedRoom === id && renderRoomEditor) {
            rooms.push(
              <RoomEditorPopover key={`${id}:editor`} {...getRoomCenter(cells, grid.gridRows, grid.gridCols)}>
                {renderRoomEditor()}
              </RoomEditorPopover>,
            )
          }
          if (count === 0 || regions.length === 0) return rooms

          return [...rooms, (
            <Pin
              key={`${id}:pin`}
              $level={countLevel}
              style={{ gridArea: getPinArea(cells, grid.gridRows, grid.gridCols) }}
              type="button"
              aria-label={`${name} 미해결 신고 ${count}건`}
              aria-pressed={selectedRoom === id}
              onClick={() => onPinSelect(roomIdsByName?.get(name) ?? id)}
            >
              {count}
            </Pin>
          )]
        })}
      </CoordinateGrid>
    </Canvas>
  )
}
