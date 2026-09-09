import { useState } from 'react'
import { useAsyncResource } from '../hooks/useAsyncResource'
import Badge from './Badge'
import Button from './Button'
import { ErrorState, Loading } from './states'
import Modal from './Modal'
import { useConfirm } from './ConfirmContext'
import { useToast } from './ToastContext'
import s from './CategoryManageModal.module.css'

/**
 * 카테고리 목록 관리 모달 (등록/이름수정/삭제). MCP·스킬처럼 카테고리 목록이 완전히
 * 별개인 도메인들이 api만 바꿔서 공유한다.
 *
 * @param {object} props
 * @param {string} props.title 예: 'MCP 카테고리 관리'
 * @param {string} props.entityLabel 삭제 확인 문구에 쓰일 소속 항목 이름, 예: 'MCP', '스킬'
 * @param {string} props.placeholder 새 카테고리 입력창 placeholder
 * @param {{ list: Function, create: Function, rename: Function, remove: Function }} props.api
 * @param {Record<string, number>} [props.counts] 카테고리 이름별 건수(categoryCounts 결과).
 *   목록 배지와 삭제 확인 문구에 실제 영향 범위를 보여주는 데 쓴다.
 * @param {() => void} props.onClose
 * @param {() => void} [props.onChange] 목록이 바뀔 때마다 호출 - 부모 화면의 필터 옵션을 새로고침한다.
 */
export default function CategoryManageModal({ title, entityLabel, placeholder, api, counts, onClose, onChange }) {
  const { data: categories, loading, error, reload } = useAsyncResource(api.list, [])
  const toast = useToast()
  const confirm = useConfirm()
  const [newName, setNewName] = useState('')
  const [creating, setCreating] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [editingName, setEditingName] = useState('')

  const afterChange = async () => {
    await reload()
    onChange?.()
  }

  const add = async (e) => {
    e.preventDefault()
    const name = newName.trim()
    if (!name) return

    setCreating(true)
    try {
      await api.create(name)
      setNewName('')
      await afterChange()
    } catch (err) {
      toast(err.message, 'danger')
    } finally {
      setCreating(false)
    }
  }

  const startRename = (category) => {
    setEditingId(category.id)
    setEditingName(category.name)
  }

  const saveRename = async (category) => {
    const name = editingName.trim()
    if (!name || name === category.name) {
      setEditingId(null)
      return
    }
    try {
      await api.rename(category.id, name)
      setEditingId(null)
      await afterChange()
    } catch (err) {
      toast(err.message, 'danger')
    }
  }

  const remove = async (category) => {
    const affected = counts?.[category.name] ?? 0
    const impact =
      affected > 0
        ? `이 카테고리를 쓰던 ${entityLabel} ${affected}건이 기타로 이동합니다.`
        : `이 카테고리를 쓰는 ${entityLabel}은 없습니다.`
    const confirmed = await confirm({
      title: '카테고리 삭제',
      message: `'${category.name}'을 삭제할까요?\n${impact}`,
      confirmLabel: '삭제',
      danger: true,
    })
    if (!confirmed) return

    try {
      await api.remove(category.id)
      await afterChange()
      toast(`'${category.name}'을 삭제했습니다.`)
    } catch (err) {
      toast(err.message, 'danger')
    }
  }

  return (
    <Modal title={title} onClose={onClose}>
      <form className={s.addRow} onSubmit={add}>
        <input
          className={s.input}
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder={placeholder}
        />
        <Button type="submit" size="sm" disabled={creating || !newName.trim()}>
          추가
        </Button>
      </form>

      {error && <ErrorState title="목록을 불러오지 못했습니다." message={error} onRetry={reload} />}
      {loading && <Loading compact />}

      {!loading && !error && (
        <ul className={s.list}>
          {categories.length === 0 && <li className={s.empty}>등록된 카테고리가 없습니다.</li>}
          {categories.map((category) => (
            <li key={category.id} className={s.row}>
              {editingId === category.id ? (
                <input
                  className={s.input}
                  value={editingName}
                  onChange={(e) => setEditingName(e.target.value)}
                  onBlur={() => saveRename(category)}
                  onKeyDown={(e) => e.key === 'Enter' && saveRename(category)}
                  autoFocus
                />
              ) : (
                <span className={s.name}>
                  {category.name}
                  <button
                    type="button"
                    className={s.iconButton}
                    aria-label={`'${category.name}' 이름 수정`}
                    onClick={() => startRename(category)}
                  >
                    <PencilIcon />
                  </button>
                  {counts?.[category.name] > 0 && <Badge>{counts[category.name]}개</Badge>}
                </span>
              )}
              <button
                type="button"
                className={`${s.iconButton} ${s.deleteButton}`}
                aria-label={`'${category.name}' 삭제`}
                onClick={() => remove(category)}
              >
                <XIcon />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  )
}

function PencilIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
      <path
        d="M9.5 1.5 12.5 4.5 4.5 12.5 1.5 12.5 1.5 9.5Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M8 3 11 6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  )
}

function XIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
      <path
        d="M3 3 11 11 M11 3 3 11"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}
