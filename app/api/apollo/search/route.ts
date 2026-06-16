import { NextResponse } from 'next/server'

const TITLE_GROUPS = {
  compliance: [
    'Chief Compliance Officer',
    'Chief Risk Officer',
    'VP Compliance',
    'VP Risk and Compliance',
    'SVP Compliance',
    'Director of Compliance',
    'Head of Compliance',
    'Compliance Officer',
    'Compliance Manager',
    'Chief Risk and Compliance Officer',
  ],
  marketing: [
    'Chief Marketing Officer',
    'CMO',
    'VP Marketing',
    'Vice President of Marketing',
    'SVP Marketing',
    'Director of Marketing',
    'Head of Marketing',
    'Senior Director of Marketing',
    'VP of Brand',
    'Director of Brand Marketing',
  ],
  marketing_compliance: [
    'Marketing Compliance Officer',
    'VP Marketing Compliance',
    'Director of Marketing Compliance',
    'Head of Marketing Compliance',
    'Marketing Compliance Manager',
    'Chief Marketing Compliance Officer',
    'Advertising Compliance Officer',
    'Regulatory Marketing Manager',
    'Marketing Legal Compliance',
    'Digital Marketing Compliance',
  ],
}

export async function POST(request: Request) {
  const { domain, groups } = await request.json()

  if (!process.env.APOLLO_API_KEY) {
    return NextResponse.json({ error: 'APOLLO_API_KEY not configured' }, { status: 500 })
  }

  const titles = (groups as (keyof typeof TITLE_GROUPS)[]).flatMap(
    (g) => TITLE_GROUPS[g] ?? []
  )

  const res = await fetch('https://api.apollo.io/api/v1/mixed_people/search', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.APOLLO_API_KEY,
    },
    body: JSON.stringify({
      organization_domains: [domain],
      person_titles: titles,
      per_page: 25,
      page: 1,
    }),
  })

  if (!res.ok) {
    const error = await res.text()
    return NextResponse.json({ error }, { status: res.status })
  }

  const data = await res.json()
  return NextResponse.json({ people: data.people ?? [] })
}
