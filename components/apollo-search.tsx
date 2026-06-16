'use client'

import { useState } from 'react'

const TITLE_GROUPS = {
  compliance: {
    label: 'Compliance',
    titles: [
      'Chief Compliance Officer', 'Chief Risk Officer',
      'VP Compliance', 'VP Risk and Compliance', 'SVP Compliance',
      'Director of Compliance', 'Head of Compliance',
      'Compliance Officer', 'Compliance Manager',
      'Chief Risk and Compliance Officer',
    ],
  },
  marketing: {
    label: 'Marketing',
    titles: [
      'Chief Marketing Officer', 'CMO',
      'VP Marketing', 'Vice President of Marketing', 'SVP Marketing',
      'Director of Marketing', 'Head of Marketing',
      'Senior Director of Marketing', 'VP of Brand',
    ],
  },
  marketing_compliance: {
    label: 'Marketing Compliance',
    titles: [
      'Marketing Compliance Officer',
      'VP Marketing Compliance', 'Director of Marketing Compliance',
      'Head of Marketing Compliance', 'Marketing Compliance Manager',
      'Chief Marketing Compliance Officer', 'Advertising Compliance Officer',
      'Regulatory Marketing Manager', 'Digital Marketing Compliance',
    ],
  },
} as const

type GroupKey = keyof typeof TITLE_GROUPS

type Person = {
  id: string
  first_name: string
  last_name: string
  email: string | null
  title: string | null
  organization_name: string | null
  linkedin_url: string | null
}

type Company = {
  id: string
  name: string
  domain: string | null
}

export function ApolloSearch({ company }: { company: Company }) {
  const [selectedGroups, setSelectedGroups] = useState<Set<GroupKey>>(
    new Set(['compliance', 'marketing_compliance'])
  )
  const [searching, setSearching] = useState(false)
  const [people, setPeople] = useState<Person[]>([])
  const [selectedPeople, setSelectedPeople] = useState<Set<string>>(new Set())
  const [importing, setImporting] = useState(false)
  const [searched, setSearched] = useState(false)
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  function toggleGroup(g: GroupKey) {
    setSelectedGroups((prev) => {
      const next = new Set(prev)
      next.has(g) ? next.delete(g) : next.add(g)
      return next
    })
  }

  function togglePerson(id: string) {
    setSelectedPeople((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  async function handleSearch() {
    if (!company.domain) {
      setNotice({ type: 'error', message: 'This company has no domain — go back and add one to enable Apollo search.' })
      return
    }
    setSearching(true)
    setNotice(null)
    setPeople([])
    setSelectedPeople(new Set())

    try {
      const res = await fetch('/api/apollo/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain: company.domain, groups: [...selectedGroups] }),
      })
      const data = await res.json()

      if (res.ok) {
        setPeople(data.people ?? [])
        setSearched(true)
        // Auto-select everyone with a real email
        setSelectedPeople(
          new Set(data.people.filter((p: Person) => p.email?.includes('@')).map((p: Person) => p.id))
        )
      } else {
        setNotice({ type: 'error', message: `Search failed: ${data.error}` })
      }
    } catch {
      setNotice({ type: 'error', message: 'Search failed — check your Apollo API key.' })
    } finally {
      setSearching(false)
    }
  }

  async function handleImport() {
    const toImport = people.filter((p) => selectedPeople.has(p.id) && p.email?.includes('@'))
    if (!toImport.length) {
      setNotice({ type: 'error', message: 'No contacts with emails selected.' })
      return
    }
    setImporting(true)
    setNotice(null)

    try {
      const res = await fetch('/api/contacts/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contacts: toImport.map((p) => ({
            email: p.email,
            first_name: p.first_name,
            last_name: p.last_name,
            company: p.organization_name ?? company.name,
            title: p.title,
          })),
        }),
      })
      const data = await res.json()

      if (res.ok) {
        setNotice({
          type: 'success',
          message: `${data.imported} contacts imported — head to Contacts to enroll them in a sequence.`,
        })
        setSelectedPeople(new Set())
      } else {
        setNotice({ type: 'error', message: `Import failed: ${data.error}` })
      }
    } catch {
      setNotice({ type: 'error', message: 'Import failed.' })
    } finally {
      setImporting(false)
    }
  }

  const withEmails = people.filter((p) => p.email?.includes('@'))
  const withoutEmails = people.filter((p) => !p.email?.includes('@'))

  return (
    <div className="space-y-6">
      {/* Group selector */}
      <div>
        <p className="text-sm font-medium text-gray-700 mb-3">Target roles:</p>
        <div className="flex flex-wrap gap-3">
          {(Object.entries(TITLE_GROUPS) as [GroupKey, { label: string; titles: readonly string[] }][]).map(
            ([key, group]) => {
              const active = selectedGroups.has(key)
              return (
                <button
                  key={key}
                  onClick={() => toggleGroup(key)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium border-2 transition-colors ${
                    active
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'bg-white border-gray-200 text-gray-600 hover:border-blue-300'
                  }`}
                >
                  {active && (
                    <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                  {group.label}
                  <span className={`text-xs ${active ? 'text-blue-200' : 'text-gray-400'}`}>
                    {group.titles.length} titles
                  </span>
                </button>
              )
            }
          )}
        </div>
      </div>

      {!company.domain && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 text-sm px-4 py-3 rounded-md">
          No domain set for this company. Go back and add a domain (e.g. <code className="font-mono">fidelity.com</code>) to enable Apollo search.
        </div>
      )}

      <button
        onClick={handleSearch}
        disabled={searching || selectedGroups.size === 0 || !company.domain}
        className="flex items-center gap-2 px-5 py-2 bg-gray-900 text-white text-sm font-medium rounded-md hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {searching ? (
          <>
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 100 16v-4l-3 3 3 3v-4a8 8 0 01-8-8z" />
            </svg>
            Searching Apollo…
          </>
        ) : (
          <>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            Search Apollo
          </>
        )}
      </button>

      {notice && (
        <div className={`px-4 py-2.5 rounded-md text-sm ${
          notice.type === 'success'
            ? 'bg-green-50 text-green-700 border border-green-200'
            : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {notice.message}
        </div>
      )}

      {searched && people.length === 0 && (
        <div className="text-center py-10 text-gray-400 text-sm border border-dashed border-gray-200 rounded-lg">
          No contacts found for these roles at <strong>{company.domain}</strong>
        </div>
      )}

      {people.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm text-gray-600">
              <strong>{people.length}</strong> contacts found
              {withoutEmails.length > 0 && (
                <span className="text-gray-400 ml-1">
                  · {withoutEmails.length} need Apollo email credits
                </span>
              )}
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSelectedPeople(new Set(withEmails.map((p) => p.id)))}
                className="text-xs text-blue-600 hover:text-blue-800"
              >
                Select all with email ({withEmails.length})
              </button>
              <button
                onClick={handleImport}
                disabled={importing || selectedPeople.size === 0}
                className="px-4 py-1.5 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {importing ? 'Importing…' : `Import ${selectedPeople.size} selected`}
              </button>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="w-10 px-4 py-3"></th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {people.map((person) => {
                  const hasEmail = !!person.email?.includes('@')
                  const selected = selectedPeople.has(person.id)
                  return (
                    <tr
                      key={person.id}
                      onClick={() => hasEmail && togglePerson(person.id)}
                      className={`transition-colors ${
                        hasEmail ? 'cursor-pointer hover:bg-gray-50' : 'opacity-40'
                      } ${selected ? 'bg-blue-50 hover:bg-blue-50' : ''}`}
                    >
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selected}
                          disabled={!hasEmail}
                          onChange={() => {}}
                          className="rounded accent-blue-600"
                        />
                      </td>
                      <td className="px-4 py-3 font-medium text-gray-900">
                        {person.first_name} {person.last_name}
                      </td>
                      <td className="px-4 py-3 text-gray-600">{person.title ?? '—'}</td>
                      <td className="px-4 py-3">
                        {hasEmail ? (
                          <span className="text-gray-800">{person.email}</span>
                        ) : (
                          <span className="text-gray-400 italic text-xs">No email credit</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
