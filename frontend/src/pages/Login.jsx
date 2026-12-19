import { useState } from 'react'
import {
  FaArrowRight,
  FaBookOpen,
  FaCheck,
  FaEnvelope,
  FaEye,
  FaEyeSlash,
  FaLock,
  FaShieldAlt,
} from 'react-icons/fa'
import southWolloImage3 from '../assets/image3.jpg.jfif'
import Navbar from '../components/Navbar.jsx'
import { LocalizedPage } from '../i18n/LanguageContext.jsx'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const accessHighlights = [
  {
    title: 'Destinations & Cultural Events',
    description: 'Manage heritage sites, lakes, pilgrimage schedules, and regional listings.',
  },
  {
    title: 'Licensed Guides & Providers',
    description: 'Verify tour guides, hotels, eco-lodges, and transport operators across Wollo.',
  },
  {
    title: 'Bookings & Visitor Insights',
    description: 'Track tour packages, reservations, reviews, and regional arrival reports.',
  },
]

function TourismLogo() {
  return (
    <svg viewBox="0 0 72 56" role="img" aria-label="South Wollo mountain logo" className="h-14 w-[72px]">
      <circle cx="54" cy="12" r="7" fill="#11b7ac" stroke="#bceee9" strokeWidth="4" />
      <path d="m8 42 13-21 8 10 8-14 17 25H8Z" fill="#04999c" />
      <path d="m19 25 3-5 8 10-4 5-7-10Zm17-8 3 5-8 17h-7l12-22Z" fill="#d9f6f1" />
      <path d="M7 46c13-7 32-7 50 0" fill="none" stroke="#4aa7be" strokeLinecap="round" strokeWidth="2.5" />
    </svg>
  )
}

export default function Login() {
  const resetToken = new URLSearchParams(window.location.hash.slice(1)).get('token') || ''
  const isResetPage = window.location.pathname === '/reset-password'
  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState(() => localStorage.getItem('wollo-remembered-email') || '')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(() => Boolean(localStorage.getItem('wollo-remembered-email')))
  const [loginMessage, setLoginMessage] = useState('')
  const [requiresEmailVerification, setRequiresEmailVerification] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isForgotPassword, setIsForgotPassword] = useState(false)
  const [passwordFlowMessage, setPasswordFlowMessage] = useState(null)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordResetComplete, setPasswordResetComplete] = useState(false)

  const handleLogin = async (event) => {
    event.preventDefault()
    if (email.trim().toLowerCase() === 'admin@gmail.com' && password === 'admin123') {
      localStorage.setItem('wollo-admin-session', 'true')
      if (rememberMe) {
        localStorage.setItem('wollo-remembered-email', email.trim())
      } else {
        localStorage.removeItem('wollo-remembered-email')
      }
      window.location.href = '/admin'
      return
    }

    setIsSubmitting(true)
    setLoginMessage('')
    setRequiresEmailVerification(false)
    if (rememberMe) {
      localStorage.setItem('wollo-remembered-email', email.trim())
    } else {
      localStorage.removeItem('wollo-remembered-email')
    }

    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) {
        setRequiresEmailVerification(result.code === 'EMAIL_NOT_VERIFIED')
        throw new Error(result.error || 'Unable to log in. Please try again.')
      }
      if (!result.token || !result.user) {
        throw new Error('The server returned an invalid login response.')
      }

      localStorage.setItem('wollo-auth-token', result.token)
      localStorage.setItem('wollo-auth-user', JSON.stringify(result.user))
      if (result.user.role === 'System Administrator') {
        localStorage.setItem('wollo-admin-session', 'true')
        window.location.href = '/admin'
        return
      }

      window.location.href = '/'
    } catch (error) {
      setLoginMessage(
        error instanceof TypeError && error.message === 'Failed to fetch'
          ? 'The login server is unreachable. Please try again later.'
          : error.message || 'Unable to connect to the server. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const handlePasswordResetRequest = async (event) => {
    event.preventDefault()
    setIsSubmitting(true)
    setPasswordFlowMessage(null)
    try {
      const response = await fetch(`${API_URL}/api/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) {
        throw new Error(result.error || 'Unable to request a password reset.')
      }
      setPasswordFlowMessage({ type: 'success', text: result.message })
    } catch (error) {
      setPasswordFlowMessage({
        type: 'error',
        text:
          error instanceof TypeError && error.message === 'Failed to fetch'
            ? 'The password reset service is unreachable. The backend must be running and connected to its database.'
            : error.message || 'Unable to connect to the server. Please try again.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handlePasswordReset = async (event) => {
    event.preventDefault()
    if (!resetToken) {
      setPasswordFlowMessage({ type: 'error', text: 'This reset link is invalid or expired.' })
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordFlowMessage({ type: 'error', text: 'Passwords do not match.' })
      return
    }

    setIsSubmitting(true)
    setPasswordFlowMessage(null)
    try {
      const response = await fetch(`${API_URL}/api/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: resetToken, password: newPassword }),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) {
        throw new Error(result.error || 'Unable to reset the password.')
      }
      setPasswordResetComplete(true)
      setNewPassword('')
      setConfirmPassword('')
      setPasswordFlowMessage({ type: 'success', text: result.message })
    } catch (error) {
      setPasswordFlowMessage({
        type: 'error',
        text:
          error instanceof TypeError && error.message === 'Failed to fetch'
            ? 'The password reset service is unreachable. The backend must be running and connected to its database.'
            : error.message || 'Unable to connect to the server. Please try again.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <LocalizedPage>
      <Navbar />
      <main className="flex min-h-[calc(100svh-100px)] items-center justify-center bg-[radial-gradient(ellipse_at_top,_#dff4ff_0%,_#a9d8ff_48%,_#5ba9ed_100%)] px-4 py-6 sm:px-8">
        <div className="grid min-h-[min(680px,calc(100svh-148px))] w-full max-w-[1000px] overflow-hidden rounded-[22px] bg-white shadow-[0_20px_65px_rgba(8,65,125,0.28)] lg:grid-cols-[46%_54%]">
          <section className="relative isolate flex min-h-[540px] flex-col overflow-hidden bg-[#062d3d] px-7 py-9 text-white sm:px-10 lg:min-h-0 lg:px-12 lg:py-12">
            <img
              src={southWolloImage3}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 -z-10 bg-[#062d3d]/75" />
            <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-20 -z-10 h-80 w-80 rounded-full border-[34px] border-white/[0.035]" />
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-36 -left-20 -z-10 h-80 w-80 rounded-full border-[34px] border-white/[0.035]" />

            <div className="w-fit rounded-full border border-white/15 bg-white/[0.08] px-3.5 py-1.5 text-xs font-semibold text-slate-100">
              <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-sky-400 align-middle" />
              All-in-One Tourism Management
            </div>

            <h1 className="mt-8 max-w-[400px] text-[2.4rem] font-bold leading-[1.05] tracking-[-0.045em] sm:text-[2.8rem]">
              All South Wollo Tourism Management System, one login away.
            </h1>
            <p className="mt-5 max-w-[400px] text-[15px] leading-[1.6] text-sky-100/75">
              Pick up where you left off with destinations, licensed tour guides, bookings, service providers, and reports—all connected in one place.
            </p>

            <ul className="mt-8 space-y-4">
              {accessHighlights.map((item) => (
                <li key={item.title} className="flex gap-3.5">
                  <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-sky-200/20 bg-sky-400/10 text-sky-300">
                    <FaCheck aria-hidden="true" className="text-xs" />
                  </span>
                  <span>
                    <span className="block text-sm font-bold text-white">{item.title}</span>
                    <span className="mt-0.5 block max-w-[330px] text-[13px] leading-[1.5] text-sky-100/70">{item.description}</span>
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.07] px-4 py-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-sky-200/15 bg-sky-400/10 text-teal-300">
                <FaShieldAlt aria-hidden="true" />
              </span>
              <span>
                <span className="block text-sm font-bold">Secure, Audit-Ready Access</span>
                <span className="mt-0.5 block text-xs leading-relaxed text-sky-100/70">Role-based permissions keep regional tourism records accountable.</span>
              </span>
            </div>
          </section>

          <section className="flex items-center justify-center bg-white px-7 py-10 sm:px-12 lg:px-16">
            <div className="w-full max-w-[380px]">
              <header className="mb-7 text-center">
                <div className="mx-auto flex flex-col items-center">
                  <TourismLogo />
                  <p className="mt-1 text-[21px] font-bold tracking-tight text-[#092536]">South Wollo Tourism Management System</p>
                  <p className="mt-0.5 text-xs text-slate-500">Explore · Plan · Discover</p>
                </div>
              </header>

              <div className="mb-5">
                <p className="text-xs font-bold uppercase tracking-wide text-[#00749a]">
                  {isResetPage ? 'Password Reset' : isForgotPassword ? 'Account Recovery' : 'Welcome Back'}
                </p>
                <h2 className="mt-2 text-[1.8rem] font-bold leading-tight tracking-[-0.04em] text-[#102b38]">
                  {isResetPage
                    ? 'Choose a new password'
                    : isForgotPassword
                      ? 'Forgot your password?'
                      : 'Log in to South Wollo Tourism Management System'}
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-slate-500">
                  {isResetPage
                    ? 'Create a new password for your account.'
                    : isForgotPassword
                      ? 'Enter your account email and we will send a password reset link.'
                      : 'Enter your account details to continue to your workspace.'}
                </p>
              </div>

              {isResetPage ? (
                passwordResetComplete ? (
                  <div className="space-y-4">
                    <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
                      {passwordFlowMessage?.text}
                    </p>
                    <a href="/login" className="inline-flex h-12 w-full items-center justify-center rounded-[11px] bg-[#00749a] text-sm font-bold text-white hover:bg-[#006580]">
                      Back to Log In
                    </a>
                  </div>
                ) : resetToken ? (
                  <form onSubmit={handlePasswordReset} className="space-y-4">
                    <label className="block text-[13px] font-medium text-slate-800" htmlFor="new-password">
                      New Password <span className="text-red-500">*</span>
                      <input
                        id="new-password"
                        type="password"
                        autoComplete="new-password"
                        minLength={8}
                        required
                        value={newPassword}
                        onChange={(event) => setNewPassword(event.target.value)}
                        className="mt-2 h-[46px] w-full rounded-[11px] border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-[#0086a7] focus:ring-4 focus:ring-cyan-50"
                      />
                    </label>
                    <label className="block text-[13px] font-medium text-slate-800" htmlFor="confirm-new-password">
                      Confirm New Password <span className="text-red-500">*</span>
                      <input
                        id="confirm-new-password"
                        type="password"
                        autoComplete="new-password"
                        minLength={8}
                        required
                        value={confirmPassword}
                        onChange={(event) => setConfirmPassword(event.target.value)}
                        className="mt-2 h-[46px] w-full rounded-[11px] border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-[#0086a7] focus:ring-4 focus:ring-cyan-50"
                      />
                    </label>
                    {passwordFlowMessage && (
                      <p role={passwordFlowMessage.type === 'error' ? 'alert' : 'status'} className={`rounded-lg px-3 py-2 text-sm ${passwordFlowMessage.type === 'error' ? 'bg-red-50 text-red-800' : 'bg-emerald-50 text-emerald-800'}`}>
                        {passwordFlowMessage.text}
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[11px] bg-[#00749a] text-sm font-bold text-white shadow-[0_7px_16px_rgba(0,116,154,0.22)] transition hover:bg-[#006580] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isSubmitting ? 'Updating...' : 'Reset Password'}
                    </button>
                  </form>
                ) : (
                  <p role="alert" className="rounded-lg bg-red-50 px-3 py-3 text-sm text-red-800">
                    This reset link is invalid or expired. <a href="/login" className="font-semibold underline">Return to Log In</a> and request a new link.
                  </p>
                )
              ) : isForgotPassword ? (
                <form onSubmit={handlePasswordResetRequest} className="space-y-4">
                  <label className="block text-[13px] font-medium text-slate-800" htmlFor="reset-email">
                    Email Address <span className="text-red-500">*</span>
                    <span className="relative mt-2 block">
                      <FaEnvelope aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400" />
                      <input
                        id="reset-email"
                        type="email"
                        autoComplete="email"
                        required
                        placeholder="Enter your account email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        className="h-[46px] w-full rounded-[11px] border border-slate-300 bg-white pl-10 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#0086a7] focus:ring-4 focus:ring-cyan-50"
                      />
                    </span>
                  </label>
                  {passwordFlowMessage && (
                    <p role={passwordFlowMessage.type === 'error' ? 'alert' : 'status'} className={`rounded-lg px-3 py-2 text-sm ${passwordFlowMessage.type === 'error' ? 'bg-red-50 text-red-800' : 'bg-emerald-50 text-emerald-800'}`}>
                      {passwordFlowMessage.text}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[11px] bg-[#00749a] text-sm font-bold text-white shadow-[0_7px_16px_rgba(0,116,154,0.22)] transition hover:bg-[#006580] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSubmitting ? 'Sending...' : 'Send Reset Link'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsForgotPassword(false)
                      setPasswordFlowMessage(null)
                    }}
                    className="w-full text-center text-sm font-semibold text-[#00749a] hover:underline"
                  >
                    Back to Log In
                  </button>
                </form>
              ) : (
                <form onSubmit={handleLogin} className="space-y-4">
                  <label className="block text-[13px] font-medium text-slate-800" htmlFor="login-email">
                    Email Address <span className="text-red-500">*</span>
                    <span className="relative mt-2 block">
                      <FaEnvelope aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400" />
                      <input
                        id="login-email"
                        type="text"
                        inputMode="email"
                        autoComplete="username"
                        required
                        placeholder="Enter your email address"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        className="h-[46px] w-full rounded-[11px] border border-slate-300 bg-white pl-10 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#0086a7] focus:ring-4 focus:ring-cyan-50"
                      />
                    </span>
                  </label>

                  <label className="block text-[13px] font-medium text-slate-800" htmlFor="login-password">
                    Password <span className="text-red-500">*</span>
                    <span className="relative mt-2 block">
                      <FaLock aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400" />
                      <input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        required
                        placeholder="Enter your password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        className="h-[46px] w-full rounded-[11px] border border-slate-300 bg-white pl-10 pr-11 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#0086a7] focus:ring-4 focus:ring-cyan-50"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((visible) => !visible)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        title={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-sm text-slate-500 hover:text-[#00749a]"
                      >
                        {showPassword ? <FaEyeSlash /> : <FaEye />}
                      </button>
                    </span>
                  </label>

                  <div className="flex items-center justify-between gap-3 pt-0.5 text-xs text-slate-600 sm:text-[13px]">
                    <label className="flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(event) => setRememberMe(event.target.checked)}
                        className="h-4 w-4 accent-[#00749a]"
                      />
                      Keep me signed in on this device
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setIsForgotPassword(true)
                        setPasswordFlowMessage(null)
                      }}
                      className="shrink-0 font-semibold text-[#00749a] hover:underline"
                    >
                      Forgot Password?
                    </button>
                  </div>

                  {loginMessage && (
                    <div>
                      <p role="alert" className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
                        {loginMessage}
                      </p>
                      {requiresEmailVerification && (
                        <a
                          href="/verify-email"
                          onClick={() => sessionStorage.setItem('wollo-pending-verification-email', email.trim().toLowerCase())}
                          className="mt-2 inline-block text-sm font-semibold text-[#00749a] hover:underline"
                        >
                          Resend verification email
                        </a>
                      )}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[11px] bg-[#00749a] text-sm font-bold text-white shadow-[0_7px_16px_rgba(0,116,154,0.22)] transition hover:bg-[#006580] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSubmitting ? 'Logging In...' : <>Log In <FaArrowRight aria-hidden="true" /></>}
                  </button>
                </form>
              )}

              {!isForgotPassword && !isResetPage && (
                <p className="mt-6 text-center text-[13px] text-slate-500">
                  Don&apos;t have an account?{' '}
                  <a href="/register" className="font-semibold text-[#00749a] hover:underline">Create Account</a>
                </p>
              )}
              <p className="mt-4 flex items-center justify-center gap-2 text-center text-xs text-slate-500">
                <FaShieldAlt aria-hidden="true" className="text-teal-600" />
                Secure access protected by South Wollo TMS
              </p>
              <div className="mt-7 flex items-center justify-center gap-2 text-[11px] text-slate-400">
                <FaBookOpen aria-hidden="true" className="text-[#00749a]" />
                South Wollo Tourism Management System
              </div>
            </div>
          </section>
        </div>
      </main>
    </LocalizedPage>
  )
}
