import { Badge, BadgeRow } from '../../ui'

/**
 * 전송 방식 · 인증 방식 · 툴 개수 · 버전 배지 묶음.
 * 카드와 상세 모달이 같은 조합을 쓰므로 여기서 한 번만 정한다.
 * (조합 규칙은 MCP 도메인 지식이라 ui/가 아니라 이 feature에 둔다)
 *
 * @param {object} props
 * @param {import('./types').CatalogEntry} props.entry
 * @param {boolean} [props.showVersion] 카드에서만 버전을 보여준다(상세엔 별도 줄이 있다)
 */
export default function McpBadges({ entry, showVersion }) {
  const toolCount = entry.tools?.length ?? 0

  return (
    <BadgeRow>
      {entry.transport && <Badge>{entry.transport}</Badge>}
      {entry.authType === 'OAUTH' ? (
        <Badge variant="success">OAuth</Badge>
      ) : (
        entry.authType && <Badge>{entry.authType}</Badge>
      )}
      {entry.authType === 'OAUTH' && entry.supportsDcr === true && <Badge variant="success">DCR 지원</Badge>}
      {entry.authType === 'OAUTH' && entry.supportsDcr === false && <Badge>DCR 미지원</Badge>}
      {toolCount > 0 && <Badge>툴 {toolCount}개</Badge>}
      {showVersion && entry.version && <Badge>v{entry.version}</Badge>}
    </BadgeRow>
  )
}
