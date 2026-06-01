import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  setDoc,
} from 'firebase/firestore'
import { db } from './firebase'
import type { Relatorio, Configuracoes, Atividade, Assinatura } from './types'

function generateId(): string {
  return crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export async function listarRelatorios(userId: string): Promise<Relatorio[]> {
  if (!db) throw new Error('Firestore indisponível')
  const q = query(collection(db, 'relatorios'), where('userId', '==', userId))
  const snapshot = await getDocs(q)
  const lista = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Relatorio))
  return lista.sort((a, b) => b.ano - a.ano || b.mes - a.mes)
}

export async function criarRelatorio(
  userId: string,
  dados: {
    responsavel: string
    cnpj: string
    mes: number
    ano: number
    valorPorHora: number
    numeroEmpenho: string
  }
): Promise<string> {
  if (!db) throw new Error('Firestore indisponível')
  const ref = await addDoc(collection(db, 'relatorios'), {
    userId,
    ...dados,
    status: 'Em andamento',
    atividades: [],
    assinaturas: [
      { id: generateId(), nome: '', cargo: '' },
      { id: generateId(), nome: '', cargo: '' },
      { id: generateId(), nome: '', cargo: '' },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  })
  return ref.id
}

export async function getRelatorio(id: string): Promise<Relatorio | null> {
  if (!db) throw new Error('Firestore indisponível')
  const ref = doc(db, 'relatorios', id)
  const snap = await getDoc(ref)
  if (!snap.exists()) return null
  return { id: snap.id, ...snap.data() } as Relatorio
}

export async function salvarRelatorio(
  id: string,
  data: Partial<{
    responsavel: string
    cnpj: string
    mes: number
    ano: number
    valorPorHora: number
    numeroEmpenho: string
    status: 'Em andamento' | 'Finalizado'
    atividades: Atividade[]
    assinaturas: Assinatura[]
  }>
) {
  if (!db) throw new Error('Firestore indisponível')
  const ref = doc(db, 'relatorios', id)
  await updateDoc(ref, { ...data, updatedAt: new Date().toISOString() })
}

export async function duplicarRelatorio(relatorio: Relatorio): Promise<string> {
  const { id, createdAt, updatedAt, ...dados } = relatorio
  const novoId = await criarRelatorio(relatorio.userId, {
    responsavel: dados.responsavel,
    cnpj: dados.cnpj,
    mes: dados.mes,
    ano: dados.ano,
    valorPorHora: dados.valorPorHora,
    numeroEmpenho: dados.numeroEmpenho,
  })
  if (!db) throw new Error('Firestore indisponível')
  await updateDoc(doc(db, 'relatorios', novoId), {
    atividades: dados.atividades.map((a: Atividade) => ({ ...a, id: generateId() })),
    assinaturas: dados.assinaturas.map((a: Assinatura) => ({ ...a, id: generateId() })),
  })
  return novoId
}

export async function excluirRelatorio(id: string) {
  if (!db) throw new Error('Firestore indisponível')
  await deleteDoc(doc(db, 'relatorios', id))
}

export async function getConfiguracoes(userId: string): Promise<Configuracoes | null> {
  if (!db) throw new Error('Firestore indisponível')
  const ref = doc(db, 'configuracoes', userId)
  const snap = await getDoc(ref)
  if (!snap.exists()) return null
  return { userId: snap.id, ...snap.data() } as Configuracoes
}

export async function salvarConfiguracoes(userId: string, data: Partial<Configuracoes>) {
  if (!db) throw new Error('Firestore indisponível')
  await setDoc(doc(db, 'configuracoes', userId), data, { merge: true })
}
