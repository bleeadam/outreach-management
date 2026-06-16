import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'

type PersonRow = {
  email: string
  first_name?: string
  last_name?: string
  company?: string
  title?: string
  phone?: string
}

export async function POST(request: Request) {
  const supabase = createAdminClient()
  const { contacts }: { contacts: PersonRow[] } = await request.json()

  const rows = contacts
    .filter((c) => c.email?.includes('@'))
    .map((c) => ({
      email: c.email.toLowerCase().trim(),
      first_name: c.first_name || null,
      last_name: c.last_name || null,
      company: c.company || null,
      title: c.title || null,
      phone: c.phone || null,
    }))

  const { error } = await supabase
    .from('contacts')
    .upsert(rows, { onConflict: 'email' })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ imported: rows.length })
}
