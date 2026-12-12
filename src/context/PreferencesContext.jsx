import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import MARATHI_TRANSLATIONS from '../i18n/marathi'

const PreferencesContext = createContext(null)

export function PreferencesProvider({ children }) {
  const [language, setLanguage] = useState(() => localStorage.getItem('escl-language') || 'en')

  useEffect(() => {
    // ESCL now uses the original dark theme site-wide.
    document.documentElement.dataset.theme = 'dark'
    document.documentElement.style.colorScheme = 'dark'
    localStorage.setItem('escl-theme', 'dark')
  }, [])

  useEffect(() => {
    document.documentElement.lang = language === 'mr' ? 'mr' : 'en'
    localStorage.setItem('escl-language', language)
  }, [language])

  const value = useMemo(() => ({
    language,
    setLanguage,
    t: (english, marathi) => language === 'mr' ? (marathi || MARATHI_TRANSLATIONS[english] || english) : english,
  }), [language])

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>
}

export function usePreferences() {
  const context = useContext(PreferencesContext)
  if (!context) throw new Error('usePreferences must be used inside PreferencesProvider')
  return context
}
