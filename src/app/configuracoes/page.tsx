'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import AuthenticatedLayout from '@/components/AuthenticatedLayout'
import Sidebar from '@/components/Sidebar'
import { getConfiguracoes, salvarConfiguracoes } from '@/lib/db'
import { CONFIGURACOES_PADRAO } from '@/lib/defaults'

export default function ConfiguracoesPage() {
  const { user } = useAuth()
  const [form, setForm] = useState(CONFIGURACOES_PADRAO)
  const [salvando, setSalvando] = useState(false)
  const [sucesso, setSucesso] = useState(false)
  const [erro, setErro] = useState('')

  useEffect(() => {
    async function carregar() {
      if (!user) return
      try {
        const cfg = await getConfiguracoes(user.localId)
        if (cfg) {
          const { userId, ...dados } = cfg
          setForm({ ...CONFIGURACOES_PADRAO, ...dados })
        }
      } catch (err: any) {
        setErro(err.message)
      }
    }
    carregar()
  }, [user])

  async function handleSalvar(e: React.FormEvent) {
    e.preventDefault()
    if (!user) return
    setSalvando(true)
    setErro('')
    try {
      await salvarConfiguracoes(user.localId, form)
      setSucesso(true)
      setTimeout(() => setSucesso(false), 3000)
    } catch (err: any) {
      setErro(err.message)
    }
    setSalvando(false)
  }

  return (
    <AuthenticatedLayout>
      <div className="flex md:flex">
        <Sidebar />
        <main className="min-h-screen flex-1 p-4 md:p-8">
          <div className="mb-8 flex items-center justify-between">
            <h1 className="text-2xl font-bold">Configurações</h1>
            {sucesso && <span className="text-sm text-green-600 font-medium">Salvo com sucesso!</span>}
            {erro && <span className="text-sm text-red-600 font-medium">{erro}</span>}
          </div>

          <form onSubmit={handleSalvar} className="max-w-2xl space-y-6">
            <section className="rounded-xl bg-white p-6 shadow">
              <h2 className="mb-4 text-lg font-semibold">Personalização do Relatório</h2>
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium">Título do Relatório</label>
                  <input value={form.tituloRelatorio} onChange={(e) => setForm({ ...form, tituloRelatorio: e.target.value })} className="w-full rounded-lg border p-2.5 text-sm outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">URL da Logo</label>
                  <input value={form.logoUrl} onChange={(e) => setForm({ ...form, logoUrl: e.target.value })} placeholder="https://..." className="w-full rounded-lg border p-2.5 text-sm outline-none focus:border-blue-500" />
                </div>
              </div>
            </section>

            <section className="rounded-xl bg-white p-6 shadow">
              <h2 className="mb-4 text-lg font-semibold">Legendas das Assinaturas</h2>
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium">Assinatura 2 (legenda padrão)</label>
                  <input value={form.legendaAssinatura2} onChange={(e) => setForm({ ...form, legendaAssinatura2: e.target.value })} className="w-full rounded-lg border p-2.5 text-sm outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Assinatura 3 (legenda padrão)</label>
                  <input value={form.legendaAssinatura3} onChange={(e) => setForm({ ...form, legendaAssinatura3: e.target.value })} className="w-full rounded-lg border p-2.5 text-sm outline-none focus:border-blue-500" />
                </div>
              </div>
            </section>

            <section className="rounded-xl bg-white p-6 shadow">
              <h2 className="mb-4 text-lg font-semibold">Dados Padrão</h2>
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium">Nome do Responsável</label>
                  <input value={form.responsavelPadrao} onChange={(e) => setForm({ ...form, responsavelPadrao: e.target.value })} className="w-full rounded-lg border p-2.5 text-sm outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">CNPJ</label>
                  <input value={form.cnpjPadrao} onChange={(e) => setForm({ ...form, cnpjPadrao: e.target.value })} className="w-full rounded-lg border p-2.5 text-sm outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Valor por Hora (R$)</label>
                  <input type="number" step="0.01" value={form.valorHoraPadrao} onChange={(e) => setForm({ ...form, valorHoraPadrao: Number(e.target.value) })} className="w-full rounded-lg border p-2.5 text-sm outline-none focus:border-blue-500" />
                </div>
              </div>
            </section>

            <section className="rounded-xl bg-white p-6 shadow">
              <h2 className="mb-4 text-lg font-semibold">Lembretes Diários</h2>
              <div className="space-y-4">
                <label className="flex items-center gap-3">
                  <input type="checkbox" checked={form.lembreteAtivo} onChange={(e) => setForm({ ...form, lembreteAtivo: e.target.checked })} className="h-4 w-4 rounded border-gray-300 text-blue-600" />
                  <span className="text-sm font-medium">Ativar lembretes diários</span>
                </label>
                {form.lembreteAtivo && (
                  <>
                    <div>
                      <label className="mb-1 block text-sm font-medium">Horário do lembrete</label>
                      <input type="time" value={form.horaLembrete} onChange={(e) => setForm({ ...form, horaLembrete: e.target.value })} className="rounded-lg border p-2.5 text-sm outline-none focus:border-blue-500" />
                    </div>
                    <label className="flex items-center gap-3">
                      <input type="checkbox" checked={form.lembretePush} onChange={(e) => setForm({ ...form, lembretePush: e.target.checked })} className="h-4 w-4 rounded border-gray-300 text-blue-600" />
                      <span className="text-sm font-medium">Notificação Push</span>
                    </label>
                    <label className="flex items-center gap-3">
                      <input type="checkbox" checked={form.lembreteEmail} onChange={(e) => setForm({ ...form, lembreteEmail: e.target.checked })} className="h-4 w-4 rounded border-gray-300 text-blue-600" />
                      <span className="text-sm font-medium">E-mail</span>
                    </label>
                  </>
                )}
              </div>
            </section>

            <button type="submit" disabled={salvando} className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50">
              {salvando ? 'Salvando...' : 'Salvar Configurações'}
            </button>
          </form>
        </main>
      </div>
    </AuthenticatedLayout>
  )
}
