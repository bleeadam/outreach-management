import { createAdminClient } from '@/lib/supabase/admin'
import { ContactsTable } from '@/components/contacts-table'

export default async function ContactsPage() {
  const supabase = createAdminClient()
  const { data: contacts } = await supabase
    .from('contacts')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <div className="p-6 max-w-6xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Contacts</h1>
        <p className="text-gray-500 text-sm mt-1">
          Import from HubSpot and manage who you want to reach out to.
        </p>
      </div>
      <ContactsTable initialContacts={contacts ?? []} />
    </div>
  )
}
