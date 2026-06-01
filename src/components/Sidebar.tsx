'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { FiLayout, FiFileText, FiSettings, FiLogOut, FiMenu, FiX } from 'react-icons/fi'
import { useAuth } from '@/contexts/AuthContext'
import { useState } from 'react'

const links = [
  { href: '/dashboard', label: 'Relatórios', icon: FiFileText },
  { href: '/configuracoes', label: 'Configurações', icon: FiSettings },
]

export default function Sidebar() {
  const pathname = usePathname()
  const { logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <>
      {/* Mobile top bar */}
      <div className="fixed top-0 left-0 right-0 z-40 flex items-center justify-between bg-gradient-to-r from-blue-700 to-blue-900 px-4 py-3 md:hidden">
        <div className="flex items-center gap-2">
          <FiLayout className="text-xl text-white" />
          <span className="font-bold text-white">Relatórios</span>
        </div>
        <button onClick={() => setMenuOpen(!menuOpen)} className="rounded-lg p-2 text-white hover:bg-white/15">
          {menuOpen ? <FiX size={22} /> : <FiMenu size={22} />}
        </button>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMenuOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-64 bg-gradient-to-b from-blue-700 to-blue-900 p-5 shadow-xl">
            <div className="mb-6 flex items-center gap-3 border-b border-white/20 pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/20">
                <FiLayout className="text-xl text-white" />
              </div>
              <span className="text-lg font-bold text-white">Relatórios</span>
            </div>
            <nav className="space-y-1">
              {links.map((link) => {
                const Icon = link.icon
                const active = pathname.startsWith(link.href)
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                      active
                        ? 'bg-white text-blue-800 shadow-md'
                        : 'text-blue-100 hover:bg-white/15 hover:text-white'
                    }`}
                  >
                    <Icon className={`text-lg ${active ? 'text-blue-600' : ''}`} />
                    {link.label}
                  </Link>
                )
              })}
            </nav>
            <div className="mt-6 border-t border-white/20 pt-4">
              <button
                onClick={logout}
                className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-blue-200 transition-all hover:bg-white/15 hover:text-white"
              >
                <FiLogOut className="text-lg" />
                Sair
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden md:flex md:h-screen md:w-64 md:flex-col md:bg-gradient-to-b md:from-blue-700 md:to-blue-900 md:shadow-xl">
        <div className="flex items-center gap-3 border-b border-white/20 p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/20">
            <FiLayout className="text-xl text-white" />
          </div>
          <span className="text-lg font-bold text-white">Relatórios</span>
        </div>
        <nav className="flex-1 space-y-1 p-4">
          {links.map((link) => {
            const Icon = link.icon
            const active = pathname.startsWith(link.href)
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                  active
                    ? 'bg-white text-blue-800 shadow-md'
                    : 'text-blue-100 hover:bg-white/15 hover:text-white'
                }`}
              >
                <Icon className={`text-lg ${active ? 'text-blue-600' : ''}`} />
                {link.label}
              </Link>
            )
          })}
        </nav>
        <div className="border-t border-white/20 p-4">
          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-blue-200 transition-all hover:bg-white/15 hover:text-white"
          >
            <FiLogOut className="text-lg" />
            Sair
          </button>
        </div>
      </aside>

      {/* Mobile bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around border-t bg-white px-2 py-2 shadow-lg md:hidden">
        {links.map((link) => {
          const Icon = link.icon
          const active = pathname.startsWith(link.href)
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex flex-col items-center gap-0.5 rounded-xl px-4 py-1.5 text-xs font-medium transition-all ${
                active ? 'bg-blue-100 text-blue-700' : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              <Icon className={`text-xl ${active ? 'text-blue-600' : ''}`} />
              {link.label}
            </Link>
          )
        })}
        <button
          onClick={logout}
          className="flex flex-col items-center gap-0.5 rounded-xl px-4 py-1.5 text-xs font-medium text-gray-500 hover:text-red-600"
        >
          <FiLogOut className="text-xl" />
          Sair
        </button>
      </nav>
    </>
  )
}
