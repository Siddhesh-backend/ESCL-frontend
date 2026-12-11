import { useEffect, useState } from 'react'
import { Plus, Trash2, Trophy, RefreshCw, Save } from 'lucide-react'
import tournamentStageService from '../../services/tournamentStageService'
import api from '../../services/api'
import { useToast } from '../../context/ToastContext'

const inputClass = 'w-full rounded-lg border border-[#30445C] bg-[#08182b] px-3 py-2.5 text-sm text-white outline-none focus:border-orange-500'
const buttonClass = 'inline-flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-orange-600 disabled:opacity-50'
const initialSettings = { winPoints: 2, tiePoints: 1, noResultPoints: 1, lossPoints: 0 }

export default function ManageTournamentStages() {
  const { showToast } = useToast()
  const [season, setSeason] = useState('')
  const [stage, setStage] = useState('groups')
  const [settings, setSettings] = useState(initialSettings)
  const [groups, setGroups] = useState([])
  const [groupId, setGroupId] = useState('')
  const [teams, setTeams] = useState([])
  const [groupMatches, setGroupMatches] = useState([])
  const [scheduleOptions, setScheduleOptions] = useState([])
  const [groupMatch, setGroupMatch] = useState({ scheduleId: '', matchTitle: '', team1Name: '', team2Name: '', team1Runs: '', team2Runs: '', team1Balls: '', team2Balls: '', noResult: false })
  const [matches, setMatches] = useState([])
  const [groupName, setGroupName] = useState('')
  const [teamName, setTeamName] = useState('')
  const [match, setMatch] = useState({ roundName: 'Quarter Final', matchNumber: 1, team1Name: '', team2Name: '', team1Score: '', team2Score: '', winner: '', venue: '', nextMatchId: '', nextMatchSlot: 'TEAM1' })
  const [loading, setLoading] = useState(false)

  async function loadBase() {
    setLoading(true)
    try {
      const [s, g, k, scheduleRows] = await Promise.all([
        tournamentStageService.getSettings(season),
        tournamentStageService.getGroups(season),
        tournamentStageService.getKnockoutMatches(season),
        api.get('/schedules').then(r => r.data),
      ])
      setSettings({ winPoints: s.winPoints ?? 2, tiePoints: s.tiePoints ?? 1, noResultPoints: s.noResultPoints ?? 1, lossPoints: s.lossPoints ?? 0 })
      setGroups(g); setMatches(k); setScheduleOptions(Array.isArray(scheduleRows) ? scheduleRows : [])
      const nextId = groupId && g.some(x => String(x.id) === String(groupId)) ? groupId : String(g[0]?.id || '')
      setGroupId(nextId)
      if (nextId) { const [t, m] = await Promise.all([tournamentStageService.getTeams(nextId), tournamentStageService.getGroupMatches(nextId)]); setTeams(t); setGroupMatches(m) } else { setTeams([]); setGroupMatches([]) }
    } catch (e) { showToast(e.message || 'Unable to load tournament stages', 'error') }
    finally { setLoading(false) }
  }
  useEffect(() => {
    if (!season) {
      Promise.allSettled([api.get('/points-table'), api.get('/tournament-details')]).then(([points, details]) => {
        const rows = points.status === 'fulfilled' && Array.isArray(points.value.data) ? points.value.data : []
        const tournament = details.status === 'fulfilled' ? (Array.isArray(details.value.data) ? details.value.data[0] : details.value.data?.data || details.value.data) : null
        setSeason(rows[0]?.season || tournament?.tournamentName || 'ESCL 2026')
      })
      return
    }
    loadBase()
  }, [season])
  useEffect(() => {
    if (!groupId) { setTeams([]); setGroupMatches([]); return }
    Promise.all([tournamentStageService.getTeams(groupId), tournamentStageService.getGroupMatches(groupId)]).then(([t, m]) => { setTeams(t); setGroupMatches(m) }).catch(e => showToast(e.message || 'Unable to load group data', 'error'))
  }, [groupId])

  async function saveSettings() {
    try { await tournamentStageService.saveSettings({ season, ...Object.fromEntries(Object.entries(settings).map(([k,v]) => [k, Number(v)])) }); if (groupId) setTeams(await tournamentStageService.getTeams(groupId)); showToast('Points rules saved and standings recalculated', 'success') }
    catch (e) { showToast(e.message || 'Could not save points rules', 'error') }
  }
  async function addGroup(e) {
    e.preventDefault()
    if (!groupName.trim()) return
    try { const created = await tournamentStageService.createGroup({ season, groupName: groupName.trim() }); setGroupName(''); await loadBase(); setGroupId(String(created.id)); showToast('Group created', 'success') }
    catch (e) { showToast(e.message || 'Could not create group', 'error') }
  }
  async function removeGroup(id) {
    if (!window.confirm('Delete this group and its team standings?')) return
    try { await tournamentStageService.deleteGroup(id); await loadBase(); showToast('Group deleted', 'success') }
    catch (e) { showToast(e.message || 'Could not delete group', 'error') }
  }
  async function addTeam(e) {
    e.preventDefault()
    if (!teamName.trim() || !groupId) return
    try { await tournamentStageService.addTeam(groupId, { teamName: teamName.trim() }); setTeamName(''); setTeams(await tournamentStageService.getTeams(groupId)); showToast('Team added', 'success') }
    catch (e) { showToast(e.message || 'Could not add team', 'error') }
  }
  async function addGroupMatch(e) {
    e.preventDefault()
    if (!groupId) return
    try {
      await tournamentStageService.createGroupMatch(groupId, {
        ...groupMatch,
        scheduleId: groupMatch.scheduleId ? Number(groupMatch.scheduleId) : null,
        team1Runs: Number(groupMatch.team1Runs || 0),
        team2Runs: Number(groupMatch.team2Runs || 0),
        team1Balls: Number(groupMatch.team1Balls || 0),
        team2Balls: Number(groupMatch.team2Balls || 0),
      })
      const [nextTeams, nextMatches] = await Promise.all([tournamentStageService.getTeams(groupId), tournamentStageService.getGroupMatches(groupId)])
      setTeams(nextTeams); setGroupMatches(nextMatches)
      setGroupMatch({ scheduleId: '', matchTitle: '', team1Name: '', team2Name: '', team1Runs: '', team2Runs: '', team1Balls: '', team2Balls: '', noResult: false })
      showToast('Match saved and group standings recalculated', 'success')
    } catch (e) { showToast(e.message || 'Could not save group match', 'error') }
  }
  async function removeGroupMatch(id) {
    if (!window.confirm('Delete this group match and recalculate standings?')) return
    try {
      await tournamentStageService.deleteGroupMatch(id)
      const [nextTeams, nextMatches] = await Promise.all([tournamentStageService.getTeams(groupId), tournamentStageService.getGroupMatches(groupId)])
      setTeams(nextTeams); setGroupMatches(nextMatches)
      showToast('Match deleted and standings recalculated', 'success')
    } catch (e) { showToast(e.message || 'Could not delete match', 'error') }
  }

  async function updateStanding(row, field, value) {
    const updated = { ...row, [field]: field === 'teamName' ? value : Number(value), manualOverride: field === 'points' ? true : row.manualOverride }
    setTeams(current => current.map(t => t.id === row.id ? updated : t))
  }
  async function saveStanding(row) {
    try { await tournamentStageService.updateTeam(row.id, row); setTeams(await tournamentStageService.getTeams(groupId)); showToast('Standing updated manually', 'success') }
    catch (e) { showToast(e.message || 'Could not update standing', 'error') }
  }
  async function addKnockout(e) {
    e.preventDefault()
    try {
      await tournamentStageService.createKnockoutMatch({ ...match, season, matchNumber: Number(match.matchNumber), team1Score: match.team1Score === '' ? null : Number(match.team1Score), team2Score: match.team2Score === '' ? null : Number(match.team2Score), nextMatchId: match.nextMatchId === '' ? null : Number(match.nextMatchId) })
      setMatches(await tournamentStageService.getKnockoutMatches(season))
      setMatch({ roundName: 'Quarter Final', matchNumber: matches.length + 2, team1Name: '', team2Name: '', team1Score: '', team2Score: '', winner: '', venue: '', nextMatchId: '', nextMatchSlot: 'TEAM1' })
      showToast('Knockout match added', 'success')
    } catch (e) { showToast(e.message || 'Could not add match', 'error') }
  }
  async function updateMatch(row, changes) {
    try { await tournamentStageService.updateKnockoutMatch(row.id, { ...row, ...changes }); setMatches(await tournamentStageService.getKnockoutMatches(season)); showToast('Match updated', 'success') }
    catch (e) { showToast(e.message || 'Could not update match', 'error') }
  }
  async function deleteMatch(id) {
    if (!window.confirm('Delete this knockout match?')) return
    try { await tournamentStageService.deleteKnockoutMatch(id); setMatches(await tournamentStageService.getKnockoutMatches(season)) }
    catch (e) { showToast(e.message || 'Could not delete match', 'error') }
  }

  return <main className="relative min-h-screen overflow-hidden bg-[#061326] p-4 text-white sm:p-6 lg:p-8">
    <div className="mx-auto max-w-7xl">
      <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div><p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[.2em] text-orange-400"><Trophy size={15}/> Tournament Control</p><h1 className="text-3xl font-black">Group & Knockout Stages</h1><p className="mt-2 text-sm text-slate-400">Manage stage groups, custom points rules and knockout fixtures.</p></div>
        <button className={buttonClass} onClick={loadBase}><RefreshCw size={16}/> Refresh</button>
      </header>
      <section className="mb-5 grid gap-4 rounded-2xl border border-[#243B53] bg-[#0B1B30] p-4 sm:grid-cols-[1fr_auto] sm:items-end">
        <label className="text-sm text-slate-300">Tournament / Season<input className={`${inputClass} mt-2`} value={season} onChange={e=>setSeason(e.target.value)} placeholder="e.g. ESCL 2026"/></label>
        <div className="flex gap-2"><button className={stage==='groups'?buttonClass:'rounded-lg border border-[#30445C] px-4 py-2 text-sm'} onClick={()=>setStage('groups')}>Group Stage</button><button className={stage==='knockout'?buttonClass:'rounded-lg border border-[#30445C] px-4 py-2 text-sm'} onClick={()=>setStage('knockout')}>Knockout Stage</button></div>
      </section>
      {stage==='groups' ? <div className="grid gap-5 lg:grid-cols-[300px_1fr]">
        <aside className="space-y-4 rounded-2xl border border-[#243B53] bg-[#0B1B30] p-4">
          <h2 className="font-bold">Groups</h2>
          <form onSubmit={addGroup} className="flex gap-2"><input className={inputClass} value={groupName} onChange={e=>setGroupName(e.target.value)} placeholder="Group A" /><button className={buttonClass} aria-label="Add group"><Plus size={16}/></button></form>
          <div className="space-y-2">{groups.map(g=><div key={g.id} className={`flex items-center gap-2 rounded-lg border p-2 ${String(g.id)===String(groupId)?'border-orange-500/60 bg-orange-500/10':'border-[#243B53]'}`}><button className="min-w-0 flex-1 text-left text-sm font-semibold" onClick={()=>setGroupId(String(g.id))}>{g.groupName}</button><button onClick={()=>removeGroup(g.id)} className="p-2 text-red-400" aria-label="Delete group"><Trash2 size={15}/></button></div>)}</div>
          <div className="border-t border-[#243B53] pt-4"><h3 className="mb-3 font-bold">Custom points rules</h3>{[['winPoints','Win'],['tiePoints','Tie'],['noResultPoints','No Result'],['lossPoints','Loss']].map(([key,label])=><label key={key} className="mb-3 flex items-center justify-between gap-3 text-sm text-slate-300">{label}<input type="number" min="0" className="w-20 rounded-lg border border-[#30445C] bg-[#08182b] px-2 py-1.5 text-right text-white" value={settings[key]} onChange={e=>setSettings(s=>({...s,[key]:e.target.value}))}/></label>)}<button className={buttonClass} onClick={saveSettings}><Save size={15}/> Save rules</button></div>
        </aside>
        <section className="rounded-2xl border border-[#243B53] bg-[#0B1B30] p-4">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold">{groups.find(g=>String(g.id)===String(groupId))?.groupName || 'Select a group'}</h2><p className="text-xs text-slate-400">Standings recalculate from saved match results. Edit Points to apply an Admin override.</p></div></div>
          {groupId && <form onSubmit={addTeam} className="mb-4 flex gap-2"><input className={inputClass} value={teamName} onChange={e=>setTeamName(e.target.value)} placeholder="Team name"/><button className={buttonClass}><Plus size={16}/> Add team</button></form>}
          {groupId && <div className="mb-5 rounded-xl border border-[#30445C] bg-[#08182b] p-4">
            <h3 className="mb-3 font-bold">Record group match result</h3>
            <form onSubmit={addGroupMatch} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <select className={inputClass} value={groupMatch.scheduleId} onChange={e=>{const selected=scheduleOptions.find(s=>String(s.id)===e.target.value);setGroupMatch(m=>({...m,scheduleId:e.target.value,matchTitle:selected?.matchName || m.matchTitle}))}}><option value="">Link existing schedule (optional)</option>{scheduleOptions.map(s=><option key={s.id} value={s.id}>{s.seriesName} · {s.matchName} · {s.matchDate}</option>)}</select>
              <input className={inputClass} value={groupMatch.matchTitle} onChange={e=>setGroupMatch(m=>({...m,matchTitle:e.target.value}))} placeholder="Match title (e.g. Match 1)" required/>
              <select className={inputClass} value={groupMatch.team1Name} onChange={e=>setGroupMatch(m=>({...m,team1Name:e.target.value}))} required><option value="">Select Team 1</option>{teams.map(t=><option key={t.id} value={t.teamName}>{t.teamName}</option>)}</select>
              <select className={inputClass} value={groupMatch.team2Name} onChange={e=>setGroupMatch(m=>({...m,team2Name:e.target.value}))} required><option value="">Select Team 2</option>{teams.map(t=><option key={t.id} value={t.teamName}>{t.teamName}</option>)}</select>
              <input className={inputClass} type="number" min="0" value={groupMatch.team1Runs} onChange={e=>setGroupMatch(m=>({...m,team1Runs:e.target.value}))} placeholder="Team 1 runs"/>
              <input className={inputClass} type="number" min="0" value={groupMatch.team2Runs} onChange={e=>setGroupMatch(m=>({...m,team2Runs:e.target.value}))} placeholder="Team 2 runs"/>
              <input className={inputClass} type="number" min="0" value={groupMatch.team1Balls} onChange={e=>setGroupMatch(m=>({...m,team1Balls:e.target.value}))} placeholder="Team 1 balls faced"/>
              <input className={inputClass} type="number" min="0" value={groupMatch.team2Balls} onChange={e=>setGroupMatch(m=>({...m,team2Balls:e.target.value}))} placeholder="Team 2 balls faced"/>
              <label className="flex items-center gap-2 text-sm text-slate-300"><input type="checkbox" checked={groupMatch.noResult} onChange={e=>setGroupMatch(m=>({...m,noResult:e.target.checked}))}/> No Result</label>
              <p className="text-xs text-slate-500 sm:col-span-2 lg:col-span-3">Enter legal balls faced (e.g. 10 overs = 60 balls; use full quota if a team is all out). NRR uses cumulative runs and balls from completed results.</p>
              <button className={buttonClass} disabled={teams.length<2}><Plus size={16}/> Save result & recalculate</button>
            </form>
            <div className="mt-4 space-y-2">{groupMatches.map(m=><div key={m.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#30445C] p-3 text-sm"><span>{m.matchTitle}{m.scheduleId ? ' · Schedule #'+m.scheduleId : ''}: <b>{m.team1Name} {m.noResult?'NR':m.team1Runs+'-'+m.team2Runs} {m.team2Name}</b></span><button className="text-red-400" onClick={()=>removeGroupMatch(m.id)}><Trash2 size={15}/></button></div>)}</div>
          </div>}
          <div className="overflow-x-auto"><table className="w-full min-w-[850px] text-left text-sm"><thead className="text-xs uppercase text-slate-400"><tr>{['Team','P','W','L','T','NR','NRR','Pts',''].map(x=><th className="p-2" key={x}>{x}</th>)}</tr></thead><tbody>{teams.map(row=><tr key={row.id} className="border-t border-[#243B53]"><td className="p-2"><input className={inputClass} value={row.teamName} onChange={e=>updateStanding(row,'teamName',e.target.value)}/></td>{[['matchesPlayed','P'],['won','W'],['lost','L'],['tie','T'],['noResult','NR'],['netRunRate','NRR'],['points','Pts']].map(([key])=><td className="p-2" key={key}>{key==='points' ? <input className="w-20 rounded-md border border-[#30445C] bg-[#08182b] px-2 py-2 text-white" type="number" value={row[key] ?? 0} onChange={e=>updateStanding(row,key,e.target.value)}/> : <span className="px-2 text-slate-300">{key==='netRunRate' ? Number(row[key] || 0).toFixed(3) : row[key] ?? 0}</span>}</td>)}<td className="p-2"><div className="flex items-center gap-2"><label className="flex items-center gap-1 text-[10px] text-slate-400" title="Keep Admin points instead of recalculating them"><input type="checkbox" checked={!!row.manualOverride} onChange={e=>setTeams(current=>current.map(t=>t.id===row.id?{...t,manualOverride:e.target.checked}:t))}/>Manual Pts</label><button className="text-orange-300" onClick={()=>saveStanding(row)} title="Save standing"><Save size={16}/></button><button className="text-red-400" onClick={async()=>{await tournamentStageService.deleteTeam(row.id);const [t,m]=await Promise.all([tournamentStageService.getTeams(groupId),tournamentStageService.getGroupMatches(groupId)]);setTeams(t);setGroupMatches(m)}} title="Remove team"><Trash2 size={16}/></button></div></td></tr>)}</tbody></table></div>
          {!teams.length && <p className="py-10 text-center text-sm text-slate-500">{loading?'Loading...':'No teams in this group yet.'}</p>}
        </section>
      </div> : <section className="space-y-5 rounded-2xl border border-[#243B53] bg-[#0B1B30] p-4">
        <div><h2 className="text-xl font-bold">Knockout fixtures</h2><p className="text-xs text-slate-400">Each saved match is the single source for the match table and bracket view. Create the next-round match first, then set its ID and winner slot on the earlier match.</p></div>
        <form onSubmit={addKnockout} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <select className={inputClass} value={match.roundName} onChange={e=>setMatch(m=>({...m,roundName:e.target.value}))}>{['Quarter Final','Semi Final','Final'].map(x=><option key={x}>{x}</option>)}</select>
          <input className={inputClass} type="number" min="1" value={match.matchNumber} onChange={e=>setMatch(m=>({...m,matchNumber:e.target.value}))} placeholder="Match #"/>
          <input className={inputClass} value={match.team1Name} onChange={e=>setMatch(m=>({...m,team1Name:e.target.value}))} placeholder="Team 1"/>
          <input className={inputClass} value={match.team2Name} onChange={e=>setMatch(m=>({...m,team2Name:e.target.value}))} placeholder="Team 2"/>
          <input className={inputClass} type="number" min="0" value={match.team1Score} onChange={e=>setMatch(m=>({...m,team1Score:e.target.value}))} placeholder="Team 1 score"/>
          <input className={inputClass} type="number" min="0" value={match.team2Score} onChange={e=>setMatch(m=>({...m,team2Score:e.target.value}))} placeholder="Team 2 score"/>
          <input className={inputClass} value={match.winner} onChange={e=>setMatch(m=>({...m,winner:e.target.value}))} placeholder="Winner (optional)"/>
          <input className={inputClass} value={match.venue} onChange={e=>setMatch(m=>({...m,venue:e.target.value}))} placeholder="Venue"/>
          <input className={inputClass} type="number" min="1" value={match.nextMatchId} onChange={e=>setMatch(m=>({...m,nextMatchId:e.target.value}))} placeholder="Next match ID (optional)"/>
          <select className={inputClass} value={match.nextMatchSlot} onChange={e=>setMatch(m=>({...m,nextMatchSlot:e.target.value}))}><option value="TEAM1">Winner advances to Team 1</option><option value="TEAM2">Winner advances to Team 2</option></select>
          <button className={buttonClass}><Plus size={16}/> Add knockout match</button>
        </form>
        <div className="grid gap-4 md:grid-cols-2">{matches.map(m=><article key={m.id} className="rounded-xl border border-[#30445C] bg-[#08182b] p-4"><div className="mb-3 flex justify-between text-xs font-bold uppercase text-orange-300"><span>{m.roundName} · Match {m.matchNumber || '-'}</span><button className="text-red-400" onClick={()=>deleteMatch(m.id)}><Trash2 size={15}/></button></div><div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-center"><span className="font-semibold">{m.team1Name || 'TBD'}</span><span className="font-black text-orange-300">{m.team1Score ?? '-'} : {m.team2Score ?? '-'}</span><span className="font-semibold">{m.team2Name || 'TBD'}</span></div><p className="mt-3 text-center text-xs text-slate-400">Winner: {m.winner || 'Pending'} {m.venue ? '· '+m.venue : ''}</p><div className="mt-3 flex gap-2"><input className={inputClass} value={m.winner || ''} placeholder="Set winner" onChange={e=>setMatches(curr=>curr.map(x=>x.id===m.id?{...x,winner:e.target.value}:x))}/><button className={buttonClass} onClick={()=>updateMatch(m,{winner:m.winner})}>Save</button></div></article>)}</div>
        {matches.length===0 && <p className="py-10 text-center text-sm text-slate-500">No knockout matches added.</p>}
      </section>}
    </div>
  </main>
}
