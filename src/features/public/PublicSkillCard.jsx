import { formatDateTime, formatSize } from '../../lib/format'
import { Badge, BadgeRow, Card, CardHead, CardTagline, EntityIcon } from '../../ui'
import s from './Public.module.css'

/**
 * 로그인 없이 보는 화면의 스킬 카드. SKILL.md 전문은 보여주지 않는다(공개 API에도 없음).
 * 클릭하면 읽기 전용 세부 정보만 연다.
 *
 * @param {object} props
 * @param {import('../skill/api').Skill} props.entry
 */
export default function PublicSkillCard({ entry, onOpen }) {
  return (
    <Card onOpen={() => onOpen(entry)} openLabel={`${entry.name} 세부 정보`}>
      <CardHead
        icon={<EntityIcon name={entry.name} />}
        title={entry.name}
        subtitle={formatSize(entry.fileSize)}
      />
      <CardTagline>{entry.description}</CardTagline>

      {entry.categoryName && (
        <BadgeRow>
          <Badge>{entry.categoryName}</Badge>
        </BadgeRow>
      )}

      <p className={s.updatedAt}>갱신 {formatDateTime(entry.updatedAt)}</p>
    </Card>
  )
}
