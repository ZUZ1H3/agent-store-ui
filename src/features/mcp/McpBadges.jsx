import { Badge, BadgeRow } from '../../ui'

/**
 * 전송 방식 · 인증 방식 배지 묶음.
 * 카드와 상세 모달이 같은 조합을 쓰므로 여기서 한 번만 정한다.
 * (조합 규칙은 MCP 도메인 지식이라 ui/가 아니라 이 feature에 둔다)
 *
 * 툴 개수 · 버전은 상세 모달에 이미 별도 줄(툴 목록 섹션, 서버 버전 행)이 있어 배지로는 보여주지 않는다.
 *
 * @param {object} props
 * @param {import('./types').CatalogEntry} props.entry
 */
export default function McpBadges({ entry }) {
  return (
    <BadgeRow>
      {entry.transport && (
        <Badge variant={entry.transport === 'STDIO' ? 'warning' : 'accent'}>{entry.transport}</Badge>
      )}
      {entry.authType === 'OAUTH' && <Badge variant="success">OAuth</Badge>}
      {entry.authType === 'API_KEY' && <Badge>API_KEY</Badge>}
      {/* NONE은 굳이 알릴 값이 아니라 배지를 달지 않는다 */}
      {entry.authType === 'OAUTH' && entry.supportsDcr === true && <Badge variant="success">DCR 지원</Badge>}
      {entry.authType === 'OAUTH' && entry.supportsDcr === false && <Badge variant="danger">DCR 미지원</Badge>}
      {entry.categoryName && <Badge>{entry.categoryName}</Badge>}
    </BadgeRow>
  )
}
