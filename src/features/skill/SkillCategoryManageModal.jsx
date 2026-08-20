import { useState } from 'react'
import { useAsyncResource } from '../../hooks/useAsyncResource'
import { Button, ErrorState, Loading, Modal, useConfirm, useToast } from '../../ui'
import {
  createSkillCategory,
  deleteSkillCategory,
  listSkillCategories,
  renameSkillCategory,
} from './categoryApi'
import s from './CategoryManageModal.module.css'

/**
 * 스킬 카테고리 목록 관리 모달 (등록/이름수정/삭제). MCP 카테고리와는 완전히 별개 목록이다.
 *
 * @param {object} props
 * @param {() => void} props.onClose
 * @param {() => void} [props.onChange] 목록이 바뀔 때마다 호출 - 부모 화면의 필터 옵션을 새로고침한다.
 */
export default function SkillCategoryManageModal({ onClose, onChange }) {
  const { data: categories, loading, error, reload } = useAsyncResource(listSkillCategories, [])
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
      await createSkillCategory(name)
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
      await renameSkillCategory(category.id, name)
      setEditingId(null)
      await afterChange()
    } catch (err) {
      toast(err.message, 'danger')
    }
  }

  const remove = async (category) => {
    const confirmed = await confirm({
      title: '카테고리 삭제',
      message: `'${category.name}'을 삭제할까요?\n이 카테고리를 쓰던 스킬은 기타로 남습니다.`,
      confirmLabel: '삭제',
      danger: true,
    })
    if (!confirmed) return

    try {
      await deleteSkillCategory(category.id)
      await afterChange()
      toast(`'${category.name}'을 삭제했습니다.`)
    } catch (err) {
      toast(err.message, 'danger')
    }
  }

  return (
    <Modal title="스킬 카테고리 관리" onClose={onClose} footer={<Button onClick={onClose}>닫기</Button>}>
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
                <span className={s.name}>{category.name}</span>
              )}
              <div className={s.actions}>
                <Button variant="secondary" size="sm" onClick={() => startRename(category)}>
                  이름수정
                </Button>
                <Button variant="danger" size="sm" onClick={() => remove(category)}>
                  삭제
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <form className={s.addRow} onSubmit={add}>
        <input
          className={s.input}
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="새 카테고리명 (예: 영업)"
        />
        <Button type="submit" size="sm" disabled={creating || !newName.trim()}>
          추가
        </Button>
      </form>
    </Modal>
  )
}
