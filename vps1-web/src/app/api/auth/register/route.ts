import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function POST(req: Request) {
  const { name, email, password } = await req.json().catch(() => ({}))

  if (!name?.trim() || !email?.trim() || !password)
    return NextResponse.json({ error: 'Semua field wajib diisi' }, { status: 400 })

  if (password.length < 8)
    return NextResponse.json({ error: 'Password minimal 8 karakter' }, { status: 400 })

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing)
    return NextResponse.json({ error: 'Email sudah terdaftar' }, { status: 400 })

  const hashed = await bcrypt.hash(password, 12)
  await prisma.user.create({ data: { name: name.trim(), email, password: hashed } })

  return NextResponse.json({ success: true })
}
