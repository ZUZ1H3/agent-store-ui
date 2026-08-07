import { formatDateTime } from '../../lib/format'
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
import s from './Customer.module.css'

/**
 * @param {object} props
 * @param {import('./types').Customer} props.customer
 */
export default function CustomerCard({ customer, onOpen, onEdit, onRegenerateKey, onDelete }) {
  return (
    <Card onOpen={() => onOpen(customer)} openLabel={`${customer.name} 세부 정보`}>
      <CardMenu>
        <Menu label={`${customer.name} 메뉴`}>
          <MenuItem onClick={() => onOpen(customer)}>세부 정보</MenuItem>
          <MenuItem onClick={() => onEdit(customer)}>수정</MenuItem>
          <MenuItem onClick={() => onRegenerateKey(customer)}>API 키 재발급</MenuItem>
          <MenuSeparator />
          <MenuItem danger onClick={() => onDelete(customer)}>
            삭제
          </MenuItem>
        </Menu>
      </CardMenu>

      <CardHead
        icon={<EntityIcon name={customer.name} />}
        title={customer.name}
        subtitle={customer.apiKey}
      />

      {/* 메모가 없어도 자리는 남긴다. 그래야 카드마다 아래 줄 높이가 같다. */}
      <CardTagline>{customer.memo}</CardTagline>

      <BadgeRow>
        <Badge variant={customer.active ? 'success' : 'neutral'}>
          {customer.active ? '사용 중' : '차단됨'}
        </Badge>
      </BadgeRow>

      <p className={s.lastAccess}>마지막 접속: {formatDateTime(customer.lastAccessedAt)}</p>
    </Card>
  )
}
