import { Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import PreferencesControl from '../components/PreferencesControl'

export default function AdminLayout() {
  return (
    <div className="flex min-h-screen bg-pitch-50">
      <Sidebar />
      <div className="min-w-0 flex-1 pb-20 md:pb-0">
        <div className="escl-admin-toolbar sticky top-0 z-30 flex justify-end border-b border-white/10 bg-[#071426]/95 px-4 py-3 backdrop-blur-xl sm:px-6 lg:px-8">\n          <PreferencesControl compact />\n        </div>\n        <Outlet />
      </div>
    </div>
  )
}
