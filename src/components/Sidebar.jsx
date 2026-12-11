
import { NavLink } from 'react-router-dom'
import { usePreferences } from '../context/PreferencesContext'
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  ListTree,
  Trophy,
  Mail,
  Home,
  Medal,
  ClipboardList,
} from 'lucide-react'

const LINKS = [
  {
    to: '/admin/dashboard',
    label: 'Dashboard',
    shortLabel: 'Dashboard',
    icon: LayoutDashboard,
  },
  {
    to: '/admin/players',
    label: 'Manage Players',
    shortLabel: 'Players',
    icon: Users,
  },
  {
    to: '/admin/team-registrations',
    label: 'Team Registrations',
    shortLabel: 'Teams',
    icon: ClipboardList,
  },
  {
    to: '/admin/schedule',
    label: 'Manage Schedule',
    shortLabel: 'Schedule',
    icon: CalendarDays,
  },
  {
    to: '/admin/upcoming-series',
    label: 'Manage Series',
    shortLabel: 'Series',
    icon: ListTree,
  },
  {
    to: '/admin/tournament-management',
    label: 'Tournament Management',
    shortLabel: 'Tournament',
    icon: Medal,
  },
  {
    to: '/admin/points-table',
    label: 'Manage Points Table',
    shortLabel: 'Points',
    icon: Trophy,
  },
  {
    to: '/admin/messages',
    label: 'Manage Messages',
    shortLabel: 'Messages',
    icon: Mail,
  },
]

export default function Sidebar() {
  const { t } = usePreferences()
  const translate = (label) => ({ Dashboard: t('Dashboard', 'डॅशबोर्ड'), 'Manage Players': t('Manage Players', 'खेळाडू व्यवस्थापन'), 'Team Registrations': t('Team Registrations', 'संघ नोंदणी'), 'Manage Schedule': t('Manage Schedule', 'वेळापत्रक व्यवस्थापन'), 'Manage Series': t('Manage Series', 'मालिका व्यवस्थापन'), 'Tournament Management': t('Tournament Management', 'स्पर्धा व्यवस्थापन'), 'Manage Points Table': t('Manage Points Table', 'गुणतालिका व्यवस्थापन'), 'Manage Messages': t('Manage Messages', 'संदेश व्यवस्थापन'), Players: t('Players', 'खेळाडू'), Teams: t('Teams', 'संघ'), Schedule: t('Schedule', 'वेळापत्रक'), Series: t('Series', 'मालिका'), Tournament: t('Tournament', 'स्पर्धा'), Points: t('Points', 'गुण'), Messages: t('Messages', 'संदेश'), Website: t('Website', 'वेबसाइट'), 'Admin navigation': t('Admin navigation', 'प्रशासकीय नेव्हिगेशन'), 'Admin mobile navigation': t('Admin mobile navigation', 'प्रशासकीय मोबाइल नेव्हिगेशन'), 'Visit Website': t('Visit Website', 'वेबसाइट पहा') }[label] || label)
  const linkClass = ({ isActive }) =>
    `focus-ring flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${isActive
      ? 'bg-orange-500 text-white'
      : 'text-white/70 hover:bg-white/10 hover:text-white'
    }`

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col bg-navy-900 text-white md:flex">
        <div className="flex h-16 items-center gap-2 px-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-500">
            <Trophy size={18} />
          </span>

          <span className="font-display text-lg font-bold">
            {t('ESCL Admin', 'ESCL प्रशासन')}
          </span>
        </div>

        <nav
          aria-label={translate("Admin navigation")}
          className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4"
        >
          <NavLink to="/" end className={linkClass}>
            <Home size={18} />
            {t('Visit Home page', 'मुख्यपृष्ठाला भेट द्या')}
          </NavLink>

          <div className="my-2 border-t border-white/10" />

          {LINKS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={linkClass}
            >
              <Icon size={18} />
              <span>{translate(label)}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label={translate("Admin mobile navigation")}
        className="fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-navy-900 pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <div className="grid grid-cols-4 sm:grid-cols-8">
          <NavLink
            to="/"
            end
            aria-label={translate("Visit Website")}
            className={({ isActive }) =>
              `focus-ring flex min-w-0 flex-col items-center justify-center gap-1 px-0.5 py-3 text-center transition-colors ${isActive
                ? 'text-orange-400'
                : 'text-white/65 hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Home
                  size={20}
                  strokeWidth={isActive ? 2.5 : 1.8}
                />
                <span className="w-full truncate text-[9px] font-semibold leading-tight">
                  {translate('Website')}
                </span>
              </>
            )}
          </NavLink>

          {LINKS.map(({ to, shortLabel, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              aria-label={translate(shortLabel)}
              className={({ isActive }) =>
                `focus-ring flex min-w-0 flex-col items-center justify-center gap-1 px-0.5 py-3 text-center transition-colors ${isActive
                  ? 'text-orange-400'
                  : 'text-white/65 hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    size={20}
                    strokeWidth={isActive ? 2.5 : 1.8}
                  />
                  <span className="w-full truncate text-[9px] font-semibold leading-tight">
                    {shortLabel}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </>
  )
}
