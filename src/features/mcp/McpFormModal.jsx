import { useState } from 'react'
import { useAsyncResource } from '../../hooks/useAsyncResource'
import {
  Button,
  EntityIcon,
  ErrorState,
  Field,
  FieldError,
  FieldGrid,
  FieldRow,
  FieldSection,
  Modal,
  SortSelect,
} from '../../ui'
import { discoverMcp } from './api'
import { listMcpCategories } from './categoryApi'
import { emptyForm, entryToForm, formToPayload, validateForm, visibleFields } from './fields'

// 아이콘 필드는 값이 두 개라서 field.key가 없다. label을 연결할 id는 여기서 정해준다.
const ICON_INPUT_ID = 'mcp-icon-file'

/**
 * 카탈로그 항목 등록/수정 모달.
 * 필드 구성은 fields.js가 전부 갖고 있고 여기서는 그리기와 제출만 한다.
 *
 * @param {object} props
 * @param {import('./types').CatalogEntry | null} props.entry null이면 등록
 * @param {(payload: object) => Promise<void>} props.onSubmit
 */
export default function McpFormModal({ entry, onClose, onSubmit }) {
  const isEdit = Boolean(entry)
  const { data: categories } = useAsyncResource(listMcpCategories, [])
  // entry는 모달이 열릴 때 정해지고 그동안 바뀌지 않으므로 초기값으로만 읽는다.
  // (이전에는 useEffect로 form을 동기화했는데 초기화 이상의 일을 하지 않았다)
  const [form, setForm] = useState(() => (entry ? entryToForm(entry) : emptyForm()))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [discovering, setDiscovering] = useState(false)
  const [discoverError, setDiscoverError] = useState(null)

  const setValue = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))
  // SortSelect는 이벤트가 아니라 값을 직접 넘겨준다(네이티브 select 대체용).
  const setFieldValue = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }))

  // MCP 서버 URL만으로 채울 수 있는 항목을 자동으로 채운다. 실패해도 폼은 그대로 남아있어
  // 관리자가 나머지(혹은 전부)를 손으로 입력해 등록할 수 있다.
  const discover = async () => {
    if (!form.serverUrl?.trim()) {
      setDiscoverError('MCP 서버 URL을 먼저 입력하세요.')
      return
    }
    setDiscoverError(null)
    setDiscovering(true)
    try {
      const result = await discoverMcp(form.serverUrl.trim())
      if (!result.connected) {
        setDiscoverError(result.failureMessage ?? '연결하지 못했습니다. 아래 항목을 직접 입력해주세요.')
        return
      }
      setForm((prev) => ({
        ...prev,
        tools: result.tools?.length ? result.tools.join('\n') : prev.tools,
        version: result.version || prev.version,
        description: result.description || prev.description,
        developerUrl: result.websiteUrl || prev.developerUrl,
        iconBase64: result.iconBase64 || prev.iconBase64,
        iconContentType: result.iconContentType || prev.iconContentType,
        authType: result.oauthDetected ? 'OAUTH' : prev.authType,
        authorizationUri: result.authorizationUri || prev.authorizationUri,
        tokenUri: result.tokenUri || prev.tokenUri,
        scope: result.scope || prev.scope,
      }))
    } catch (err) {
      setDiscoverError(err.message)
    } finally {
      setDiscovering(false)
    }
  }

  // 아이콘 파일을 base64로 변환해 담는다. 서버는 base64 문자열과 MIME 타입을 따로 저장한다.
  const pickIcon = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      // "data:image/png;base64,XXXX" 에서 뒤쪽 순수 base64만 저장
      const base64 = String(reader.result).split(',')[1] ?? ''
      setForm((prev) => ({ ...prev, iconBase64: base64, iconContentType: file.type }))
    }
    reader.readAsDataURL(file)
  }

  const clearIcon = () => setForm((prev) => ({ ...prev, iconBase64: '', iconContentType: '' }))

  const submit = async (e) => {
    e.preventDefault()

    const problem = validateForm(form)
    if (problem) {
      setError(problem)
      return
    }

    setError(null)
    setSaving(true)
    try {
      await onSubmit(formToPayload(form))
    } catch (err) {
      // 실패하면 모달을 열어둔 채 원인을 보여준다
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      title={isEdit ? 'MCP 수정' : 'MCP 추가'}
      onClose={onClose}
      onSubmit={submit}
      wide
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            취소
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? '저장 중…' : isEdit ? '수정' : '등록'}
          </Button>
        </>
      }
    >
      {error && <ErrorState title="저장하지 못했습니다." message={error} />}

      <FieldGrid>
        {visibleFields(form).map((field) =>
          field.section ? (
            <FieldSection key={field.section}>{field.section}</FieldSection>
          ) : (
            <Field
              key={field.key ?? field.label}
              label={field.label}
              htmlFor={field.type === 'icon' ? ICON_INPUT_ID : field.key}
              required={field.required}
              full={field.full}
              hint={(isEdit && field.hintOnEdit) || field.hint}
            >
              {renderControl(field, {
                form,
                isEdit,
                setValue,
                setFieldValue,
                pickIcon,
                clearIcon,
                discover,
                discovering,
                categories,
              })}
              {field.discoverable && discoverError && <FieldError>{discoverError}</FieldError>}
            </Field>
          ),
        )}
      </FieldGrid>
    </Modal>
  )
}

/** 스키마로 표현되지 않는 특수 컨트롤(아이콘, 자동 조회)은 여기서 탈출구를 갖는다. */
function renderControl(
  field,
  { form, isEdit, setValue, setFieldValue, pickIcon, clearIcon, discover, discovering, categories },
) {
  if (field.type === 'icon') {
    return (
      <FieldRow>
        <EntityIcon base64={form.iconBase64} contentType={form.iconContentType} />
        <input id={ICON_INPUT_ID} type="file" accept="image/*" onChange={pickIcon} />
        {form.iconBase64 && (
          <Button variant="ghost" onClick={clearIcon}>
            제거
          </Button>
        )}
      </FieldRow>
    )
  }

  const common = {
    id: field.key,
    value: form[field.key],
    onChange: setValue(field.key),
    placeholder: field.placeholder,
    disabled: isEdit && field.lockOnEdit,
  }

  if (field.discoverable) {
    return (
      <FieldRow>
        <input {...common} style={{ flex: 1 }} />
        <Button type="button" variant="secondary" onClick={discover} disabled={discovering}>
          {discovering ? '조회 중…' : '자동 조회'}
        </Button>
      </FieldRow>
    )
  }

  if (field.type === 'select') {
    return (
      <SortSelect
        id={field.key}
        label={field.label}
        fullWidth
        disabled={common.disabled}
        value={form[field.key]}
        onChange={setFieldValue(field.key)}
        options={field.options.map((option) => ({ key: option, label: option }))}
      />
    )
  }

  if (field.type === 'boolean') {
    return (
      <SortSelect
        id={field.key}
        label={field.label}
        fullWidth
        disabled={common.disabled}
        value={form[field.key]}
        onChange={setFieldValue(field.key)}
        options={[
          { key: '', label: '미확인' },
          { key: 'true', label: '지원' },
          { key: 'false', label: '미지원' },
        ]}
      />
    )
  }

  if (field.type === 'category-select') {
    return (
      <SortSelect
        id={field.key}
        label={field.label}
        fullWidth
        disabled={common.disabled}
        value={form[field.key]}
        onChange={setFieldValue(field.key)}
        options={[
          { key: '', label: '기타' },
          ...categories.map((category) => ({ key: String(category.id), label: category.name })),
        ]}
      />
    )
  }

  if (field.type === 'textarea') return <textarea {...common} />

  return <input {...common} />
}
