import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import MARATHI_TRANSLATIONS from '../i18n/marathi'

const PreferencesContext = createContext(null)

export function PreferencesProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('escl-theme') || 'dark')
  const [language, setLanguage] = useState(() => localStorage.getItem('escl-language') || 'en')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
    localStorage.setItem('escl-theme', theme)
  }, [theme])

  useEffect(() => {
    document.documentElement.lang = language === 'mr' ? 'mr' : 'en'
    localStorage.setItem('escl-language', language)
  }, [language])

  const value = useMemo(() => ({
    theme,
    language,
    setTheme,
    setLanguage,
    toggleTheme: () => setTheme((current) => current === 'dark' ? 'light' : 'dark'),
    t: (english, marathi) => language === 'mr' ? (marathi || MARATHI_TRANSLATIONS[english] || english) : english,
  }), [theme, language])

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>
}

export function usePreferences() {
  const context = useContext(PreferencesContext)
  if (!context) throw new Error('usePreferences must be used inside PreferencesProvider')
  return context
}
