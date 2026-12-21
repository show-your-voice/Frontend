import { useState } from 'react'
import styled from 'styled-components'
import chevronDownWhite from '../../assets/redesign/icon-chevron-down-white.svg'
import checkIcon from '../../assets/redesign/map/icon-check.svg'
import { rdText } from '../../styles/theme.js'
import MapIcon from './MapIcon.jsx'
import { placePill } from './mapStyles.js'
import { buildingFloorPattern } from './schoolMapPreviewData.js'

const Menu = styled.div`
  position: relative;
  z-index: 2;
  display: flex;
  gap: ${({ theme }) => theme.rd.space.xs};
`

const MenuAnchor = styled.div`
  position: relative;
`

const Toggle = styled.button`
  ${placePill}
  ${({ $selected }) => $selected && 'padding-right: 12px;'}
`

// 층 선택 메뉴(R-03-2). 알약 아래 8px에 뜨는 글래스 패널.
const Options = styled.ul`
  position: absolute;
  top: calc(100% + 8px);
  inset-inline-start: 0;
  display: grid;
  gap: 2px;
  box-sizing: border-box;
  width: max-content;
  min-width: 184px;
  max-height: min(440px, 65dvh);
  overflow-y: auto;
  margin: 0;
  padding: ${({ theme }) => theme.rd.space.xs};
  border: 1px solid #ffffffcc;
  border-radius: ${({ theme }) => theme.rd.radius.md};
  background: ${({ theme }) => theme.rd.color.glassStrong};
  box-shadow: ${({ theme }) => theme.rd.shadow.panel}, ${({ theme }) => theme.rd.shadow.highlight};
  backdrop-filter: blur(10px);
  list-style: none;

  button {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: ${({ theme }) => theme.rd.space.sm};
    width: 100%;
    height: 40px;
    padding: 0 ${({ theme }) => theme.rd.space.sm};
    border: 0;
    border-radius: 10px;
    background: transparent;
    color: ${({ theme }) => theme.rd.color.textPrimary};
    font: inherit;
    ${rdText('b2')}
    text-align: left;
    white-space: nowrap;
    cursor: pointer;
  }

  button:hover { background: ${({ theme }) => theme.rd.color.brandSoft}; }
  button[aria-current='true'] {
    background: ${({ theme }) => theme.rd.color.brandSoft};
    color: ${({ theme }) => theme.rd.color.indigo700};
    font-weight: 500;
  }
  /* 선택된 층 왼쪽의 세로 막대 */
  button[aria-current='true']::before {
    position: absolute;
    top: 9px;
    bottom: 9px;
    left: 0;
    width: 3px;
    border-radius: 999px;
    background: ${({ theme }) => theme.rd.color.brand};
    content: '';
  }
  button:focus-visible { outline: 2px solid ${({ theme }) => theme.rd.color.borderFocus}; outline-offset: -2px; }
`

export default function PlaceDropdown({ places, selectedPlaceId, onSelect }) {
  const [openBuilding, setOpenBuilding] = useState(null)
  const buildings = ['창의관', '우정관'].map((name) => ({
    name,
    places: places.filter((place) => buildingFloorPattern.exec(place.name)?.[1] === name),
  })).filter((building) => building.places.length > 0)
  function selectPlace(placeId) {
    onSelect(placeId)
    setOpenBuilding(null)
  }

  return (
    <Menu onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpenBuilding(null)
    }}>
      {buildings.map(({ name, places: buildingPlaces }) => {
        const selectedPlace = buildingPlaces.find((place) => place.id === selectedPlaceId)
        const isOpen = openBuilding === name

        return (
          <MenuAnchor key={name}>
            <Toggle type="button" $selected={Boolean(selectedPlace)} aria-haspopup="true" aria-expanded={isOpen} onClick={() => setOpenBuilding((current) => current === name ? null : name)}>
              {selectedPlace?.name ?? name}
              {selectedPlace && <img src={chevronDownWhite} width="16" height="16" alt="" />}
            </Toggle>
            {isOpen && (
              <Options aria-label={`${name} 층 선택`}>
                {buildingPlaces.map((place) => (
                  <li key={place.id}>
                    <button type="button" aria-current={place.id === selectedPlaceId} onClick={() => selectPlace(place.id)}>
                      {place.name}
                      {place.id === selectedPlaceId && <MapIcon $src={checkIcon} $size={16} />}
                    </button>
                  </li>
                ))}
              </Options>
            )}
          </MenuAnchor>
        )
      })}
    </Menu>
  )
}
