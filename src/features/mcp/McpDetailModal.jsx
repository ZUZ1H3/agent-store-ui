import {
  Button,
  Chip,
  BadgeRow,
  Description,
  DetailHero,
  EntityIcon,
  Modal,
  Row,
  Rows,
  Section,
} from '../../ui'
import { formatDateTime, formatSize } from '../../lib/format'
import McpBadges from './McpBadges'

/**
 * 카드를 클릭했을 때 보여주는 읽기 전용 세부 정보.
 * 값이 없는 줄과 내용이 없는 섹션은 스스로 사라진다(Row/Section이 처리).
 *
 * @param {object} props
 * @param {import('./types').CatalogEntry} props.entry
 */
export default function McpDetailModal({ entry, onClose, onEdit }) {
  const title = entry.displayName || entry.name
  const tools = entry.tools ?? []
  // STDIO는 번들 업로드로만 등록/갱신한다 (URL 등록 폼에는 수정할 방법이 없다)
  const isBundle = entry.transport === 'STDIO'

  const hasProvider = Boolean(
    entry.developerName ||
      entry.developerUrl ||
      entry.docsUrl ||
      entry.supportUrl ||
      entry.privacyPolicyUrl ||
      entry.license ||
      entry.version,
  )

  const hasOAuth = Boolean(
    entry.authorizationUri ||
      entry.tokenUri ||
      entry.scope ||
      entry.extraParams ||
      entry.authScheme ||
      entry.supportsDcr != null,
  )
  const dcrLabel =
    entry.supportsDcr === true ? '지원' : entry.supportsDcr === false ? '미지원' : '미확인'

  return (
    <Modal
      title="세부 정보"
      onClose={onClose}
      wide
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            닫기
          </Button>
          {!isBundle && <Button onClick={() => onEdit(entry)}>수정</Button>}
        </>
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
        {/* 카드에서는 2줄로 잘리지만 여기서는 전문을 보여준다 */}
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
          {isBundle ? (
            <>
              <Row label="원본 파일명" value={entry.originalFileName} />
              <Row label="파일 크기" value={entry.fileSize ? formatSize(entry.fileSize) : null} />
              <Row label="런타임" value={entry.serverType} />
            </>
          ) : (
            <Row label="MCP 서버 URL" value={entry.serverUrl} link />
          )}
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

      <Section title="OAuth 설정" show={hasOAuth}>
        <Rows>
          <Row label="인가 URL" value={entry.authorizationUri} link />
          <Row label="토큰 URL" value={entry.tokenUri} link />
          <Row label="인증 스킴" value={entry.authScheme} />
          <Row label="추가 파라미터" value={entry.extraParams} />
          <Row label="스코프" value={entry.scope} />
          <Row label="DCR 지원 여부" value={dcrLabel} />
        </Rows>
      </Section>
    </Modal>
  )
}
