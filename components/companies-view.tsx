'use client'

import { useState, useRef } from 'react'
import Link from 'next/link'

type Company = {
  id: string
  name: string
  domain: string | null
  industry: string | null
  location: string | null
  created_at: string
}

function parseCSV(text: string): Record<string, string>[] {
  const lines = text.trim().split(/\r?\n/).filter(Boolean)
  if (lines.length < 2) return []

  const headers = lines[0].split(',').map((h) => h.trim().replace(/^"|"$/g, '').toLowerCase())

  return lines.slice(1).map((line) => {
    const values: string[] = []
    let current = ''
    let inQuotes = false
    for (const char of line) {
      if (char === '"') { inQuotes = !inQuotes }
      else if (char === ',' && !inQuotes) { values.push(current.trim()); current = '' }
      else { current += char }
    }
    values.push(current.trim())
    return Object.fromEntries(
      headers.map((h, i) => [h, (values[i] ?? '').replace(/^"|"$/g, '')])
    )
  })
}

function mapRow(row: Record<string, string>) {
  const get = (...keys: string[]) => keys.map((k) => row[k]).find((v) => v) ?? ''
  return {
    name: get('company name', 'company', 'account name', 'organization name', 'name'),
    domain: get('domain', 'website', 'web', 'url', 'website url'),
    industry: get('industry', 'sector', 'vertical'),
    location: get('location', 'city', 'hq location', 'headquarters', 'country'),
  }
}

export function CompaniesView({ initialCompanies }: { initialCompanies: Company[] }) {
  const [companies, setCompanies] = useState<Company[]>(initialCompanies)
  const [uploading, setUploading] = useState(false)
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  async function handleFile(file: File) {
    setUploading(true)
    setNotice(null)
    try {
      const text = await file.text()
      const rows = parseCSV(text).map(mapRow).filter((r) => r.name)

      if (rows.length === 0) {
        setNotice({ type: 'error', message: 'No companies found — check your CSV has a "Company Name" column.' })
        return
      }

      const res = await fetch('/api/companies/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ companies: rows }),
      })
      const data = await res.json()

      if (res.ok) {
        setNotice({ type: 'success', message: `Imported ${data.imported} companies` })
        const refreshed = await fetch('/api/companies').then((r) => r.json())
        setCompanies(refreshed)
      } else {
        setNotice({ type: 'error', message: `Import failed: ${data.error}` })
      }
    } catch {
      setNotice({ type: 'error', message: 'Failed to read CSV' })
    } finally {
      setUploading(false)
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm text-gray-500">{companies.length} companies</span>
        <div>
          <input
            ref={fileRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) handleFile(file)
              e.target.value = ''
            }}
          />
          <button
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="flex items-center gap-2 px-4 py-1.5 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            {uploading ? 'Importing…' : 'Upload CSV'}
          </button>
        </div>
      </div>

      {notice && (
        <div className={`mb-4 px-4 py-2.5 rounded-md text-sm ${
          notice.type === 'success'
            ? 'bg-green-50 text-green-700 border border-green-200'
            : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {notice.message}
        </div>
      )}

      {companies.length === 0 ? (
        <div
          className="text-center py-20 border-2 border-dashed border-gray-200 rounded-lg bg-white cursor-pointer hover:border-blue-300 transition-colors"
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault()
            const file = e.dataTransfer.files[0]
            if (file) handleFile(file)
          }}
        >
          <svg className="w-10 h-10 text-gray-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
          </svg>
          <p className="text-gray-500 font-medium">Drop your CSV here or click to upload</p>
          <p className="text-gray-400 text-sm mt-1">Required column: <strong>Company Name</strong> · Recommended: <strong>Domain</strong></p>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Company</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Domain</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Industry</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {companies.map((company) => (
                <tr key={company.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{company.name}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs font-mono">{company.domain ?? '—'}</td>
                  <td className="px-4 py-3 text-gray-600">{company.industry ?? '—'}</td>
                  <td className="px-4 py-3 text-gray-600">{company.location ?? '—'}</td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/companies/${company.id}`}
                      className="text-xs font-medium text-blue-600 hover:text-blue-800"
                    >
                      Find contacts →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-3 text-xs text-gray-400">
        CSV columns recognized: <span className="font-mono">Company Name, Domain, Industry, Location</span>
        {' '}· Also works with HubSpot or Salesforce account exports.
      </p>
    </div>
  )
}
