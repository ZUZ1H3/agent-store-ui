import { useCallback } from 'react'
import { useAsyncResource } from '../../hooks/useAsyncResource'
import { formatDateTime } from '../../lib/format'
import {
  Badge,
  Button,
  DetailHero,
  EntityIcon,
  ErrorState,
  Loading,
  Modal,
  Row,
  Rows,
  Section,
} from '../../ui'
import { listActivity } from './api'
import s from './Customer.module.css'
import { ACTIVITY_LABELS } from './types'

/**
 * @param {object} props
 * @param {import('./types').Customer} props.customer
 */
export default function CustomerDetailModal({ customer, onClose, onEdit, onRegenerateKey }) {
  // 목록과 같은 훅을 쓴다. loading/error/재시도가 따라오므로 여기서 다시 만들지 않는다.
  const fetchActivity = useCallback(() => listActivity(customer.id), [customer.id])
  const { data: activity, loading, error, reload } = useAsyncResource(fetchActivity, [])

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
          <Button variant="secondary" onClick={() => onRegenerateKey(customer)}>
            API 키 재발급
          </Button>
          <Button onClick={() => onEdit(customer)}>수정</Button>
        </>
      }
    >
      <DetailHero icon={<EntityIcon name={customer.name} size="lg" />} title={customer.name}>
        <Badge variant={customer.active ? 'success' : 'neutral'}>
          {customer.active ? '사용 중' : '차단됨'}
        </Badge>
      </DetailHero>

      <Section title="연결 정보">
        <Rows>
          <Row label="API 키" value={customer.apiKey} />
          <Row label="메모" value={customer.memo} />
          <Row label="마지막 접속" value={formatDateTime(customer.lastAccessedAt)} />
          <Row label="등록일" value={formatDateTime(customer.regDate)} />
        </Rows>
      </Section>

      <Section title="활동 이력">
        <div className={s.activityArea}>
          {loading && <Loading label="이력을 불러오는 중…" compact />}

          {!loading && error && (
            <ErrorState title="이력을 불러오지 못했습니다." message={error} onRetry={reload} />
          )}

          {!loading && !error && activity.length === 0 && (
            <p className={s.activityEmpty}>아직 활동 이력이 없습니다.</p>
          )}

          {!loading && !error && activity.length > 0 && (
            <ul className={s.activityList}>
              {activity.map((entry) => (
                <li key={entry.id} className={s.activityItem}>
                  <span>
                    {ACTIVITY_LABELS[entry.actionType] ?? entry.actionType}
                    {entry.targetName && ` · ${entry.targetName}`}
                  </span>
                  <span className={s.activityTime}>{formatDateTime(entry.occurredAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Section>
    </Modal>
  )
}
