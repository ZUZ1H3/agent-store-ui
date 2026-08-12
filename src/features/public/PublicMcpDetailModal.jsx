import {
  BadgeRow,
  Button,
  Chip,
  Description,
  DetailHero,
  EntityIcon,
  Modal,
  Row,
  Rows,
  Section,
} from '../../ui'
import { formatDateTime } from '../../lib/format'
import McpBadges from '../mcp/McpBadges'

/**
 * 로그인 없이 보는 MCP 세부 정보. 관리자용 McpDetailModal과 달리 수정 버튼이 없고,
 * 공개 API(/api/public/mcp) 응답에 원래 없는 필드(OAuth 연동 정보 등)라 그 섹션도 없다.
 *
 * @param {object} props
 * @param {import('../mcp/types').CatalogEntry} props.entry
 */
export default function PublicMcpDetailModal({ entry, onClose }) {
  const title = entry.displayName || entry.name
  const tools = entry.tools ?? []

  const hasProvider = Boolean(
    entry.developerName ||
      entry.developerUrl ||
      entry.docsUrl ||
      entry.supportUrl ||
      entry.privacyPolicyUrl ||
      entry.license ||
      entry.version,
  )

  return (
    <Modal
      title="세부 정보"
      onClose={onClose}
      wide
      footer={
        <Button variant="secondary" onClick={onClose}>
          닫기
        </Button>
      }
    >
      <DetailHero
        icon={
          <EntityIcon
            base64={entry.iconBase64}
            contentType={entry.iconContentType}
            name={title}
            size="lg"
          />
        }
        title={title}
        subtitle={entry.name}
      >
        {entry.tagline && <Description>{entry.tagline}</Description>}
      </DetailHero>

      <McpBadges entry={entry} />

      {entry.description && (
        <Section title="설명">
          <Description>{entry.description}</Description>
        </Section>
      )}

      <Section title="연결 정보">
        <Rows>
          <Row label="MCP 서버 URL" value={entry.serverUrl} link />
          <Row label="전송 방식" value={entry.transport} />
          <Row label="인증 방식" value={entry.authType} />
          <Row label="갱신 일시" value={formatDateTime(entry.updatedAt)} />
        </Rows>
      </Section>

      <Section title="제공사 / 링크" show={hasProvider}>
        <Rows>
          <Row label="제공사" value={entry.developerName} />
          <Row label="제공사 링크" value={entry.developerUrl} link />
          <Row label="문서" value={entry.docsUrl} link />
          <Row label="지원" value={entry.supportUrl} link />
          <Row label="개인정보 처리 방침" value={entry.privacyPolicyUrl} link />
          <Row label="라이선스" value={entry.license} />
          <Row label="서버 버전" value={entry.version} />
        </Rows>
      </Section>

      <Section title={`툴 (${tools.length}개)`} show={tools.length > 0}>
        <BadgeRow>
          {tools.map((tool) => (
            <Chip key={tool}>{tool}</Chip>
          ))}
        </BadgeRow>
      </Section>
    </Modal>
  )
}
