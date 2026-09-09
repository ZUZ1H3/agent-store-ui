import { useState } from 'react'
import { Button, Modal } from '../../ui'
import s from './Customer.module.css'

/**
 * 등록/재발급 직후 딱 한 번만 전체 API 키를 보여주는 모달.
 * 목록/상세 화면은 항상 마스킹된 값만 받으므로, 이 순간 복사해두지 않으면 다시 볼 방법이 없다.
 *
 * @param {object} props
 * @param {string} props.customerName
 * @param {string} props.apiKey
 */
export default function ApiKeyRevealModal({ customerName, apiKey, onClose }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(apiKey)
      setCopied(true)
    } catch {
      // 클립보드 권한이 없는 환경도 있다 - 그래도 값은 화면에 그대로 남아있어 손으로 복사 가능
    }
  }

  return (
    <Modal title="API 키 발급됨" onClose={onClose} footer={<Button onClick={onClose}>확인</Button>}>
      <p>
        <strong>{customerName}</strong> API 키 발급 완료
      </p>

      <div className={s.keyRow}>
        <span className={s.keyValue}>{apiKey}</span>
        <Button variant="secondary" size="sm" onClick={copy}>
          {copied ? '복사됨' : '복사'}
        </Button>
      </div>
    </Modal>
  )
}
