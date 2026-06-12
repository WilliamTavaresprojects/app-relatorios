'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import AuthenticatedLayout from '@/components/AuthenticatedLayout'
import Sidebar from '@/components/Sidebar'
import { getRelatorio, salvarRelatorio, duplicarRelatorio, excluirRelatorio, getConfiguracoes } from '@/lib/db'
import type { Relatorio, Atividade, Assinatura, Empresa } from '@/lib/types'
import { EMPRESAS, NOME_EMPRESA } from '@/lib/types'
import { obterLogoUrl } from '@/lib/defaults'
import { FiSave, FiEye, FiDownload, FiPrinter, FiCopy, FiTrash2, FiArrowUp, FiArrowDown, FiPlus, FiX } from 'react-icons/fi'

const meses = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']

function generateId(): string {
  return crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function horasToDecimal(h: any): number {
  if (!h && h !== 0) return 0
  if (typeof h === 'number') return h
  if (typeof h === 'string' && h.includes(':')) {
    const [hh, mm] = h.split(':').map(Number)
    return (hh || 0) + (mm || 0) / 60
  }
  return Number(h) || 0
}

function formatHorasTotal(total: number): string {
  const h = Math.floor(total)
  const m = Math.round((total - h) * 60)
  return m > 0 ? `${h}h${m > 0 ? m.toString().padStart(2, '0') + 'min' : ''}` : `${h}h`
}

export default function EditorRelatorioPage({ params }: { params: Promise<{ id: string }> }) {
  const { user } = useAuth()
  const router = useRouter()
  const [relatorio, setRelatorio] = useState<Relatorio | null>(null)
  const [config, setConfig] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [mostrarPreview, setMostrarPreview] = useState(false)
  const previewRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    async function carregar() {
      const { id } = await params
      const [rel, cfg] = await Promise.all([
        getRelatorio(id),
        user ? getConfiguracoes(user.localId) : null,
      ])
      if (!rel) {
        router.push('/dashboard')
        return
      }
      setRelatorio(rel)
      setConfig(cfg)
      setLoading(false)
    }
    if (user) carregar()
  }, [user])

  function updateRelatorio(data: Partial<Relatorio>) {
    setRelatorio((prev) => prev ? { ...prev, ...data } : prev)
  }

  async function handleSalvar() {
    if (!relatorio) return
    setSalvando(true)
    await salvarRelatorio(relatorio.id, {
      empresa: relatorio.empresa,
      responsavel: relatorio.responsavel,
      cnpj: relatorio.cnpj,
      mes: relatorio.mes,
      ano: relatorio.ano,
      valorPorHora: relatorio.valorPorHora,
      numeroEmpenho: relatorio.numeroEmpenho,
      status: relatorio.status,
      atividades: relatorio.atividades,
      assinaturas: relatorio.assinaturas,
      tituloRelatorio: relatorio.tituloRelatorio,
      logoUrl: relatorio.logoUrl,
      legendaAssinatura2: relatorio.legendaAssinatura2,
      legendaAssinatura3: relatorio.legendaAssinatura3,
    })
    setSalvando(false)
  }

  function addAtividade() {
    updateRelatorio({
      atividades: [
        ...(relatorio?.atividades || []),
        { id: generateId(), data: '', descricao: '', horas: '' },
      ],
    })
  }

  function updateAtividade(id: string, data: Partial<Atividade>) {
    updateRelatorio({
      atividades: relatorio!.atividades.map((a) => (a.id === id ? { ...a, ...data } : a)),
    })
  }

  function removeAtividade(id: string) {
    updateRelatorio({
      atividades: relatorio!.atividades.filter((a) => a.id !== id),
    })
  }

  function addAssinatura() {
    updateRelatorio({
      assinaturas: [
        ...(relatorio?.assinaturas || []),
        { id: generateId(), nome: '', cargo: '' },
      ],
    })
  }

  function updateAssinatura(id: string, data: Partial<Assinatura>) {
    updateRelatorio({
      assinaturas: relatorio!.assinaturas.map((a) => (a.id === id ? { ...a, ...data } : a)),
    })
  }

  function removeAssinatura(id: string) {
    updateRelatorio({
      assinaturas: relatorio!.assinaturas.filter((a) => a.id !== id),
    })
  }

  function moveAssinatura(id: string, direction: 'up' | 'down') {
    const list = [...relatorio!.assinaturas]
    const idx = list.findIndex((a) => a.id === id)
    if (direction === 'up' && idx > 0) {
      [list[idx - 1], list[idx]] = [list[idx], list[idx - 1]]
    } else if (direction === 'down' && idx < list.length - 1) {
      [list[idx], list[idx + 1]] = [list[idx + 1], list[idx]]
    }
    updateRelatorio({ assinaturas: list })
  }

  async function handleDuplicar() {
    if (!relatorio) return
    const novoId = await duplicarRelatorio(relatorio)
    router.push(`/relatorio/${novoId}`)
  }

  async function handleExcluir() {
    if (!relatorio || !confirm('Tem certeza?')) return
    await excluirRelatorio(relatorio.id)
    router.push('/dashboard')
  }

  function handleImprimir() {
    window.print()
  }

  async function handleDownloadPDF() {
    try {
      const { jsPDF } = await import('jspdf')
      if (!relatorio) return
      const r = relatorio
      const cfg = config
      const pdf = new jsPDF('p', 'mm', 'a4')
      const pw = 210
      const ph = 297
      const ml = 12
      const mr = 12
      const cw = pw - ml - mr
      let y = ml

      const titulo = r.tituloRelatorio || cfg?.tituloRelatorio || 'CRONOGRAMA DE ATIVIDADES'
      const mesAbr = meses[r.mes - 1].toUpperCase()
      const logoEmpresa = r.logoUrl || obterLogoUrl(cfg, r.empresa)

      if (logoEmpresa) {
        try { pdf.addImage(logoEmpresa, 'PNG', ml, y - 2, 30, 30) } catch {}
      }
      pdf.setFont('Times', 'Bold')
      pdf.setFontSize(11)
      pdf.text(titulo, pw / 2, y + 4, { align: 'center' })
      pdf.setFontSize(9)
      let ly = y + 8
      pdf.text(NOME_EMPRESA[r.empresa], pw / 2, ly, { align: 'center' }); ly += 6
      pdf.text(r.responsavel || '', pw / 2, ly, { align: 'center' }); ly += 6
      if (r.numeroEmpenho) { pdf.text(`Nº do Empenho: ${r.numeroEmpenho}`, pw / 2, ly, { align: 'center' }); ly += 6 }
      pdf.text(`CNPJ: ${r.cnpj || ''}`, pw / 2, ly, { align: 'center' }); ly += 6
      pdf.text(`${mesAbr} - ${r.ano}`, pw / 2, ly, { align: 'center' })
      y = ly + 6

      const colDataW = 24
      const colHorasW = 16
      const colDescW = cw - colDataW - colHorasW
      const colXs = [ml, ml + colDataW, ml + colDataW + colDescW]

      function fmtDate(s: string) {
        if (!s) return ''
        const [a, b, c] = s.split('-')
        return `${c}/${b}/${a}`
      }

      function tableHdr() {
        if (y + 6 > ph - ml - 6) { pdf.addPage(); y = ml }
        pdf.setFont('Times', 'Bold')
        pdf.setFontSize(8)
        pdf.setDrawColor(0)
        pdf.setLineWidth(0.2)
        for (let i = 0; i < 3; i++) {
          const cww = i === 0 ? colDataW : i === 1 ? colDescW : colHorasW
          pdf.rect(colXs[i], y, cww, 5)
        }
        pdf.text('Data', colXs[0] + colDataW / 2, y + 3.5, { align: 'center' })
        pdf.text('Descrição da atividade', colXs[1] + colDescW / 2, y + 3.5, { align: 'center' })
        pdf.text('Horas', colXs[2] + colHorasW / 2, y + 3.5, { align: 'center' })
        y += 5
      }

      function drawRow(data: string, desc: string, horas: string) {
        const lines = pdf.splitTextToSize(desc, colDescW - 1)
        const rowH = Math.max(7, lines.length * 4)
        if (y + rowH > ph - ml - 6) { pdf.addPage(); y = ml; tableHdr() }
        pdf.setFont('Times', 'Roman')
        pdf.setFontSize(8)
        pdf.setDrawColor(0)
        pdf.setLineWidth(0.2)
        for (let i = 0; i < 3; i++) {
          const cww = i === 0 ? colDataW : i === 1 ? colDescW : colHorasW
          pdf.rect(colXs[i], y, cww, rowH)
        }
        const mid = y + rowH / 2 + 1.5
        pdf.text(data, colXs[0] + colDataW / 2, mid, { align: 'center' })
        pdf.text(lines, colXs[1] + 1, mid - (lines.length - 1) * 1.5)
        pdf.text(horas, colXs[2] + colHorasW / 2, mid, { align: 'center' })
        y += rowH
      }

      tableHdr()
      for (const a of r.atividades) drawRow(fmtDate(a.data), a.descricao.toUpperCase(), a.horas)
      const vazias = Math.max(15 - r.atividades.length, 0)
      for (let i = 0; i < vazias; i++) drawRow('', '', '')

      const tCW = cw * 0.45
      const tL = ml
      const tDW = tCW * 0.55
      const tVW = tCW * 0.45
      const totalHoras = r.atividades.reduce((s, a) => s + horasToDecimal(a.horas), 0)
      const totalValor = totalHoras * r.valorPorHora
      const totals = [
        ['Total de horas', `${totalHoras} horas`],
        ['Valor hora', `R$ ${r.valorPorHora.toFixed(2)}`],
        ['Valor total', `R$ ${totalValor.toFixed(2)}`],
      ]

      y += 3
      for (const [label, value] of totals) {
        if (y + 6 > ph - ml - 6) { pdf.addPage(); y = ml }
        pdf.setFont('Times', 'Bold')
        pdf.setFontSize(8)
        pdf.setDrawColor(0)
        pdf.setLineWidth(0.2)
        pdf.rect(tL, y, tDW, 5)
        pdf.rect(tL + tDW, y, tVW, 5)
        pdf.setFillColor(240, 240, 240)
        pdf.rect(tL, y, tDW, 5, 'F')
        pdf.text(label, tL + 2, y + 3.5)
        pdf.setFont('Times', 'Roman')
        pdf.text(value, tL + tDW + tVW / 2, y + 3.5, { align: 'center' })
        y += 5
      }

      y += 8
      for (let i = 0; i < r.assinaturas.length && i < 3; i++) {
        if (y + 18 > ph - ml - 6) { pdf.addPage(); y = ml }
        const ass = r.assinaturas[i]
        const lW = cw * 0.5
        const lX = ml + (cw - lW) / 2
        pdf.setDrawColor(0)
        pdf.setLineWidth(0.5)
        pdf.line(lX, y, lX + lW, y)
        y += 7
        pdf.setFont('Times', 'Roman')
        pdf.setFontSize(9)
        const leg2 = r.legendaAssinatura2 || cfg?.legendaAssinatura2 || 'Coordenador Responsável'
        const leg3 = r.legendaAssinatura3 || cfg?.legendaAssinatura3 || 'Secretário'
        const fb = ['CNPJ', leg2, leg3]
        pdf.text(ass.cargo || fb[i] || '', pw / 2, y, { align: 'center' })
        y += 4
        pdf.setFontSize(8)
        pdf.setTextColor(100, 100, 100)
        pdf.text(ass.nome || '', pw / 2, y, { align: 'center' })
        pdf.setTextColor(0, 0, 0)
        y += 11
      }

      const mesNome = meses[(r.mes || 1) - 1]
      pdf.save(`relatorio-${mesNome}-${r.ano || ''}.pdf`)
    } catch (err: any) {
      alert('Erro ao gerar PDF: ' + err.message)
    }
  }

  if (loading) {
    return (
      <AuthenticatedLayout>
        <div className="flex min-h-screen items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
        </div>
      </AuthenticatedLayout>
    )
  }

  if (!relatorio) return null

  const totalHoras = relatorio.atividades.reduce((s, a) => s + horasToDecimal(a.horas), 0)
  const totalValor = totalHoras * relatorio.valorPorHora

  return (
    <AuthenticatedLayout>
      <div className="flex md:flex">
        <Sidebar />
        <main className="min-h-screen flex-1 overflow-auto p-4 md:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 no-print">
            <h1 className="text-2xl font-bold">
              {meses[relatorio.mes - 1]} / {relatorio.ano}
            </h1>
            <div className="flex flex-wrap gap-2">
              <button onClick={handleSalvar} disabled={salvando} className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50">
                <FiSave /> {salvando ? 'Salvando...' : 'Salvar'}
              </button>
              <button onClick={() => setMostrarPreview(!mostrarPreview)} className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
                <FiEye /> {mostrarPreview ? 'Editar' : 'Prévia'}
              </button>
              <button onClick={handleDownloadPDF} className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
                <FiDownload /> PDF
              </button>
              <button onClick={handleImprimir} className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
                <FiPrinter /> Imprimir
              </button>
              <button onClick={handleDuplicar} className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
                <FiCopy /> Duplicar
              </button>
              <button onClick={handleExcluir} className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50">
                <FiTrash2 /> Excluir
              </button>
            </div>
          </div>

          {mostrarPreview ? (
            <DocumentoPreview relatorio={relatorio} config={config} previewRef={previewRef} />
          ) : (
            <div className="space-y-6">
              <section className="rounded-xl bg-white p-6 shadow">
                <h2 className="mb-4 text-lg font-semibold">Dados do Relatório</h2>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-sm font-medium">Empresa</label>
                    <select value={relatorio.empresa} onChange={(e) => updateRelatorio({ empresa: e.target.value as Empresa })} className="w-full rounded-lg border p-2.5 text-sm outline-none focus:border-blue-500">
                      {EMPRESAS.map((emp) => <option key={emp} value={emp}>{NOME_EMPRESA[emp]}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium">Responsável</label>
                    <input value={relatorio.responsavel} onChange={(e) => updateRelatorio({ responsavel: e.target.value })} className="w-full rounded-lg border p-2.5 text-sm outline-none focus:border-blue-500" />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium">CNPJ</label>
                    <input value={relatorio.cnpj} onChange={(e) => updateRelatorio({ cnpj: e.target.value })} className="w-full rounded-lg border p-2.5 text-sm outline-none focus:border-blue-500" />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium">Nº Empenho</label>
                    <input value={relatorio.numeroEmpenho} onChange={(e) => updateRelatorio({ numeroEmpenho: e.target.value })} className="w-full rounded-lg border p-2.5 text-sm outline-none focus:border-blue-500" />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium">Mês</label>
                    <select value={relatorio.mes} onChange={(e) => updateRelatorio({ mes: Number(e.target.value) })} className="w-full rounded-lg border p-2.5 text-sm outline-none focus:border-blue-500">
                      {meses.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium">Ano</label>
                    <input type="number" value={relatorio.ano} onChange={(e) => updateRelatorio({ ano: Number(e.target.value) })} className="w-full rounded-lg border p-2.5 text-sm outline-none focus:border-blue-500" />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium">Valor por Hora (R$)</label>
                    <input type="number" step="0.01" value={relatorio.valorPorHora} onChange={(e) => updateRelatorio({ valorPorHora: Number(e.target.value) })} className="w-full rounded-lg border p-2.5 text-sm outline-none focus:border-blue-500" />
                  </div>
                </div>
                <div className="mt-4">
                  <label className="flex items-center gap-3">
                    <span className="text-sm font-medium">Status:</span>
                    <button
                      onClick={() => updateRelatorio({ status: relatorio.status === 'Finalizado' ? 'Em andamento' : 'Finalizado' })}
                      className={`rounded-full px-4 py-1.5 text-sm font-medium ${relatorio.status === 'Finalizado' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}
                    >
                      {relatorio.status}
                    </button>
                  </label>
                </div>
              </section>

              <section className="rounded-xl bg-white p-6 shadow">
                <h2 className="mb-4 text-lg font-semibold">Personalização</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-medium">Título do Relatório</label>
                    <input value={relatorio.tituloRelatorio || ''} onChange={(e) => updateRelatorio({ tituloRelatorio: e.target.value })} placeholder={config?.tituloRelatorio || 'CRONOGRAMA DE ATIVIDADES'} className="w-full rounded-lg border p-2.5 text-sm outline-none focus:border-blue-500" />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium">URL da Logo</label>
                    <input value={relatorio.logoUrl || ''} onChange={(e) => updateRelatorio({ logoUrl: e.target.value })} placeholder="https://..." className="w-full rounded-lg border p-2.5 text-sm outline-none focus:border-blue-500" />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium">Legenda Assinatura 2</label>
                    <input value={relatorio.legendaAssinatura2 || ''} onChange={(e) => updateRelatorio({ legendaAssinatura2: e.target.value })} placeholder={config?.legendaAssinatura2 || 'Assinatura do Responsável'} className="w-full rounded-lg border p-2.5 text-sm outline-none focus:border-blue-500" />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium">Legenda Assinatura 3</label>
                    <input value={relatorio.legendaAssinatura3 || ''} onChange={(e) => updateRelatorio({ legendaAssinatura3: e.target.value })} placeholder={config?.legendaAssinatura3 || 'Assinatura do Coordenador'} className="w-full rounded-lg border p-2.5 text-sm outline-none focus:border-blue-500" />
                  </div>
                </div>
              </section>

              <section className="rounded-xl bg-white p-6 shadow">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-lg font-semibold">Atividades</h2>
                  <button onClick={addAtividade} className="flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700">
                    <FiPlus size={14} /> Adicionar
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b text-left text-gray-500">
                        <th className="pb-2 pr-4 font-medium">Data</th>
                        <th className="pb-2 pr-4 font-medium">Descrição</th>
                        <th className="pb-2 pr-4 font-medium">Horas</th>
                        <th className="pb-2 w-10" />
                      </tr>
                    </thead>
                    <tbody>
                      {relatorio.atividades.map((atv) => (
                        <tr key={atv.id} className="border-b last:border-0">
                          <td className="py-2 pr-4">
                            <input type="date" value={atv.data} onChange={(e) => updateAtividade(atv.id, { data: e.target.value })} className="w-full rounded border p-1.5 text-sm outline-none focus:border-blue-500" />
                          </td>
                          <td className="py-2 pr-4">
                            <input value={atv.descricao} onChange={(e) => updateAtividade(atv.id, { descricao: e.target.value })} className="w-full rounded border p-1.5 text-sm outline-none focus:border-blue-500" />
                          </td>
                          <td className="py-2 pr-4">
                            <input type="time" value={atv.horas} onChange={(e) => updateAtividade(atv.id, { horas: e.target.value })} className="w-24 rounded border p-1.5 text-sm outline-none focus:border-blue-500" />
                          </td>
                          <td className="py-2">
                            <button onClick={() => removeAtividade(atv.id)} className="rounded p-1.5 text-red-500 hover:bg-red-50">
                              <FiX size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="mt-4 border-t pt-4 text-right text-sm font-semibold">
                  Total: {totalHoras}h | R$ {totalValor.toFixed(2)}
                </div>
              </section>

              <section className="rounded-xl bg-white p-6 shadow">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-lg font-semibold">Assinaturas</h2>
                  <button onClick={addAssinatura} className="flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700">
                    <FiPlus size={14} /> Adicionar
                  </button>
                </div>
                <div className="space-y-3">
                  {relatorio.assinaturas.map((ass, idx) => (
                    <div key={ass.id} className="flex items-start gap-3 rounded-lg border p-3">
                      <div className="flex flex-col gap-1 pt-1">
                        <button onClick={() => moveAssinatura(ass.id, 'up')} disabled={idx === 0} className="rounded p-0.5 text-gray-400 hover:text-gray-600 disabled:opacity-30">
                          <FiArrowUp size={14} />
                        </button>
                        <button onClick={() => moveAssinatura(ass.id, 'down')} disabled={idx === relatorio.assinaturas.length - 1} className="rounded p-0.5 text-gray-400 hover:text-gray-600 disabled:opacity-30">
                          <FiArrowDown size={14} />
                        </button>
                      </div>
                      <div className="flex-1 grid gap-2 sm:grid-cols-2">
                        <input value={ass.nome} onChange={(e) => updateAssinatura(ass.id, { nome: e.target.value })} placeholder="Nome" className="rounded-lg border p-2.5 text-sm outline-none focus:border-blue-500" />
                        <input value={ass.cargo} onChange={(e) => updateAssinatura(ass.id, { cargo: e.target.value })} placeholder="Cargo / Legenda" className="rounded-lg border p-2.5 text-sm outline-none focus:border-blue-500" />
                      </div>
                      <button onClick={() => removeAssinatura(ass.id)} className="rounded p-1.5 text-red-500 hover:bg-red-50">
                        <FiX size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}
        </main>
      </div>
    </AuthenticatedLayout>
  )
}

function DocumentoPreview({ relatorio, config, previewRef }: { relatorio: Relatorio; config: any; previewRef: React.RefObject<HTMLDivElement | null> }) {
  const totalHoras = relatorio.atividades.reduce((s, a) => s + horasToDecimal(a.horas), 0)
  const totalValor = totalHoras * relatorio.valorPorHora
  const meses = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']
  const titulo = relatorio.tituloRelatorio || config?.tituloRelatorio || 'CRONOGRAMA DE ATIVIDADES'
  const logoUrl = relatorio.logoUrl || obterLogoUrl(config, relatorio.empresa)

  function formatDate(dateStr: string) {
    if (!dateStr) return ''
    const [y, m, d] = dateStr.split('-')
    return `${d}/${m}/${y}`
  }

  const linhasVazias = Math.max(15 - relatorio.atividades.length, 0)
  const mesAbrev = meses[relatorio.mes - 1].toUpperCase()

  return (
    <div ref={previewRef} className="mx-auto max-w-[210mm] rounded-xl bg-white p-10 shadow" style={{ fontFamily: 'Times New Roman, serif' }}>
      <div className="mb-6 flex items-center gap-4">
        {logoUrl && (
          <div className="shrink-0">
            <img src={logoUrl} alt="Logo" className="max-h-36 object-contain" />
          </div>
        )}
        <div className="flex-1 text-center">
          <h1 className="text-base font-bold uppercase">{titulo}</h1>
      <p className="text-sm font-bold">{NOME_EMPRESA[relatorio.empresa]}</p>
      <p className="mt-1 text-sm font-bold">{relatorio.responsavel || ' '}</p>
      {relatorio.numeroEmpenho && <p className="text-sm font-bold">Nº do Empenho: {relatorio.numeroEmpenho}</p>}
      <p className="text-sm font-bold">CNPJ: {relatorio.cnpj || ' '}</p>
      <p className="text-sm font-bold">{mesAbrev} - {relatorio.ano}</p>
        </div>
      </div>

      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>
            <th className="w-24 border border-black px-2 py-1 text-center font-bold">Data</th>
            <th className="border border-black px-2 py-1 text-center font-bold">Descrição da atividade</th>
            <th className="w-20 border border-black px-2 py-1 text-center font-bold">Horas</th>
          </tr>
        </thead>
        <tbody>
          {relatorio.atividades.map((atv) => (
            <tr key={atv.id}>
              <td className="border border-black px-2 py-3 text-center">{formatDate(atv.data)}</td>
              <td className="border border-black px-2 py-3">{atv.descricao}</td>
              <td className="border border-black px-2 py-3 text-center">{atv.horas}</td>
            </tr>
          ))}
          {Array.from({ length: linhasVazias }).map((_, i) => (
            <tr key={`vazia-${i}`}>
              <td className="border border-black px-2 py-3">&nbsp;</td>
              <td className="border border-black px-2 py-3">&nbsp;</td>
              <td className="border border-black px-2 py-3">&nbsp;</td>
            </tr>
          ))}
        </tbody>
      </table>

      <table className="mt-2 w-1/2 border-collapse text-sm">
        <tbody>
          <tr>
            <td className="border border-black bg-gray-100 px-2 py-1 font-bold">Total de horas</td>
            <td className="w-20 border border-black px-2 py-1 text-center">{totalHoras} horas</td>
          </tr>
          <tr>
            <td className="border border-black bg-gray-100 px-2 py-1 font-bold">Valor hora</td>
            <td className="border border-black px-2 py-1 text-center">R$ {relatorio.valorPorHora.toFixed(2)}</td>
          </tr>
          <tr>
            <td className="border border-black bg-gray-100 px-2 py-1 font-bold">Valor total</td>
            <td className="border border-black px-2 py-1 text-center">R$ {totalValor.toFixed(2)}</td>
          </tr>
        </tbody>
      </table>

      <div className="mt-16 space-y-12">
        {relatorio.assinaturas.slice(0, 3).map((ass, idx) => (
          <div key={ass.id} className="text-center">
            <div className="mx-auto w-1/2 border-b border-black pb-8" />
            <p className="text-sm">{ass.cargo || (idx === 0 ? 'CNPJ' : idx === 1 ? (relatorio.legendaAssinatura2 || config?.legendaAssinatura2 || 'Coordenador Responsável') : (relatorio.legendaAssinatura3 || config?.legendaAssinatura3 || 'Secretário'))}</p>
            <p className="text-xs text-gray-700">{ass.nome}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
