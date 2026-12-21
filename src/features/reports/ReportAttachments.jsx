import { useState } from 'react'
import styled from 'styled-components'

// 피그마 Content Card · Photos: 84px 정사각 썸네일을 12px 간격으로 나열한다.
const Gallery = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.rd.space.sm};
  margin: 0;
  padding: 0;
  list-style: none;
`

const Photo = styled.li`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 84px;
  height: 84px;
  overflow: hidden;
  border: 1px solid #ffffffcc;
  border-radius: ${({ theme }) => theme.rd.radius.md};
  background: #ffffffb3;
  box-shadow: ${({ theme }) => theme.rd.shadow.highlight};
  color: ${({ theme }) => theme.rd.color.textSecondary};

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  svg {
    width: 24px;
    height: 24px;
  }
`

function AttachmentPreview({ src, alt }) {
  const [failed, setFailed] = useState(false)

  return (
    <Photo>
      {src && !failed ? (
        <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} />
      ) : (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label={alt}>
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <path d="m21 15-5-5L5 21" />
        </svg>
      )}
    </Photo>
  )
}

export default function ReportAttachments({ photos = [] }) {
  if (photos.length === 0) return null

  return (
    <Gallery aria-label="첨부 사진">
      {photos.map((photo) => <AttachmentPreview key={`${photo.id}-${photo.src ?? ''}`} {...photo} />)}
    </Gallery>
  )
}
