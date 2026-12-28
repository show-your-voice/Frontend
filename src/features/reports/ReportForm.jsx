import { useEffect, useRef } from 'react'
import styled from 'styled-components'
import Button from '../../components/Button.jsx'
import FieldError from '../../components/FieldError.jsx'
import TextField from '../../components/TextField.jsx'
import useForm from '../../hooks/useForm.js'
import ReportCategoryField from './ReportCategoryField.jsx'
import ReportPhotoField from './ReportPhotoField.jsx'
import { MAX_REPORT_PHOTOS, REPORT_CATEGORIES, REPORT_CATEGORY_CODES, REPORT_TEXT_LIMITS, validateReport } from './reportFormValidation.js'
import useReportPhotos from './useReportPhotos.js'
import { focusRing } from './reportStyles.js'
import { rdText } from '../../styles/theme.js'
import chevronLeftIcon from '../../assets/redesign/reports/icon-chevron-left.svg'
import pinIcon from '../../assets/redesign/reports/icon-pin.svg'

// 피그마 R-05: 밤하늘 배경 위에 720px 글래스 폼 카드가 가운데 놓인다. 헤더(64px) 아래 28px부터 시작한다.
const Page = styled.main`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  min-height: calc(100dvh - ${({ theme }) => theme.rd.layout.headerHeight});
  padding: 28px ${({ theme }) => theme.rd.space.lg} ${({ theme }) => theme.rd.layout.pageInset};
  color: ${({ theme }) => theme.rd.color.textPrimary};
  font-family: ${({ theme }) => theme.rd.font.family};
  color-scheme: light;

  @media (max-width: 600px) {
    padding: ${({ theme }) => theme.rd.space.md} ${({ theme }) => theme.rd.space.sm} ${({ theme }) => theme.rd.space.lg};
  }
`

const Header = styled.header`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  width: 100%;
  max-width: 720px;
  gap: ${({ theme }) => theme.rd.space.xs};
  color: ${({ theme }) => theme.rd.color.textOnScene};
`

const BackButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: ${({ theme }) => theme.rd.radius.full};
  background: transparent;
  cursor: pointer;
  ${focusRing}
`

const Title = styled.h1`
  margin: 0;
  color: ${({ theme }) => theme.rd.color.textOnScene};
  ${rdText('h2')}
`

const RoomGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  padding-left: 10px;
`

// 반투명 흰 알약에 핀 아이콘과 13px 위치 이름
const RoomInfo = styled.p`
  display: flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
  margin: 0;
  padding: 5px 12px 5px 8px;
  border: 1px solid #ffffff59;
  border-radius: ${({ theme }) => theme.rd.radius.full};
  background: #ffffff33;
  color: ${({ theme }) => theme.rd.color.textOnScene};
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  line-height: 16px;
  white-space: nowrap;

  &:is(button) {
    cursor: pointer;

    &:hover { background: #ffffff4d; }
  }

  ${focusRing}
`

const ChangeRoomButton = styled.button`
  padding: 0;
  border: 0;
  background: transparent;
  color: ${({ theme }) => theme.rd.color.textOnScene};
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  line-height: 16px;
  text-decoration: underline;
  white-space: nowrap;
  cursor: pointer;
  ${focusRing}
`

// 피그마 Report Form: 720px, 안쪽 여백 20px 32px, 항목 간격 20px, 보라 그라데이션 글래스 카드.
const Card = styled.fieldset.attrs({ 'data-snow-surface': '' })`
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
  min-width: 0;
  margin: 0;
  padding: 20px ${({ theme }) => theme.rd.space.xl};
  border: 1.5px solid ${({ theme }) => theme.rd.color.borderGlass};
  border-radius: ${({ theme }) => theme.rd.radius.xl};
  background: ${({ theme }) => theme.rd.gradient.mapCard};
  backdrop-filter: blur(10px);
  box-shadow: 0 12px 16px #1a1a6624, ${({ theme }) => theme.rd.shadow.highlight};

  @media (max-width: 600px) {
    padding: 20px ${({ theme }) => theme.rd.space.md};
  }
`

const Form = styled.form`
  width: 100%;
  max-width: 720px;
`

// 글자 수는 라벨 줄 오른쪽 끝에 붙는다(입력칸 아래 안내 자리 대신).
const CountedField = styled.div`
  position: relative;
  min-width: 0;
`

const Counter = styled.span`
  position: absolute;
  top: 3px;
  right: 0;
  color: #1b1a3fb3;
  font-size: 12px;
  line-height: 14px;
  pointer-events: none;
`

const Footer = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.rd.space.sm};

  @media (max-width: 600px) {
    > button { flex: 1; }
  }
`

// 피그마 Actions 버튼은 높이 44px, 좌우 32px이다.
const FooterButton = styled(Button)`
  height: 44px;
  padding: 0 ${({ theme }) => theme.rd.space.xl};
`

const serverErrorFocusOrder = ['category', 'title', 'content', 'improvement']

export default function ReportForm({ room, initialReport, submitting = false, submitError, serverErrors = {}, onFieldEdit, onPickRoom, onSubmit, onCancel }) {
  const { photos, error: photoError, addPhotos, removePhoto } = useReportPhotos(MAX_REPORT_PHOTOS, initialReport?.photos)
  const { values, errors, handleChange, handleSubmit } = useForm(
    {
      room: room?.id ?? '',
      category: REPORT_CATEGORIES.find((label) => REPORT_CATEGORY_CODES[label] === initialReport?.categoryCode) ?? '',
      title: initialReport?.title ?? '',
      content: initialReport?.content ?? '',
      improvement: initialReport?.improvement ?? '',
    },
    (report) => validateReport({ ...report, room: room?.id }),
    (report) => {
      if (!submitting) onSubmit?.({ ...report, room, photos: photos.map((photo) => photo.imageUrl ?? photo.file) })
    },
  )
  const formRef = useRef(null)

  useEffect(() => {
    const name = serverErrorFocusOrder.find((fieldName) => serverErrors[fieldName])
    const field = name && formRef.current?.elements[name]
    ;(field instanceof RadioNodeList ? field[0] : field)?.focus()
  }, [serverErrors])

  function changeField(event) {
    handleChange(event)
    onFieldEdit?.(event.target.name)
  }

  function lengthHelper(name) {
    return `${values[name].length}/${REPORT_TEXT_LIMITS[name]}`
  }

  // 글자 수를 라벨 줄 오른쪽에 두고, 입력칸 설명에는 오류 문구(TextField 규칙: `${id}-message`)와 글자 수를 함께 연결한다.
  function countedField(id, name, field) {
    const error = errors[name] || serverErrors[name]
    const counterId = `${id}-count`
    return (
      <CountedField>
        {field({ error, 'aria-describedby': [error && `${id}-message`, counterId].filter(Boolean).join(' ') })}
        <Counter id={counterId}>{lengthHelper(name)}</Counter>
      </CountedField>
    )
  }

  const submitLabel = initialReport ? '수정 저장' : '신고하기'
  const pendingLabel = initialReport ? '저장하는 중' : '신고하는 중'

  return (
    <Page>
      <Header>
        <BackButton type="button" aria-label="뒤로 가기" disabled={submitting} onClick={onCancel}>
          <img src={chevronLeftIcon} width="28" height="28" alt="" />
        </BackButton>
        <Title id="report-form-title">{initialReport ? '게시물 수정' : '불편 신고하기'}</Title>
        {room ? (
          <RoomGroup>
            <RoomInfo><img src={pinIcon} width="16" height="16" alt="" />{room.name} · {room.placeName}</RoomInfo>
            <ChangeRoomButton type="button" name="room" form="report-form" disabled={submitting} onClick={onPickRoom}>위치 변경</ChangeRoomButton>
          </RoomGroup>
        ) : (
          <RoomGroup>
            <RoomInfo as="button" type="button" name="room" form="report-form" disabled={submitting} onClick={onPickRoom}>
              <img src={pinIcon} width="16" height="16" alt="" />지도에서 실 선택
            </RoomInfo>
          </RoomGroup>
        )}
      </Header>
      <Form ref={formRef} id="report-form" noValidate onSubmit={handleSubmit} aria-labelledby="report-form-title" aria-busy={submitting}>
        <Card disabled={submitting}>
          <FieldError>{(!room && errors.room) || serverErrors.room}</FieldError>
          <ReportCategoryField
            name="category"
            categories={REPORT_CATEGORIES}
            value={values.category}
            error={errors.category || serverErrors.category}
            onChange={changeField}
          />
          {countedField('report-title', 'title', (props) => (
            <TextField
              id="report-title"
              name="title"
              label="제목"
              placeholder="제목을 입력하세요"
              value={values.title}
              onChange={changeField}
              {...props}
            />
          ))}
          {countedField('report-content', 'content', (props) => (
            <TextField
              id="report-content"
              name="content"
              label="본문"
              placeholder="불편한 점을 자세히 적어주세요."
              multiline
              value={values.content}
              onChange={changeField}
              {...props}
            />
          ))}
          {countedField('report-improvement', 'improvement', (props) => (
            <TextField
              id="report-improvement"
              name="improvement"
              label="개선 방향 (선택)"
              placeholder="이렇게 바뀌면 좋겠어요"
              value={values.improvement}
              onChange={changeField}
              {...props}
            />
          ))}
          <ReportPhotoField
            photos={photos}
            maxCount={MAX_REPORT_PHOTOS}
            error={photoError || serverErrors.photos}
            onAdd={(files) => {
              if (submitting) return
              addPhotos(files)
              onFieldEdit?.('photos')
            }}
            onRemove={(id) => {
              removePhoto(id)
              onFieldEdit?.('photos')
            }}
          />
          <FieldError>{submitError}</FieldError>
          <Footer>
            <FooterButton variant="secondary" size="medium" onClick={onCancel}>취소</FooterButton>
            <FooterButton type="submit" size="medium" fullWidth={false} disabled={submitting}>{submitting ? pendingLabel : submitLabel}</FooterButton>
          </Footer>
        </Card>
      </Form>
    </Page>
  )
}
