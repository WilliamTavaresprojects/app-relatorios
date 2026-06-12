'use client'

import { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import AuthenticatedLayout from '@/components/AuthenticatedLayout'
import Sidebar from '@/components/Sidebar'
import { listarRelatorios, criarRelatorio, excluirRelatorio, getConfiguracoes } from '@/lib/db'
import type { Relatorio, Empresa } from '@/lib/types'
import { EMPRESAS, NOME_EMPRESA } from '@/lib/types'
import { obterDadosEmpresa } from '@/lib/defaults'
import { FiPlus, FiTrash2, FiCopy, FiFileText, FiClock, FiCheckCircle, FiDollarSign, FiBriefcase } from 'react-icons/fi'

const meses = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']

function horasToDecimal(h: any): number {
  if (!h && h !== 0) return 0
  if (typeof h === 'number') return h
  if (typeof h === 'string' && h.includes(':')) {
    const [hh, mm] = h.split(':').map(Number)
    return (hh || 0) + (mm || 0) / 60
  }
  return Number(h) || 0
}

export default function DashboardPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [relatorios, setRelatorios] = useState<Relatorio[]>([])
  const [loading, setLoading] = useState(true)
  const [criando, setCriando] = useState(false)
  const [empresaFiltro, setEmpresaFiltro] = useState<Empresa | null>(null)

  const relatoriosFiltrados = useMemo(() => {
    if (!empresaFiltro) return relatorios
    return relatorios.filter((r) => r.empresa === empresaFiltro)
  }, [relatorios, empresaFiltro])

  const stats = useMemo(() => {
    const lista = relatoriosFiltrados
    const total = lista.length
    const finalizados = lista.filter((r) => r.status === 'Finalizado').length
    const emAndamento = total - finalizados
    const totalHoras = lista.reduce((s, r) => s + r.atividades.reduce((a, b) => a + horasToDecimal(b.horas), 0), 0)
    const totalValor = lista.reduce((s, r) => {
      const horas = r.atividades.reduce((a, b) => a + horasToDecimal(b.horas), 0)
      return s + horas * r.valorPorHora
    }, 0)
    return { total, finalizados, emAndamento, totalHoras, totalValor }
  }, [relatoriosFiltrados])

  async function carregar() {
    if (!user) return
    const lista = await listarRelatorios(user.localId)
    setRelatorios(lista)
    setLoading(false)
  }

  useEffect(() => { carregar() }, [user])

  async function handleNovo(empresa: Empresa) {
    if (!user) return
    setCriando(true)
    try {
      const config = await getConfiguracoes(user.localId)
      const dados = obterDadosEmpresa(config, empresa)
      const now = new Date()
      const id = await criarRelatorio(user.localId, {
        empresa,
        responsavel: dados.responsavelPadrao || config?.responsavelPadrao || '',
        cnpj: dados.cnpjPadrao || config?.cnpjPadrao || '',
        mes: now.getMonth() + 1,
        ano: now.getFullYear(),
        valorPorHora: dados.valorHoraPadrao || config?.valorHoraPadrao || 0,
        numeroEmpenho: dados.numeroEmpenhoPadrao || '',
      })
      router.push(`/relatorio/${id}`)
    } finally {
      setCriando(false)
    }
  }

  async function handleExcluir(id: string) {
    if (!confirm('Tem certeza que deseja excluir este relatório?')) return
    await excluirRelatorio(id)
    setRelatorios((prev) => prev.filter((r) => r.id !== id))
  }

  return (
    <AuthenticatedLayout>
      <div className="flex min-h-screen md:flex">
        <Sidebar />
        <main className="min-h-screen flex-1 overflow-auto bg-gradient-to-br from-blue-50 to-indigo-50 p-4 md:p-8">
          <div className="mx-auto max-w-6xl">
            <div className="mb-8 flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-800">Relatórios</h1>
                <p className="mt-1 text-sm text-gray-500">Gerencie seus relatórios mensais de atividades</p>
              </div>
              <div className="flex gap-2">
                {EMPRESAS.map((emp) => (
                  <button
                    key={emp}
                    onClick={() => handleNovo(emp)}
                    disabled={criando}
                    className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-200 transition-all hover:scale-105 hover:shadow-xl disabled:opacity-50"
                  >
                    <FiPlus size={18} /> {NOME_EMPRESA[emp]}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-8 grid gap-4 sm:grid-cols-4">
              <div className="rounded-xl bg-white p-5 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-blue-100 p-3 text-blue-600"><FiFileText size={20} /></div>
                  <div>
                    <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
                    <p className="text-xs text-gray-500">Total</p>
                  </div>
                </div>
              </div>
              <div className="rounded-xl bg-white p-5 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-yellow-100 p-3 text-yellow-600"><FiClock size={20} /></div>
                  <div>
                    <p className="text-2xl font-bold text-gray-800">{stats.emAndamento}</p>
                    <p className="text-xs text-gray-500">Em andamento</p>
                  </div>
                </div>
              </div>
              <div className="rounded-xl bg-white p-5 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-green-100 p-3 text-green-600"><FiCheckCircle size={20} /></div>
                  <div>
                    <p className="text-2xl font-bold text-gray-800">{stats.finalizados}</p>
                    <p className="text-xs text-gray-500">Finalizados</p>
                  </div>
                </div>
              </div>
              <div className="rounded-xl bg-white p-5 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-purple-100 p-3 text-purple-600"><FiDollarSign size={20} /></div>
                  <div>
                    <p className="text-2xl font-bold text-gray-800">{stats.totalHoras}h</p>
                    <p className="text-xs text-gray-500">Total horas</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mb-6 flex gap-2">
              <button
                onClick={() => setEmpresaFiltro(null)}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all ${
                  !empresaFiltro
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-white text-gray-600 hover:bg-gray-100'
                }`}
              >
                <FiBriefcase size={15} /> Todas
              </button>
              {EMPRESAS.map((emp) => (
                <button
                  key={emp}
                  onClick={() => setEmpresaFiltro(emp)}
                  className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all ${
                    empresaFiltro === emp
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'bg-white text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <FiBriefcase size={15} /> {NOME_EMPRESA[emp]}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="flex justify-center py-20">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
              </div>
            ) : relatoriosFiltrados.length === 0 ? (
              <div className="rounded-2xl bg-white p-16 text-center shadow-sm">
                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-blue-100">
                  <FiFileText className="text-3xl text-blue-500" />
                </div>
                <h3 className="text-xl font-semibold text-gray-700">Nenhum relatório ainda</h3>
                <p className="mt-2 text-sm text-gray-400">Crie seu primeiro relatório mensal</p>
                <div className="mt-6 flex gap-3">
                  {EMPRESAS.map((emp) => (
                    <button key={emp} onClick={() => handleNovo(emp)} disabled={criando} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg hover:bg-blue-700">
                      <FiPlus /> {NOME_EMPRESA[emp]}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {relatoriosFiltrados.map((rel) => {
                  const totalHoras = rel.atividades.reduce((s, a) => s + horasToDecimal(a.horas), 0)
                  const totalValor = totalHoras * rel.valorPorHora
                  const isFinalizado = rel.status === 'Finalizado'
                  return (
                    <div
                      key={rel.id}
                      className="group relative overflow-hidden rounded-2xl bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg"
                    >
                      <div className={`h-2 ${isFinalizado ? 'bg-gradient-to-r from-green-400 to-emerald-500' : 'bg-gradient-to-r from-yellow-400 to-orange-500'}`} />
                      <div className="p-5">
                        <div className="flex items-start justify-between">
                          <div
                            onClick={() => router.push(`/relatorio/${rel.id}`)}
                            className="flex-1 cursor-pointer"
                          >
                            <h3 className="text-lg font-bold text-gray-800">
                              {meses[rel.mes - 1]} <span className="font-normal text-gray-400">/</span> {rel.ano}
                            </h3>
                            <p className="mt-0.5 text-sm text-gray-500">{rel.responsavel || 'Sem responsável'}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="shrink-0 rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                              {NOME_EMPRESA[rel.empresa]}
                            </span>
                            <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                              isFinalizado ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                            }`}>
                              {isFinalizado ? 'Finalizado' : 'Andamento'}
                            </span>
                          </div>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 text-sm text-gray-600">
                          <span className="font-medium">{totalHoras}h</span>
                          <span className="font-medium text-green-600">R$ {totalValor.toFixed(2)}</span>
                        </div>

                        <div className="mt-3 flex justify-end gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                          <button
                            onClick={() => router.push(`/relatorio/${rel.id}`)}
                            className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                            title="Duplicar"
                          >
                            <FiCopy size={15} />
                          </button>
                          <button
                            onClick={() => handleExcluir(rel.id)}
                            className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                            title="Excluir"
                          >
                            <FiTrash2 size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </main>
      </div>
    </AuthenticatedLayout>
  )
}
