import { useMemo, useState } from 'react'
import { Plus, Pencil, Trash2, Trophy } from 'lucide-react'
import pointsTableService from '../../services/pointsTableService'
import useFetch from '../../hooks/useFetch'
import useDebounce from '../../hooks/useDebounce'
import Table from '../../components/Table'
import SearchBox from '../../components/SearchBox'
import Button from '../../components/Button'
import Modal from '../../components/Modal'
import Input from '../../components/Input'
import Loader from '../../components/Loader'
import EmptyState from '../../components/EmptyState'
import { useToast } from '../../context/ToastContext'
import { usePreferences } from '../../context/PreferencesContext'
import { isNotEmpty } from '../../utils/validators'

const EMPTY_FORM = {
  season: '',
  tableType: 'OVERALL',
  groupName: '',
  position: '',
  teamName: '',
  matchesPlayed: '',
  won: '',
  lost: '',
  tie: '',
  noResult: '',
  netRunRate: '',
  points: '',
}

const NUMERIC_FIELDS = [
  'position',
  'matchesPlayed',
  'won',
  'lost',
  'tie',
  'noResult',
  'points',
]

export default function ManagePointsTable() {
  const { t } = usePreferences()
  const { data, loading, error, refetch } = useFetch(
    () => pointsTableService.getAll(),
    [],
  )
  const { showToast } = useToast()

  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search)
  const [selectedTableType, setSelectedTableType] = useState('OVERALL')
  const [selectedGroupName, setSelectedGroupName] = useState('')
  const groupNames = useMemo(
    () => [...new Set((data || []).filter((row) => row.tableType === 'GROUP' && row.groupName).map((row) => row.groupName))].sort(),
    [data],
  )
  const activeGroupName = groupNames.includes(selectedGroupName) ? selectedGroupName : (groupNames[0] || '')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const tableSections = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase()
    const matchesSearch = (row) => !query ||
      row.teamName?.toLowerCase().includes(query) ||
      row.groupName?.toLowerCase().includes(query)
    const sortRows = (rows) => rows
      .filter(matchesSearch)
      .sort((left, right) => Number(left.position || 0) - Number(right.position || 0))
    const rows = data || []

    if (selectedTableType === 'GROUP') {
      return [{
        key: 'group-selected',
        title: `${activeGroupName || 'Group'} · Group Stage`,
        description: 'Group stage standings',
        data: sortRows(rows.filter((row) => row.tableType === 'GROUP' && row.groupName === activeGroupName)),
      }]
    }

    if (selectedTableType === 'KNOCKOUT') {
      return [{
        key: 'knockout',
        title: 'Knockout Stage',
        description: 'Knockout standings',
        data: sortRows(rows.filter((row) => row.tableType === 'KNOCKOUT')),
      }]
    }

    const sections = []
    const groupRows = rows.filter((row) => row.tableType === 'GROUP')
    const availableGroups = [...new Set(groupRows.map((row) => row.groupName).filter(Boolean))].sort()
    availableGroups.forEach((groupName) => {
      sections.push({
        key: `group-${groupName}`,
        title: groupName,
        description: 'Group stage standings',
        data: sortRows(groupRows.filter((row) => row.groupName === groupName)),
      })
    })

    const knockoutRows = sortRows(rows.filter((row) => row.tableType === 'KNOCKOUT'))
    if (knockoutRows.length) {
      sections.push({
        key: 'knockout',
        title: 'Knockout Stage',
        description: 'Knockout standings',
        data: knockoutRows,
      })
    }

    const legacyRows = sortRows(rows.filter((row) => !row.tableType || row.tableType === 'OVERALL'))
    if (legacyRows.length) {
      sections.push({
        key: 'legacy-overall',
        title: 'Legacy Overall Records',
        description: 'Existing overall records retained separately for reference',
        data: legacyRows,
      })
    }

    return sections
  }, [data, debouncedSearch, selectedTableType, activeGroupName])

  const totalVisibleTeams = tableSections.reduce((total, section) => total + section.data.length, 0)

  function openCreate() {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setErrors({})
    setModalOpen(true)
  }

  function openEdit(row) {
    setEditingId(row.id)
    setForm({ ...EMPTY_FORM, ...row, tableType: row.tableType || 'OVERALL' })
    setErrors({})
    setModalOpen(true)
  }

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function validate() {
    const next = {}

    if (!isNotEmpty(form.season)) next.season = 'Required'
    if (!isNotEmpty(form.teamName)) next.teamName = 'Required'
    if (form.tableType === 'GROUP' && !isNotEmpty(form.groupName)) next.groupName = 'Required'

      ;['position', 'matchesPlayed', 'won', 'lost', 'points'].forEach((field) => {
        if (!isNotEmpty(String(form[field]))) next[field] = 'Required'
      })

    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function handleSave() {
    if (!validate()) return

    setSaving(true)

    try {
      const payload = { ...form, groupName: form.tableType === 'GROUP' ? form.groupName.trim() : null }

      NUMERIC_FIELDS.forEach((field) => {
        payload[field] =
          payload[field] === '' ? 0 : Number(payload[field])
      })

      payload.netRunRate =
        payload.netRunRate === '' ? 0 : Number(payload.netRunRate)

      if (editingId) {
        await pointsTableService.update(editingId, payload)
        showToast('Standing updated', 'success')
      } else {
        await pointsTableService.create(payload)
        showToast('Standing created', 'success')
      }

      setModalOpen(false)
      refetch()
    } catch (err) {
      showToast(err.message || 'Save failed', 'error')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return

    setDeleting(true)

    try {
      await pointsTableService.remove(deleteTarget.id)
      showToast('Standing deleted', 'success')
      setDeleteTarget(null)
      refetch()
    } catch (err) {
      showToast(err.message || 'Delete failed', 'error')
    } finally {
      setDeleting(false)
    }
  }

  const columns = [
    { key: 'season', label: 'Season' },
    { key: 'tableType', label: 'Create For', render: (row) => row.tableType === 'GROUP' ? `Group - ${row.groupName || ''}` : row.tableType === 'KNOCKOUT' ? 'Knockout' : 'Overall' },
    { key: 'position', label: 'Pos' },
    { key: 'teamName', label: 'Team' },
    { key: 'matchesPlayed', label: 'P' },
    { key: 'won', label: 'W' },
    { key: 'lost', label: 'L' },
    { key: 'tie', label: 'T' },
    { key: 'noResult', label: 'NR' },
    { key: 'netRunRate', label: 'NRR' },
    { key: 'points', label: 'Pts' },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openEdit(row)}
            className="focus-ring rounded-lg border border-[#30445C] bg-[#10243B] p-2 text-orange-400 transition hover:border-orange-500/50 hover:bg-orange-500/10 hover:text-orange-300"
            aria-label={t("Edit standing")}
          >
            <Pencil size={16} />
          </button>

          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            className="focus-ring rounded-lg border border-red-500/20 bg-red-500/10 p-2 text-red-400 transition hover:bg-red-500/20 hover:text-red-300"
            aria-label={t("Delete standing")}
          >
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ]

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#061326] p-4 text-white sm:p-6 lg:p-8">
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-orange-500/5 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-blue-500/5 blur-3xl" />

      <div className="relative z-10">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-orange-400">
              <Trophy size={15} />
              {t('Tournament Control')}
            </div>

            <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
              {t('Manage Points Table')}
            </h1>

            <p className="mt-2 text-sm text-slate-400">
              {t('Create, edit and manage tournament team standings.')}
            </p>
          </div>

          <Button variant="primary" onClick={openCreate}>
            <Plus size={16} />
            {t('Add Standing')}
          </Button>
        </div>

        <div className="mb-5 rounded-2xl border border-[#243B53] bg-[#0B1B30] p-4 sm:p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-white">{t('Points Table View')}</h2>
            <p className="mt-1 text-xs text-slate-400">{t('View Group Stage and Knockout standings in separate sections, or filter one category.')}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
              {t('Table Category')}
              <select
                value={selectedTableType}
                onChange={(event) => setSelectedTableType(event.target.value)}
                className="w-full rounded-xl border border-[#30445C] bg-[#08182b] px-4 py-3 text-sm font-semibold normal-case tracking-normal text-white outline-none transition focus:border-orange-500"
              >
                <option value="OVERALL">{t("All Tables")}</option>
                <option value="GROUP">{t("Group Stage")}</option>
                <option value="KNOCKOUT">{t("Knockout")}</option>
              </select>
            </label>
            {selectedTableType === 'GROUP' && (
              <label className="flex flex-col gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                {t('Select Group')}
                <select
                  value={activeGroupName}
                  onChange={(event) => setSelectedGroupName(event.target.value)}
                  disabled={groupNames.length === 0}
                  className="w-full rounded-xl border border-[#30445C] bg-[#08182b] px-4 py-3 text-sm font-semibold normal-case tracking-normal text-white outline-none transition focus:border-orange-500 disabled:opacity-50"
                >
                  {groupNames.length > 0
                    ? groupNames.map((name) => <option key={name} value={name}>{name}</option>)
                    : <option value="">{t("No groups available")}</option>}
                </select>
              </label>
            )}
          </div>
          <div className="mt-4 border-t border-[#243B53] pt-4">
            <div className="mb-2 text-xs font-semibold text-slate-400">{t('Search within selected table')}</div>
            <SearchBox value={search} onChange={setSearch} placeholder="Search by team name..." />
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#243B53] bg-[#0B1B30] shadow-lg shadow-black/10">
          <div className="flex items-center justify-between gap-3 border-b border-[#243B53] bg-[#10243B] px-4 py-4 sm:px-5">
            <div>
              <h2 className="font-semibold text-white">
                {t(selectedTableType === 'GROUP' ? `${activeGroupName || 'Group'} Standings` : selectedTableType === 'KNOCKOUT' ? 'Knockout Standings' : 'Tournament Standings')}
              </h2>
              <p className="mt-1 text-xs text-slate-400">{t(selectedTableType === 'OVERALL' ? 'Each group and the knockout stage has its own clearly separated table.' : 'Showing only the selected points table category.')}</p>
            </div>

            {!loading && !error && (
              <span className="rounded-full border border-orange-500/20 bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-300">
                {totalVisibleTeams} {t(totalVisibleTeams === 1 ? 'Team' : 'Teams')}
              </span>
            )}
          </div>

          <div className="p-3 sm:p-4">
            {loading && <Loader label="Loading points table..." />}

            {!loading && error && (
              <EmptyState
                title="Couldn't load points table"
                description={error}
              />
            )}

            {!loading && !error && tableSections.length > 0 && (
              <div className="space-y-6">
                {tableSections.map((section, index) => (
                  <section key={section.key} className="overflow-hidden rounded-xl border border-[#30445C] bg-[#08182b]/70">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#30445C] bg-[#10243B] px-4 py-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold text-white">{t(section.title)}</h3>
                          {section.key.startsWith('group-') && <span className="rounded-full border border-sky-400/20 bg-sky-400/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-sky-300">{t('Group Stage')}</span>}
                          {section.key === 'knockout' && <span className="rounded-full border border-orange-400/20 bg-orange-400/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-orange-300">{t('Knockout')}</span>}
                          {section.key === 'legacy-overall' && <span className="rounded-full border border-slate-400/20 bg-slate-400/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-300">{t('Legacy')}</span>}
                        </div>
                        <p className="mt-1 text-xs text-slate-400">{t(section.description)}</p>
                      </div>
                      <span className="rounded-full border border-[#30445C] bg-[#0B1B30] px-3 py-1 text-xs font-semibold text-slate-300">
                        {section.data.length} {t(section.data.length === 1 ? 'Team' : 'Teams')}
                      </span>
                    </div>
                    <div className="p-2 sm:p-3">
                      <Table columns={columns} data={section.data} emptyMessage="No standings found." />
                    </div>
                  </section>
                ))}
              </div>
            )}

            {!loading && !error && tableSections.length === 0 && (
              <EmptyState
                icon={Trophy}
                title="No standings in this view"
                description={debouncedSearch ? 'Try a different team or group name.' : 'Add standings to display them here.'}
              />
            )}
          </div>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Standing' : 'Add Standing'}
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              {t('Cancel')}
            </Button>

            <Button
              variant="primary"
              loading={saving}
              onClick={handleSave}
            >
              {editingId ? t('Save Changes') : t('Create Standing')}
            </Button>
          </>
        }
      >
        <div className="grid max-h-[60vh] grid-cols-1 gap-4 overflow-y-auto pr-1 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="pt-table-type" className="mb-1.5 block text-sm font-medium text-slate-300">{t("Create For")}</label>
            <select
              id="pt-table-type"
              value={form.tableType}
              onChange={(e) => update('tableType', e.target.value)}
              className="w-full rounded-lg border border-[#30445C] bg-[#08182b] px-3 py-2.5 text-sm text-white outline-none focus:border-orange-500"
            >
              <option value="OVERALL">{t('Overall')}</option>
              <option value="GROUP">{t('Group')}</option>
              <option value="KNOCKOUT">{t("Knockout")}</option>
            </select>
          </div>

          {form.tableType === 'GROUP' && (
            <Input
              id="pt-group-name"
              label="Group Name"
              value={form.groupName}
              error={errors.groupName}
              onChange={(e) => update('groupName', e.target.value)}
            />
          )}

          <Input
            id="pt-season"
            label="Season"
            value={form.season}
            error={errors.season}
            onChange={(e) => update('season', e.target.value)}
          />

          <Input
            id="pt-position"
            label="Position"
            type="number"
            value={form.position}
            error={errors.position}
            onChange={(e) => update('position', e.target.value)}
          />

          <Input
            id="pt-team"
            label="Team Name"
            className="sm:col-span-2"
            value={form.teamName}
            error={errors.teamName}
            onChange={(e) => update('teamName', e.target.value)}
          />

          <Input
            id="pt-mp"
            label="Matches Played"
            type="number"
            value={form.matchesPlayed}
            error={errors.matchesPlayed}
            onChange={(e) => update('matchesPlayed', e.target.value)}
          />

          <Input
            id="pt-won"
            label="Won"
            type="number"
            value={form.won}
            error={errors.won}
            onChange={(e) => update('won', e.target.value)}
          />

          <Input
            id="pt-lost"
            label="Lost"
            type="number"
            value={form.lost}
            error={errors.lost}
            onChange={(e) => update('lost', e.target.value)}
          />

          <Input
            id="pt-tie"
            label="Tie"
            type="number"
            value={form.tie}
            onChange={(e) => update('tie', e.target.value)}
          />

          <Input
            id="pt-nr"
            label="No Result"
            type="number"
            value={form.noResult}
            onChange={(e) => update('noResult', e.target.value)}
          />

          <Input
            id="pt-nrr"
            label="Net Run Rate"
            type="text"
            value={form.netRunRate}
            onChange={(e) => update('netRunRate', e.target.value)}
          />

          <Input
            id="pt-points"
            label="Points"
            type="number"
            value={form.points}
            error={errors.points}
            onChange={(e) => update('points', e.target.value)}
          />
        </div>
      </Modal>

      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete Standing"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>

            <Button
              variant="danger"
              loading={deleting}
              onClick={handleDelete}
            >
              {t('Delete')}
            </Button>
          </>
        }
      >
        <p className="text-sm leading-6 text-slate-300">
          {t('Are you sure you want to delete the standing for')}{' '}
          <strong className="text-white">{deleteTarget?.teamName}</strong>?
          {t('This action cannot be undone.')}
        </p>
      </Modal>
    </div>
  )
}