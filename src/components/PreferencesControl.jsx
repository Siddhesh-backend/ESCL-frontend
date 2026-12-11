import { useId } from 'react'
import { Languages, Moon, Sun } from 'lucide-react'
import { usePreferences } from '../context/PreferencesContext'

export default function PreferencesControl({ compact = false }) {
  const { theme, language, setLanguage, toggleTheme, t } = usePreferences()
  const languageId = useId()

  return (
    <div className={`escl-preferences-control flex items-center gap-1.5 ${compact ? 'escl-preferences-control--compact justify-center' : ''}`}>
      <label className="sr-only" htmlFor={languageId}>{t('Language', 'भाषा')}</label>
      <div className="escl-language-control flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-2.5 text-[13px] text-current shadow-sm">
        <Languages size={15} aria-hidden="true" />
        <select
          id={languageId}
          value={language}
          onChange={(event) => setLanguage(event.target.value)}
          className="max-w-[82px] bg-transparent text-current outline-none"
          aria-label={t('Select language', 'भाषा निवडा')}
        >
          <option value="en">English</option>
          <option value="mr">मराठी</option>
        </select>
      </div>
      <button
        type="button"
        onClick={toggleTheme}
        className="escl-theme-control flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/[0.06] text-current shadow-sm transition hover:border-orange-400 hover:bg-orange-500/10"
        aria-label={theme === 'dark' ? t('Switch to light mode', 'लाईट मोड सुरू करा') : t('Switch to dark mode', 'डार्क मोड सुरू करा')}
        title={theme === 'dark' ? t('Light mode', 'लाईट मोड') : t('Dark mode', 'डार्क मोड')}
      >
        {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
      </button>
    </div>
  )
}
