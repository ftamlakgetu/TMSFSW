import { useState } from 'react'
import { FaArrowRight, FaEnvelope, FaShieldAlt } from 'react-icons/fa'
import Navbar from '../components/Navbar.jsx'
import { LocalizedPage } from '../i18n/LanguageContext.jsx'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

export default function VerifyEmail() {
  const token = new URLSearchParams(window.location.hash.slice(1)).get('token') || ''
  const [email, setEmail] = useState(
    () => sessionStorage.getItem('wollo-pending-verification-email') || '',
  )
  const [message, setMessage] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isVerified, setIsVerified] = useState(false)

  const handleVerify = async () => {
    setIsSubmitting(true)
    setMessage(null)
    try {
      const response = await fetch(`${API_URL}/api/auth/verify-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) {
        throw new Error(result.error || 'Unable to verify your email.')
      }

      setIsVerified(true)
      sessionStorage.removeItem('wollo-pending-verification-email')
      setMessage({ type: 'success', text: result.message })
    } catch (error) {
      setMessage({
        type: 'error',
        text:
          error instanceof TypeError && error.message === 'Failed to fetch'
            ? 'The verification service is unreachable. Please try again later.'
            : error.message || 'Unable to connect to the server. Please try again.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleResend = async (event) => {
    event.preventDefault()
    setIsSubmitting(true)
    setMessage(null)
    try {
      const response = await fetch(`${API_URL}/api/auth/resend-verification`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) {
        throw new Error(result.error || 'Unable to send a verification email.')
      }

      sessionStorage.setItem('wollo-pending-verification-email', email.trim().toLowerCase())
      setMessage({ type: 'success', text: result.message })
    } catch (error) {
      setMessage({
        type: 'error',
        text:
          error instanceof TypeError && error.message === 'Failed to fetch'
            ? 'The verification service is unreachable. Please try again later.'
            : error.message || 'Unable to connect to the server. Please try again.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <LocalizedPage>
      <div className="flex min-h-screen flex-col bg-[radial-gradient(ellipse_at_top,_#dff4ff_0%,_#a9d8ff_48%,_#5ba9ed_100%)]">
        <Navbar />
        <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
          <section className="w-full max-w-[500px] rounded-2xl bg-white p-7 shadow-[0_20px_65px_rgba(8,65,125,0.2)] sm:p-10">
            <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-cyan-50 text-2xl text-[#00749a]">
              <FaEnvelope aria-hidden="true" />
            </div>
            <div className="text-center">
              <p className="text-xs font-bold uppercase tracking-wide text-[#00749a]">
                Account Verification
              </p>
              <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#102b38]">
                {isVerified ? 'Email verified' : token ? 'Verify your email' : 'Resend verification email'}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                {isVerified
                  ? 'Your account is ready. You can now log in.'
                  : token
                    ? 'Confirm your email address to activate your account.'
                    : 'Enter the email address you used to register.'}
              </p>
            </div>

            {message && (
              <p
                role={message.type === 'error' ? 'alert' : 'status'}
                className={`mt-5 rounded-lg px-3 py-2 text-sm ${
                  message.type === 'error'
                    ? 'bg-red-50 text-red-800'
                    : 'bg-emerald-50 text-emerald-800'
                }`}
              >
                {message.text}
              </p>
            )}

            {!isVerified && token && (
              <button
                type="button"
                onClick={handleVerify}
                disabled={isSubmitting}
                className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-[11px] bg-[#00749a] text-sm font-bold text-white transition hover:bg-[#006580] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? 'Verifying...' : 'Verify Email'}
              </button>
            )}

            {!isVerified && (
              <form onSubmit={handleResend} className="mt-6 space-y-4">
                <label className="block text-left text-[13px] font-medium text-slate-800" htmlFor="verification-email">
                  Email Address <span className="text-red-500">*</span>
                  <input
                    id="verification-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="Enter your account email"
                    className="mt-2 h-11 w-full rounded-[11px] border border-slate-300 px-3 text-sm outline-none focus:border-[#0086a7] focus:ring-4 focus:ring-cyan-50"
                  />
                </label>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[11px] border border-[#00749a] text-sm font-bold text-[#00749a] transition hover:bg-cyan-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? 'Sending...' : 'Resend Verification Email'}
                  {!isSubmitting && <FaArrowRight aria-hidden="true" />}
                </button>
              </form>
            )}

            <a href="/login" className="mt-6 flex items-center justify-center gap-2 text-sm font-semibold text-[#00749a] hover:underline">
              {isVerified ? 'Continue to Log In' : 'Back to Log In'}
            </a>
            <p className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-500">
              <FaShieldAlt aria-hidden="true" className="text-teal-600" />
              Secure access protected by South Wollo TMS
            </p>
          </section>
        </main>
      </div>
    </LocalizedPage>
  )
}
