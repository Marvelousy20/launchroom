import { SettingsForms } from '@/components/studio/settings-forms'
import { requireUser } from '@/lib/auth'

export default async function SettingsPage() {
  const user = await requireUser()
  return (
    <div>
      <h1 className="text-3xl">Settings</h1>
      <div className="mt-6">
        <SettingsForms name={user.name} email={user.email} />
      </div>
    </div>
  )
}
