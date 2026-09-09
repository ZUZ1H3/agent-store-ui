import {
  Card,
  CardHead,
  CardMenu,
  CardTagline,
  EntityIcon,
  Menu,
  MenuItem,
  MenuSeparator,
} from '../../ui'
import McpBadges from './McpBadges'

/**
 * @param {object} props
 * @param {import('./types').CatalogEntry} props.entry
 */
export default function McpCard({
  entry,
  onOpen,
  onEdit,
  onRenameDisplayName,
  onAssignCategory,
  onReplace,
  onDelete,
}) {
  const title = entry.displayName || entry.name
  // STDIO는 번들 업로드로만 등록하고, 갱신은 별도 교체 메뉴로만 한다(같은 name 재업로드는
  // 신규 등록 경로에서 막힌다 - 사고 방지).
  // URL 등록 폼에는 command/args/env를 다룰 방법이 없어 수정 메뉴를 보여주지 않는다.
  // 대신 표시 이름만은 따로 고칠 수 있다(등록 슬러그가 그대로 노출되는 경우가 많아서).
  const isBundle = entry.transport === 'STDIO'

  return (
    <Card onOpen={() => onOpen(entry)} openLabel={`${title} 세부 정보`}>
      <CardMenu>
        <Menu label={`${title} 메뉴`}>
          {isBundle ? (
            <>
              <MenuItem onClick={() => onRenameDisplayName(entry)}>표시 이름 수정</MenuItem>
              <MenuItem onClick={() => onReplace(entry)}>교체</MenuItem>
            </>
          ) : (
            <MenuItem onClick={() => onEdit(entry)}>수정</MenuItem>
          )}
          <MenuItem onClick={() => onAssignCategory(entry)}>카테고리 수정</MenuItem>
          <MenuSeparator />
          <MenuItem danger onClick={() => onDelete(entry)}>
            삭제
          </MenuItem>
        </Menu>
      </CardMenu>

      <CardHead
        icon={
          <EntityIcon base64={entry.iconBase64} contentType={entry.iconContentType} name={title} />
        }
        title={title}
        subtitle={entry.name}
      />

      {/* 소개문이 없어도 자리는 남긴다. 그래야 카드마다 배지 줄 높이가 같다. */}
      <CardTagline>{entry.tagline}</CardTagline>

      <McpBadges entry={entry} />
    </Card>
  )
}
