import { formatSize } from '../../lib/format'
import {
  Badge,
  BadgeRow,
  Card,
  CardHead,
  CardMenu,
  CardTagline,
  EntityIcon,
  Menu,
  MenuItem,
  MenuSeparator,
} from '../../ui'
import { skillDownloadUrl } from './api'

/**
 * @param {object} props
 * @param {import('./api').Skill} props.entry
 */
export default function SkillCard({ entry, onOpen, onAssignCategory, onDelete }) {
  return (
    <Card onOpen={() => onOpen(entry)} openLabel={`${entry.name} 세부 정보`}>
      <CardMenu>
        <Menu label={`${entry.name} 메뉴`}>
          <MenuItem onClick={() => onOpen(entry)}>세부 정보</MenuItem>
          <MenuItem as="a" href={skillDownloadUrl(entry.name)}>
            다운로드
          </MenuItem>
          <MenuItem onClick={() => onAssignCategory(entry)}>카테고리 지정</MenuItem>
          <MenuSeparator />
          <MenuItem danger onClick={() => onDelete(entry)}>
            삭제
          </MenuItem>
        </Menu>
      </CardMenu>

      <CardHead
        icon={<EntityIcon name={entry.name} />}
        title={entry.name}
        subtitle={formatSize(entry.fileSize)}
      />

      {/* 설명이 없어도 자리는 남긴다. 그래야 카드 높이가 서로 맞는다. */}
      <CardTagline>{entry.description}</CardTagline>

      {entry.categoryName && (
        <BadgeRow>
          <Badge>{entry.categoryName}</Badge>
        </BadgeRow>
      )}
    </Card>
  )
}
