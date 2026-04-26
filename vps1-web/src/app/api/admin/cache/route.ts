import { NextResponse } from 'next/server'
import { auth } from '@/auth'

const VPS2 = process.env.VPS2_URL!
const SECRET = process.env.VPS2_ADMIN_SECRET!

export async function DELETE(req: Request) {
  const session = await auth()
  if (!session || session.user?.role !== 'ADMIN')
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { searchParams } = new URL(req.url)
  const pattern = searchParams.get('pattern') ?? 'content'

  const res = await fetch(`${VPS2}/api/admin/cache?pattern=${pattern}`, {
    method: 'DELETE',
    headers: { 'X-Admin-Secret': SECRET },
  })
  const data = await res.json()
  return NextResponse.json(data, { status: res.status })
}
