import { createAdminClient } from '@/lib/supabase/admin'
import { ApolloSearch } from '@/components/apollo-search'
import Link from 'next/link'
import { notFound } from 'next/navigation'

export default async function CompanyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = createAdminClient()
  const { data: company } = await supabase
    .from('companies')
    .select('*')
    .eq('id', id)
    .single()

  if (!company) notFound()

  return (
    <div className="p-6 max-w-4xl">
      <Link href="/companies" className="text-sm text-blue-600 hover:underline mb-5 block">
        ← Back to companies
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{company.name}</h1>
        <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
          {company.domain && <span className="font-mono text-xs bg-gray-100 px-2 py-0.5 rounded">{company.domain}</span>}
          {company.industry && <span>{company.industry}</span>}
          {company.location && <span>{company.location}</span>}
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-1">Find contacts via Apollo</h2>
        <p className="text-sm text-gray-500 mb-6">
          Select the role types you want to target. Apollo will return matching people — select the ones you want and import them to your contacts.
        </p>
        <ApolloSearch company={company} />
      </div>
    </div>
  )
}
