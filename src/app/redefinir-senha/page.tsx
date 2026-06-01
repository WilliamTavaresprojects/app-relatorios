'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'

export default function RedefinirSenhaPage() {
  const [email, setEmail] = useState('')
  const [enviado, setEnviado] = useState(false)
  const [erro, setErro] = useState('')
  const { redefinirSenha } = useAuth()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErro('')
    try {
      await redefinirSenha(email)
      setEnviado(true)
    } catch (err: any) {
      setErro(err.message)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-lg">
        <h1 className="mb-6 text-center text-2xl font-bold text-blue-600">Redefinir Senha</h1>
        {enviado ? (
          <div className="text-center">
            <p className="mb-4 text-green-600">E-mail de redefinição enviado!</p>
            <Link href="/login" className="text-blue-600 hover:underline">Voltar ao login</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium">E-mail</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border p-3 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                required
              />
            </div>
            {erro && <p className="text-sm text-red-600">{erro}</p>}
            <button
              type="submit"
              className="w-full rounded-lg bg-blue-600 p-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Enviar
            </button>
            <p className="text-center text-sm">
              <Link href="/login" className="text-blue-600 hover:underline">Voltar ao login</Link>
            </p>
          </form>
        )}
      </div>
    </div>
  )
}
