'use client'

import { useState } from 'react'

type Contact = {
  id: string
  hubspot_id: string | null
  email: string
  first_name: string | null
  last_name: string | null
  company: string | null
  title: string | null
  phone: string | null
  last_synced_at: string | null
  created_at: string
}

function formatDate(iso: string | null) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function fullName(contact: Contact) {
  const name = [contact.first_name, contact.last_name].filter(Boolean).join(' ')
  return name || '—'
}

export function ContactsTable({ initialContacts }: { initialContacts: Contact[] }) {
  const [contacts, setContacts] = useState<Contact[]>(initialContacts)
  const [syncing, setSyncing] = useState(false)
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const [search, setSearch] = useState('')

  async function handleSync() {
    setSyncing(true)
    setNotice(null)
    try {
      const res = await fetch('/api/hubspot/sync', { method: 'POST' })
      const data = await res.json()
      if (res.ok) {
        setNotice({ type: 'success', message: `Synced ${data.synced} contacts from HubSpot` })
        const refreshed = await fetch('/api/contacts').then((r) => r.json())
        setContacts(refreshed)
      } else {
        setNotice({ type: 'error', message: `Sync failed: ${data.error}` })
      }
    } catch {
      setNotice({ type: 'error', message: 'Sync failed — check your network and HubSpot token' })
    } finally {
      setSyncing(false)
    }
  }

  const filtered = contacts.filter((c) => {
    if (!search) return true
    const q = search.toLowerCase()
    return (
      c.email.toLowerCase().includes(q) ||
      fullName(c).toLowerCase().includes(q) ||
      (c.company ?? '').toLowerCase().includes(q)
    )
  })

  return (
    <div>
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-3 flex-1">
          <input
            type="text"
            placeholder="Search by name, email, or company…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-72 px-3 py-1.5 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          />
          <span className="text-sm text-gray-500">
            {filtered.length} {filtered.length === 1 ? 'contact' : 'contacts'}
          </span>
        </div>
        <button
          onClick={handleSync}
          disabled={syncing}
          className="flex items-center gap-2 px-4 py-1.5 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {syncing ? (
            <>
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 100 16v-4l-3 3 3 3v-4a8 8 0 01-8-8z" />
              </svg>
              Syncing…
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Sync from HubSpot
            </>
          )}
        </button>
      </div>

      {/* Notice banner */}
      {notice && (
        <div className={`mb-4 px-4 py-2.5 rounded-md text-sm ${
          notice.type === 'success'
            ? 'bg-green-50 text-green-700 border border-green-200'
            : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {notice.message}
        </div>
      )}

      {/* Empty state */}
      {contacts.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-gray-200 rounded-lg bg-white">
          <svg className="w-10 h-10 text-gray-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2h5M12 12a4 4 0 100-8 4 4 0 000 8z" />
          </svg>
          <p className="text-gray-500 font-medium">No contacts yet</p>
          <p className="text-gray-400 text-sm mt-1">Click &ldquo;Sync from HubSpot&rdquo; to import your contacts</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-400 text-sm">
          No contacts match &ldquo;{search}&rdquo;
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Company</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Synced</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((contact) => (
                <tr key={contact.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <span className="font-medium text-gray-900">{fullName(contact)}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{contact.email}</td>
                  <td className="px-4 py-3 text-gray-600">{contact.company ?? '—'}</td>
                  <td className="px-4 py-3 text-gray-500">{contact.title ?? '—'}</td>
                  <td className="px-4 py-3 text-gray-400 text-xs">{formatDate(contact.last_synced_at)}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      disabled
                      title="Coming in Step 2"
                      className="text-xs text-blue-500 hover:text-blue-700 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Add to sequence
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
