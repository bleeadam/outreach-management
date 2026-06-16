import { createAdminClient } from '@/lib/supabase/admin'
import { CompaniesView } from '@/components/companies-view'

export default async function CompaniesPage() {
  const supabase = createAdminClient()
  const { data: companies } = await supabase
    .from('companies')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <div className="p-6 max-w-5xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Companies</h1>
        <p className="text-gray-500 text-sm mt-1">
          Upload your target account list, then find contacts at each company via Apollo.
        </p>
      </div>
      <CompaniesView initialCompanies={companies ?? []} />
    </div>
  )
}
