import { Link } from 'react-router-dom'
import { COMPANY, SUPPORT_EMAIL, LEGAL_UPDATED } from '../lib/business'

const contact = SUPPORT_EMAIL
  ? <>email <a className="text-orange-400 underline" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></>
  : <>contact your gym owner or the {COMPANY} team</>

function Shell({ title, children }) {
  return (
    <div className="min-h-screen bg-black text-gray-200 px-4 py-10">
      <div className="max-w-2xl mx-auto">
        <Link to="/login" className="text-sm text-orange-400">← Back</Link>
        <h1 className="text-3xl font-black text-white mt-4 mb-1">{title}</h1>
        <p className="text-xs text-gray-500 mb-6">Last updated {LEGAL_UPDATED}</p>
        <div className="space-y-4 text-sm leading-relaxed [&_h2]:text-white [&_h2]:font-bold [&_h2]:text-base [&_h2]:mt-6">{children}</div>
      </div>
    </div>
  )
}

export function Terms() {
  return (
    <Shell title="Terms of Service">
      <p>These terms apply when you use {COMPANY} ("the Service"), a platform that lets gyms and coaches publish training programs and track member progress.</p>
      <h2>Accounts</h2>
      <p>You must provide accurate information and keep your password private. You are responsible for activity on your account. Gym owners are responsible for the members and staff they invite.</p>
      <h2>Gym owners</h2>
      <p>Gym owners control the programming, members and content in their gym. Subscription fees, when charged, are billed monthly until cancelled. You can cancel at any time and keep access through the end of the paid period. Fees already paid are non-refundable except where required by law.</p>
      <h2>Health and safety</h2>
      <p>Workouts, nutrition and health information in the Service are for general fitness purposes and are not medical advice. Talk to a doctor before starting any exercise program. You train at your own risk, and {COMPANY} is not responsible for injuries.</p>
      <h2>Acceptable use</h2>
      <p>Do not misuse the Service, attempt to access other gyms' data, harass others, or upload unlawful content. We may suspend accounts that break these rules.</p>
      <h2>Availability and changes</h2>
      <p>We work to keep the Service running but do not guarantee it will be uninterrupted or error-free. We may update features or these terms; continued use means you accept the changes.</p>
      <h2>Liability</h2>
      <p>To the extent permitted by law, the Service is provided "as is" and {COMPANY}'s total liability is limited to the fees you paid in the previous 3 months.</p>
      <h2>Contact</h2>
      <p>Questions? {contact}.</p>
      <p className="text-xs text-gray-600">Template terms. Have an attorney review before charging customers.</p>
    </Shell>
  )
}

export function Privacy() {
  return (
    <Shell title="Privacy Policy">
      <p>This explains what {COMPANY} collects and how it is used.</p>
      <h2>What we collect</h2>
      <p>Account details (name, email, phone), the training data you log (workouts, sets, benchmarks, journal), optional health and nutrition entries and progress photos, and messages you send inside your gym.</p>
      <h2>Who can see it</h2>
      <p>Members' training logs and messages are visible within their own gym. Journal entries and personal benchmarks are private to you. Direct messages are visible only to the two people in the conversation. Gym owners and coaches can see their own gym's members and logs. Data is never shared between gyms.</p>
      <h2>How it is used</h2>
      <p>To run the Service, sync your data across devices, and send account emails such as confirmations and password resets. We do not sell your personal information or use it for advertising.</p>
      <h2>Service providers</h2>
      <p>Data is stored with Supabase and the app is hosted on Netlify. Payments, when enabled, are processed by Stripe; we never see or store full card numbers.</p>
      <h2>Your choices</h2>
      <p>You can ask us to export or delete your account and data at any time: {contact}.</p>
      <h2>Contact</h2>
      <p>Privacy questions? {contact}.</p>
      <p className="text-xs text-gray-600">Template policy. Have an attorney review before charging customers.</p>
    </Shell>
  )
}
