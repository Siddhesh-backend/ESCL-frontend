
import { useState } from 'react'
import { NavLink, Link } from 'react-router-dom'
import {
  Menu,
  X,
  Trophy,
  ShieldCheck,
  Home,
  CalendarDays,
  TableProperties,
  Mail,
} from 'lucide-react'
import { NAV_LINKS } from '../utils/constants'
import { useAuth } from '../context/AuthContext'
import Button from './Button'
import { usePreferences } from '../context/PreferencesContext'
import PreferencesControl from './PreferencesControl'

// Compact mobile bottom navigation: 6 equally sized items
const MOBILE_NAV_LINKS = [
  { label: 'Home', to: '/', icon: Home },
  { label: 'Schedule', to: '/schedule', icon: CalendarDays },
  { label: 'Tournament', to: '/tournament', icon: Trophy },
  { label: 'Points', to: '/points-table', icon: TableProperties },
  { label: 'Contact', to: '/contact', icon: Mail },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { user, isAuthenticated, logout } = useAuth()
  const { t } = usePreferences()
  const translate = (label) => ({ 'Engineering Sports': t('Engineering Sports', 'अभियांत्रिकी क्रीडा'), Home: t('Home', 'मुख्यपृष्ठ'), Schedule: t('Schedule', 'सामन्यांचे वेळापत्रक'), 'Upcoming Series': t('Upcoming Series', 'आगामी मालिका'), 'Points Table': t('Points Table', 'गुणतालिका'), Contact: t('Contact', 'संपर्क'), Tournament: t('Tournament', 'स्पर्धा'), Points: t('Points', 'गुण'), Dashboard: t('Dashboard', 'डॅशबोर्ड'), Login: t('Login', 'लॉगिन'), Register: t('Register', 'नोंदणी'), Logout: t('Logout', 'लॉगआउट'), Website: t('Website', 'वेबसाइट'), 'Mobile bottom navigation': t('Mobile bottom navigation', 'मोबाइल नेव्हिगेशन') }[label] || label)

  const isAdmin = user?.role === 'ADMIN'

  const closeMenu = () => setOpen(false)

  const linkClass = ({ isActive }) =>
    `group relative py-2 text-[13px] font-semibold uppercase tracking-[0.045em] whitespace-nowrap
     transition-all duration-300
     ${isActive ? 'text-orange-400' : 'text-white/75 hover:text-white'}
     after:absolute after:-bottom-1 after:left-0 after:h-[2px]
     after:rounded-full after:bg-orange-500
     after:transition-all after:duration-300
     ${isActive ? 'after:w-full' : 'after:w-0 group-hover:after:w-full'}`

  return (
    <>
      {/* Main Navbar */}
      <header
        className="
          sticky top-0 z-50
          border-b border-white/10
          bg-[#0b1d35]/95
          shadow-[0_8px_30px_rgba(0,0,0,0.25)]
          backdrop-blur-xl
        "
      >
        <div
          className="
            mx-auto flex h-[68px] max-w-7xl
            items-center justify-between
            px-4 sm:px-6 lg:px-8
          "
        >
          {/* Logo */}
          <Link
            to="/"
            onClick={closeMenu}
            className="group flex shrink-0 items-center gap-3"
          >
            <span
              className="
                flex h-10 w-10 items-center justify-center
                rounded-xl bg-gradient-to-br from-orange-400 to-orange-600
                text-white shadow-[0_6px_20px_rgba(249,115,22,0.3)]
                transition-all duration-300
                group-hover:scale-105
                group-hover:shadow-[0_8px_25px_rgba(249,115,22,0.45)]
              "
            >
              <Trophy size={20} strokeWidth={2.3} />
            </span>

            <div className="flex flex-col leading-none">
              <span className="font-display text-xl font-extrabold tracking-wide text-white">
                ESCL
              </span>
              <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.22em] text-white/50">
                {translate('Engineering Sports')}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-3 xl:gap-5 lg:flex">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={linkClass}
              >
                {translate(link.label)}
              </NavLink>
            ))}
          </nav>

          {/* Desktop Authentication Actions */}
          <div className="hidden items-center gap-2.5 lg:flex">
            {isAuthenticated ? (
              <>
                {isAdmin && (
                  <Link to="/admin/dashboard">
                    <Button
                      variant="outline"
                      className="
                        !flex !items-center !gap-2
                        !border-white/25 !bg-white/[0.04] !text-white
                        hover:!border-orange-400 hover:!bg-orange-500/10
                        hover:!text-orange-300
                      "
                    >
                      <ShieldCheck size={16} />
                      {translate('Dashboard')}
                    </Button>
                  </Link>
                )}

                <Button
                  variant="primary"
                  onClick={logout}
                  className="
                    !shadow-[0_5px_18px_rgba(249,115,22,0.22)]
                    hover:!shadow-[0_7px_22px_rgba(249,115,22,0.35)]
                  "
                >
                  {translate('Logout')}
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button
                    variant="outline"
                    className="
                      !border-white/30 !bg-white/[0.03] !text-white
                      hover:!border-orange-400 hover:!bg-orange-500/10
                      hover:!text-orange-300
                    "
                  >
                    {translate('Login')}
                  </Button>
                </Link>

                <Link to="/register">
                  <Button
                    variant="primary"
                    className="
                      !shadow-[0_5px_18px_rgba(249,115,22,0.22)]
                      hover:!shadow-[0_7px_22px_rgba(249,115,22,0.35)]
                    "
                  >
                    {translate('Register')}
                  </Button>
                </Link>
              </>
            )}
            <PreferencesControl compact />
          </div>

          {/* Mobile Dropdown Toggle */}
          <button
            type="button"
            className="
              flex h-10 w-10 shrink-0 items-center justify-center rounded-xl
              border border-white/10 bg-white/[0.05] text-white
              transition-all duration-200
              hover:border-orange-400/40 hover:bg-orange-500/10
              lg:hidden
            "
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? t('Close navigation menu', 'नेव्हिगेशन मेनू बंद करा') : t('Open navigation menu', 'नेव्हिगेशन मेनू उघडा')}
            aria-expanded={open}
            aria-controls="mobile-navigation-menu"
          >
            {open ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>

        {/* Mobile Dropdown */}
        {open && (
          <div
            id="mobile-navigation-menu"
            className="
              border-t border-white/10 bg-[#0b1d35]
              px-4 pb-5 shadow-[0_15px_35px_rgba(0,0,0,0.3)]
              lg:hidden
            "
          >
            <nav className="mx-auto flex max-w-7xl flex-col gap-1.5 pt-3">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    `rounded-xl px-4 py-3 text-sm font-semibold uppercase tracking-wide transition-all duration-200 ${isActive
                      ? 'bg-orange-500 text-white shadow-[0_5px_18px_rgba(249,115,22,0.2)]'
                      : 'text-white/75 hover:bg-white/[0.06] hover:text-white'
                    }`
                  }
                >
                  {translate(link.label)}
                </NavLink>
              ))}

              <div className="mb-3 flex justify-end border-b border-white/10 pb-3">
                <PreferencesControl compact />
              </div>

              {/* Mobile Authentication Actions */}
              <div className="mt-3 border-t border-white/10 pt-4">
                {isAuthenticated ? (
                  <div className="flex gap-2.5">
                    {isAdmin && (
                      <Link
                        to="/admin/dashboard"
                        className="flex-1"
                        onClick={closeMenu}
                      >
                        <Button
                          variant="outline"
                          className="
                            !flex !w-full !items-center !justify-center !gap-2
                            !border-white/25 !text-white
                          "
                        >
                          <ShieldCheck size={16} />
                          {translate('Dashboard')}
                        </Button>
                      </Link>
                    )}

                    <Button
                      variant="primary"
                      className="flex-1"
                      onClick={() => {
                        logout()
                        closeMenu()
                      }}
                    >
                      {translate('Logout')}
                    </Button>
                  </div>
                ) : (
                  <div className="flex gap-2.5">
                    <Link
                      to="/login"
                      className="flex-1"
                      onClick={closeMenu}
                    >
                      <Button
                        variant="outline"
                        className="!w-full !border-white/25 !text-white"
                      >
                        {translate('Login')}
                      </Button>
                    </Link>

                    <Link
                      to="/register"
                      className="flex-1"
                      onClick={closeMenu}
                    >
                      <Button variant="primary" className="!w-full">
                        {translate('Register')}
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Fixed Mobile Bottom Navigation */}
      <nav
        aria-label={translate("Mobile bottom navigation")}
        className="
          fixed inset-x-0 bottom-0 z-40
          border-t border-white/10
          bg-[#0b1d35]/95
          shadow-[0_-4px_25px_rgba(0,0,0,0.3)]
          backdrop-blur-xl
          lg:hidden
        "
      >
        <div className="mx-auto grid w-full max-w-lg grid-cols-5">
          {MOBILE_NAV_LINKS.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={closeMenu}
              className={({ isActive }) =>
                `relative flex min-h-16 min-w-0 flex-col items-center justify-center gap-1 px-0.5 py-2 transition-colors ${isActive
                  ? 'text-orange-400'
                  : 'text-white/65 hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute top-0 h-[2px] w-8 rounded-full bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.8)]" />
                  )}
                  <Icon
                    size={21}
                    strokeWidth={isActive ? 2.5 : 1.8}
                    aria-hidden="true"
                  />
                  <span className="max-w-full truncate text-[9px] font-semibold sm:text-[10px]">
                    {translate(label)}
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
