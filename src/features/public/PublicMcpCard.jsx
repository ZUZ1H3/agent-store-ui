import { Card, CardHead, CardTagline, EntityIcon } from '../../ui'
import McpBadges from '../mcp/McpBadges'

/**
 * 로그인 없이 보는 화면의 MCP 카드. 관리자 카드(McpCard)와 달리 메뉴(수정/삭제)가 없고,
 * 클릭하면 읽기 전용 세부 정보만 연다.
 *
 * @param {object} props
 * @param {import('../mcp/types').CatalogEntry} props.entry
 */
export default function PublicMcpCard({ entry, onOpen }) {
  const title = entry.displayName || entry.name

  return (
    <Card onOpen={() => onOpen(entry)} openLabel={`${title} 세부 정보`}>
      <CardHead
        icon={
          <EntityIcon base64={entry.iconBase64} contentType={entry.iconContentType} name={title} />
        }
        title={title}
        subtitle={entry.name}
      />
      <CardTagline>{entry.tagline}</CardTagline>
      <McpBadges entry={entry} />
    </Card>
  )
}
