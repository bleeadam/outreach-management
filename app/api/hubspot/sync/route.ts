import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'

type HubSpotContact = {
  id: string
  properties: {
    email?: string
    firstname?: string
    lastname?: string
    company?: string
    jobtitle?: string
    phone?: string
  }
}

export async function POST() {
  if (!process.env.HUBSPOT_ACCESS_TOKEN) {
    return NextResponse.json({ error: 'HUBSPOT_ACCESS_TOKEN not configured' }, { status: 500 })
  }

  const supabase = createAdminClient()
  const allContacts: HubSpotContact[] = []
  let after: string | undefined

  // Paginate through all HubSpot contacts
  do {
    const url = new URL('https://api.hubapi.com/crm/v3/objects/contacts')
    url.searchParams.set('limit', '100')
    url.searchParams.set('properties', 'email,firstname,lastname,company,jobtitle,phone')
    if (after) url.searchParams.set('after', after)

    const res = await fetch(url.toString(), {
      headers: { Authorization: `Bearer ${process.env.HUBSPOT_ACCESS_TOKEN}` },
    })

    if (!res.ok) {
      const error = await res.text()
      return NextResponse.json({ error }, { status: res.status })
    }

    const data = await res.json()
    allContacts.push(...data.results)
    after = data.paging?.next?.after
  } while (after)

  const contacts = allContacts
    .filter((c) => c.properties.email)
    .map((c) => ({
      hubspot_id: c.id,
      email: c.properties.email!,
      first_name: c.properties.firstname ?? null,
      last_name: c.properties.lastname ?? null,
      company: c.properties.company ?? null,
      title: c.properties.jobtitle ?? null,
      phone: c.properties.phone ?? null,
      last_synced_at: new Date().toISOString(),
    }))

  const { error } = await supabase
    .from('contacts')
    .upsert(contacts, { onConflict: 'hubspot_id' })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ synced: contacts.length })
}
