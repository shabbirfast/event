import { useMemo, useState } from 'react'

export const MEETING_PARTICIPANT_NAMES = [
  'SSP East',
  'SSP Central',
  'SSP West',
  'SSP South',
  'SSP Malir',
  'SSP Korangi',
]

export const MEETING_PARTICIPANT_GROUPS = [
  {
    id: 'all-dig',
    label: 'All DIG',
    members: ['DIG East', 'DIG West', 'DIG South', 'DIG Central', 'DIG Malir', 'DIG Korangi'],
  },
  {
    id: 'all-ssp',
    label: 'All SSP',
    members: ['SSP East', 'SSP Central', 'SSP West', 'SSP South', 'SSP Malir', 'SSP Korangi'],
  },
]

export const CHIEF_GUEST_PARTICIPANT_NAMES = [
  'President',
  'Field Marshal',
  'CM',
  'Home Minister',
  'MPA',
  ...MEETING_PARTICIPANT_NAMES,
]

const participantSelectionKey = (item) =>
  item.type === 'name' ? `name:${item.value}` : `group:${item.groupId}`

export const resolveParticipantSelections = (selections, groups = MEETING_PARTICIPANT_GROUPS) => {
  const set = new Set()
  for (const item of selections) {
    if (item.type === 'name') {
      set.add(item.value)
    } else {
      const group = groups.find((g) => g.id === item.groupId)
      group?.members.forEach((m) => set.add(m))
    }
  }
  return [...set].sort((a, b) => a.localeCompare(b))
}

export default function MeetingParticipantField({
  label,
  hint,
  value,
  onChange,
  nameOptions,
  groupOptions,
  required: requireSelection,
  countSingular,
  countPlural,
  singleSelection,
  namesOnly,
  allowCustomName,
  hideResolvedCount,
}) {
  const names = nameOptions ?? MEETING_PARTICIPANT_NAMES
  const groups = groupOptions ?? MEETING_PARTICIPANT_GROUPS
  const resolved = useMemo(() => resolveParticipantSelections(value, groups), [value, groups])
  const countSing = countSingular ?? 'officer'
  const countPl = countPlural ?? 'officers'
  const [customName, setCustomName] = useState('')

  const handleAdd = (event) => {
    const raw = event.target.value
    event.target.value = ''
    if (!raw) return
    const pipe = raw.indexOf('|')
    const kind = raw.slice(0, pipe)
    const id = raw.slice(pipe + 1)
    if (namesOnly && kind !== 'name') {
      return
    }
    const next =
      kind === 'name' ? { type: 'name', value: id } : { type: 'group', groupId: id }
    const key = participantSelectionKey(next)
    if (value.some((x) => participantSelectionKey(x) === key)) {
      return
    }
    if (singleSelection) {
      onChange([next])
      return
    }
    onChange([...value, next])
  }

  const removeAt = (index) => {
    onChange(value.filter((_, i) => i !== index))
  }

  const addCustomName = () => {
    const trimmed = customName.trim()
    if (!trimmed) return
    const next = { type: 'name', value: trimmed }
    const key = participantSelectionKey(next)
    if (value.some((x) => participantSelectionKey(x) === key)) {
      return
    }
    if (singleSelection) {
      onChange([next])
    } else {
      onChange([...value, next])
    }
    setCustomName('')
  }

  return (
    <div className="field full-width participant-field">
      {requireSelection ? (
        <input
          className="participant-required-proxy"
          tabIndex={-1}
          autoComplete="off"
          value={value.length ? 'ok' : ''}
          readOnly
          required
          aria-hidden="true"
        />
      ) : null}
      <span>{label}</span>
      {hint ? <p className="participant-hint muted">{hint}</p> : null}
      <select className="participant-add-select" defaultValue="" onChange={handleAdd}>
        <option value="">
          {namesOnly
            ? singleSelection
              ? 'Select one officer…'
              : 'Add officer…'
            : singleSelection
              ? 'Select one name or group…'
              : 'Add name or group…'}
        </option>
        <optgroup label="Names">
          {names.map((n) => (
            <option key={n} value={`name|${n}`}>
              {n}
            </option>
          ))}
        </optgroup>
        {namesOnly ? null : (
          <optgroup label="Groups">
            {groups.map((g) => (
              <option key={g.id} value={`group|${g.id}`}>
                {g.label}
              </option>
            ))}
          </optgroup>
        )}
      </select>
      {allowCustomName ? (
        <div className="previous-id-lookup-row">
          <input
            type="text"
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            placeholder="Name not found? Type officer name"
            className="previous-id-input"
          />
          <button className="btn btn-secondary" type="button" onClick={addCustomName}>
            Add name
          </button>
        </div>
      ) : null}
      {value.length > 0 ? (
        <div className="participant-chips">
          {value.map((item, index) => (
            <span key={`${participantSelectionKey(item)}-${index}`} className="participant-chip">
              {item.type === 'name'
                ? item.value
                : groups.find((x) => x.id === item.groupId)?.label ?? item.groupId}
              <button
                type="button"
                className="chip-remove"
                onClick={() => removeAt(index)}
                aria-label="Remove"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      ) : null}
      <div className="participant-resolved">
        <div className="participant-resolved-head">
          {hideResolvedCount ? null : (
            <span className="participant-count">
              {resolved.length} {resolved.length === 1 ? countSing : countPl}
            </span>
          )}
        </div>
        {resolved.length > 0 ? (
          <ul className="participant-resolved-list">
            {resolved.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        ) : (
          <p className="participant-resolved-empty muted">
            {namesOnly
              ? singleSelection
                ? 'Select one officer.'
                : 'Select officers to see them listed.'
              : 'Select names or a group to see everyone included.'}
          </p>
        )}
      </div>
    </div>
  )
}
