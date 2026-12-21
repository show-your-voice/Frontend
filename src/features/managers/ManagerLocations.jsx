import styled from 'styled-components'
import LocationTag from '../../components/LocationTag.jsx'

// 장소 배지(피그마 Place Badge)를 8px 간격으로 줄바꿈하며 나열한다.
const Locations = styled.ul`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.rd.space.xs};
  margin: 0;
  padding: 0;
  list-style: none;

  > li {
    max-width: 100%;
  }
`

export default function ManagerLocations({ locations = [] }) {
  if (locations.length === 0) return '—'

  return (
    <Locations aria-label="담당 장소" role="list">
      {locations.map((location) => (
        <li key={location}><LocationTag>{location}</LocationTag></li>
      ))}
    </Locations>
  )
}
