import { formatDateTime, formatSize } from '../../lib/format'
import { Button, Description, DetailHero, EntityIcon, Modal, Row, Rows, Section } from '../../ui'

/**
 * 로그인 없이 보는 스킬 세부 정보. 공개 API(/api/public/skill)에는 zip 다운로드 권한이나
 * 원본 파일명·해시가 없어서, 관리자용 SkillDetailModal과 달리 다운로드/삭제 버튼과
 * 그 필드들의 행을 빼고 보여준다.
 *
 * @param {object} props
 * @param {import('./api').PublicSkill} props.entry
 */
export default function PublicSkillDetailModal({ entry, onClose }) {
  return (
    <Modal
      title="스킬 세부 정보"
      onClose={onClose}
      wide
      footer={
        <Button variant="secondary" onClick={onClose}>
          닫기
        </Button>
      }
    >
      <DetailHero
        icon={<EntityIcon name={entry.name} size="lg" />}
        title={entry.name}
        subtitle={formatSize(entry.fileSize)}
      />

      {entry.description && (
        <Section title="설명">
          <Description>{entry.description}</Description>
        </Section>
      )}

      <Section title="파일 정보">
        <Rows>
          <Row label="카테고리" value={entry.categoryName || '기타'} />
          <Row label="크기" value={formatSize(entry.fileSize)} />
          <Row label="등록 일시" value={formatDateTime(entry.regDate)} />
          <Row label="갱신 일시" value={formatDateTime(entry.updatedAt)} />
        </Rows>
      </Section>
    </Modal>
  )
}
