import Link from 'next/link'

const stats = [
  { label: 'Active Sequences', value: '—', href: '/sequences' },
  { label: 'Enrolled Contacts', value: '—', href: '/contacts' },
  { label: 'Emails Sent (7d)', value: '—', href: '/tasks' },
  { label: 'Reply Rate', value: '—', href: '/tasks' },
]

export default function Dashboard() {
  return (
    <div className="p-6 max-w-5xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Your outreach overview</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(({ label, value, href }) => (
          <Link
            key={label}
            href={href}
            className="bg-white border border-gray-200 rounded-lg p-5 hover:border-blue-300 hover:shadow-sm transition-all"
          >
            <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">{label}</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
          </Link>
        ))}
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h2 className="font-semibold text-gray-900 mb-1">Get started</h2>
        <p className="text-sm text-gray-500 mb-4">Follow these steps to launch your first sequence.</p>
        <ol className="space-y-3">
          {[
            { step: 1, text: 'Sync your HubSpot contacts', href: '/contacts', done: false },
            { step: 2, text: 'Create a sequence with steps', href: '/sequences', done: false },
            { step: 3, text: 'Enroll contacts into the sequence', href: '/contacts', done: false },
          ].map(({ step, text, href }) => (
            <li key={step} className="flex items-center gap-3 text-sm">
              <span className="w-6 h-6 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center text-xs font-medium shrink-0">
                {step}
              </span>
              <Link href={href} className="text-blue-600 hover:underline">{text}</Link>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
