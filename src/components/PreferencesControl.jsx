import { useId } from 'react'
import { Languages } from 'lucide-react'
import { usePreferences } from '../context/PreferencesContext'

export default function PreferencesControl({ compact = false }) {
  const { language, setLanguage, t } = usePreferences()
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
    </div>
  )
}
