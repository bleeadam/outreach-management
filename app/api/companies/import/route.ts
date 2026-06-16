import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'

type CompanyRow = {
  name: string
  domain?: string
  industry?: string
  location?: string
}

export async function POST(request: Request) {
  const supabase = createAdminClient()
  const { companies }: { companies: CompanyRow[] } = await request.json()

  if (!companies?.length) {
    return NextResponse.json({ error: 'No companies provided' }, { status: 400 })
  }

  const rows = companies
    .filter((c) => c.name?.trim())
    .map((c) => ({
      name: c.name.trim(),
      domain: c.domain?.trim().replace(/^https?:\/\//, '').replace(/\/$/, '') || null,
      industry: c.industry?.trim() || null,
      location: c.location?.trim() || null,
    }))

  const { error } = await supabase.from('companies').insert(rows)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ imported: rows.length })
}
