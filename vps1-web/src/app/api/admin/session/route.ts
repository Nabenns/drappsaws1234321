import { NextResponse } from 'next/server'
import { auth } from '@/auth'

const VPS2 = process.env.VPS2_URL!
const SECRET = process.env.VPS2_ADMIN_SECRET!

async function requireAdmin() {
  const session = await auth()
  if (!session || session.user?.role !== 'ADMIN')
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  return null
}

export async function GET() {
  const deny = await requireAdmin()
  if (deny) return deny

  const res = await fetch(`${VPS2}/api/admin/session/status`, {
    headers: { 'X-Admin-Secret': SECRET },
    cache: 'no-store',
  })
  const data = await res.json()
  return NextResponse.json(data, { status: res.status })
}

export async function POST(req: Request) {
  const deny = await requireAdmin()
  if (deny) return deny

  const body = await req.json()
  const res = await fetch(`${VPS2}/api/admin/session`, {
    method: 'POST',
    headers: { 'X-Admin-Secret': SECRET, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await res.json()
  return NextResponse.json(data, { status: res.status })
}
