import { formatDateTime, formatSize } from '../../lib/format'
import {
  Button,
  Description,
  DetailHero,
  EntityIcon,
  Hint,
  Modal,
  Row,
  Rows,
  Section,
} from '../../ui'
import { skillDownloadUrl } from './api'

/**
 * 스킬 세부 정보. MCP와 달리 파일 자체가 본체라서 파일 정보(크기/해시/원본 파일명)를 함께 보여준다.
 *
 * @param {object} props
 * @param {import('./api').Skill} props.entry
 */
export default function SkillDetailModal({ entry, onClose, onDelete }) {
  return (
    <Modal
      title="스킬 세부 정보"
      onClose={onClose}
      wide
      footer={
        <>
          <Button variant="danger" onClick={() => onDelete(entry)}>
            삭제
          </Button>
          <Button variant="secondary" onClick={onClose}>
            닫기
          </Button>
          <Button as="a" href={skillDownloadUrl(entry.name)}>
            다운로드
          </Button>
        </>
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
          <Row label="원본 파일명" value={entry.originalFileName} />
          <Row label="크기" value={formatSize(entry.fileSize)} />
          <Row label="zip 해시" value={entry.zipHash} />
          <Row label="등록 일시" value={formatDateTime(entry.regDate)} />
          <Row label="갱신 일시" value={formatDateTime(entry.updatedAt)} />
        </Rows>
      </Section>

      <Hint>
        이름과 설명은 zip 안 SKILL.md의 frontmatter에서 읽어온 값입니다. 내용을 바꾸려면 수정한 zip을
        같은 이름으로 다시 업로드하세요.
      </Hint>
    </Modal>
  )
}
