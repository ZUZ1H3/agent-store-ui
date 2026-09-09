import { formatDateTime, formatSize } from '../../lib/format'
import {
  Description,
  DetailHero,
  EntityIcon,
  Modal,
  Row,
  Rows,
  Section,
} from '../../ui'

/**
 * 스킬 세부 정보. MCP와 달리 파일 자체가 본체라서 파일 정보(크기/해시/원본 파일명)를 함께 보여준다.
 * 삭제·다운로드는 카드의 ⋮ 메뉴에도 있고 닫기는 Modal 헤더의 X로 이미 되므로 푸터를 두지 않는다.
 *
 * @param {object} props
 * @param {import('./api').Skill} props.entry
 */
export default function SkillDetailModal({ entry, onClose }) {
  return (
    <Modal title="스킬 세부 정보" onClose={onClose} wide>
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
    </Modal>
  )
}
