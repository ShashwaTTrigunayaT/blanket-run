import React from 'react';

export default function SignInPage({
  lang, setLang, t,
  loginName, setLoginName,
  loginMode, setLoginMode,
  loginEmail, setLoginEmail,
  loginPassword, setLoginPassword,
  loginRole, setLoginRole,
  loginCode, setLoginCode,
  isRegistering, setIsRegistering,
  signingIn, onSubmit,
}) {
  const roles = [
    { id: 'volunteer', label: t.roleVolunteer, icon: 'volunteer_activism' },
    { id: 'coordinator', label: t.roleCoordinator, icon: 'shield_person' },
    { id: 'shelter', label: 'Shelter', icon: 'home_work' },
  ];

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 bg-background text-on-background">
      <section className="relative lg:col-span-5 bg-on-background text-surface p-xl sm:p-2xl flex flex-col justify-between overflow-hidden min-h-[340px]">
        <img
          src="/signin-hero.jpg"
          alt="Blanket Run student volunteers distributing blankets"
          className="absolute inset-0 w-full h-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#2E1230] via-[#6B346B]/85 to-[#D473D4]/45" />
        <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-primary/25 blur-3xl" />
        <div className="relative z-10 flex items-center gap-sm">
          <span className="w-11 h-11 rounded-card bg-gradient-to-br from-[#F472B6] to-[#BE185D] flex items-center justify-center text-surface shadow-glow">
            <span className="material-symbols-outlined text-[22px]">volunteer_activism</span>
          </span>
          <span className="font-title text-title-lg text-surface tracking-tight">Blanket Run</span>
        </div>
        <div className="relative z-10 flex flex-col gap-md max-w-[460px] mt-auto">
          <span className="w-fit px-md py-1 rounded-full bg-primary-tint/15 border border-surface/25 font-badge text-badge-sm text-primary-tint">
            Winter Hacks 2026 · NIT Raipur NSS
          </span>
          <h1 className="font-title text-[28px] sm:text-[34px] leading-tight text-surface">
            Everyone sees who is doing what, and what changed
          </h1>
          <p className="font-body text-body-md text-border/90 leading-relaxed">
            Coordinate donated blankets, jackets, and food across shelters and street spots with zero double-booking.
          </p>
          <div className="hidden sm:grid grid-cols-3 gap-sm pt-sm">
            {[
              ['bolt', 'Atomic claims'],
              ['route', 'Live routing'],
              ['translate', 'Hindi intake'],
            ].map(([icon, label]) => (
              <div key={label} className="rounded-card bg-surface/10 border border-surface/15 px-md py-sm flex flex-col gap-1">
                <span className="material-symbols-outlined text-[18px] text-primary">{icon}</span>
                <span className="font-small text-[12px] text-surface/85 leading-tight">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="lg:col-span-7 flex flex-col justify-between p-lg sm:p-xl lg:p-2xl">
        <header className="flex items-center justify-end">
          <div className="inline-flex items-center bg-surface border border-border rounded-button p-1 gap-1 shadow-card">
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`min-h-[36px] px-md rounded-[6px] font-small text-small-sm transition ${
                lang === 'en' ? 'bg-on-background text-surface shadow-sm' : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLang('hi')}
              className={`min-h-[36px] px-md rounded-[6px] font-small text-small-sm transition ${
                lang === 'hi' ? 'bg-on-background text-surface shadow-sm' : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              हिंदी
            </button>
          </div>
        </header>

        <main className="w-full max-w-[460px] mx-auto my-auto py-xl">
          <form
            onSubmit={onSubmit}
            className="bg-surface border border-border rounded-[16px] p-lg sm:p-xl shadow-card flex flex-col gap-md animate-rise"
          >
            <div className="flex flex-col gap-xs">
              <span className="w-10 h-10 rounded-card bg-primary-tint text-primary inline-flex items-center justify-center sm:hidden">
                <span className="material-symbols-outlined text-[20px]">login</span>
              </span>
              <h2 className="font-title text-title-lg text-on-surface mt-1">Sign in</h2>
              <p className="font-small text-small-sm text-on-surface-variant">{t.signInTitle}</p>
            </div>

            <label className="flex flex-col gap-xs">
              <span className="font-label text-label-lg text-on-surface">{t.yourName}</span>
              <div className="relative">
                <span className="material-symbols-outlined text-[18px] text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">person</span>
                <input
                  value={loginName}
                  onChange={(e) => setLoginName(e.target.value)}
                  placeholder="e.g. Asha or Rohan"
                  className="min-h-[48px] w-full pl-10 pr-md py-sm bg-surface text-on-surface border border-border rounded-button font-body text-body-md"
                  required
                />
              </div>
            </label>

            <div className="grid grid-cols-2 gap-1 p-1 bg-surface-subtle rounded-button border border-border">
              <button
                type="button"
                onClick={() => setLoginMode('code')}
                className={`min-h-[40px] rounded-[6px] font-label text-[14px] transition ${
                  loginMode === 'code' ? 'bg-surface text-on-surface shadow-sm' : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Quick Access
              </button>
              <button
                type="button"
                onClick={() => setLoginMode('cognito')}
                className={`min-h-[40px] rounded-[6px] font-label text-[14px] transition ${
                  loginMode === 'cognito' ? 'bg-surface text-on-surface shadow-sm' : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Cognito Account
              </button>
            </div>

            {loginMode === 'cognito' && (
              <>
                <label className="flex flex-col gap-xs">
                  <span className="font-label text-label-lg text-on-surface">Email</span>
                  <div className="relative">
                    <span className="material-symbols-outlined text-[18px] text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">mail</span>
                    <input
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="asha@nitrr.ac.in"
                      className="min-h-[48px] w-full pl-10 pr-md py-sm bg-surface text-on-surface border border-border rounded-button font-body text-body-md"
                      required
                    />
                  </div>
                </label>
                <label className="flex flex-col gap-xs">
                  <span className="font-label text-label-lg text-on-surface">Password</span>
                  <div className="relative">
                    <span className="material-symbols-outlined text-[18px] text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">lock</span>
                    <input
                      type="password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Min 8 chars + number"
                      className="min-h-[48px] w-full pl-10 pr-md py-sm bg-surface text-on-surface border border-border rounded-button font-body text-body-md"
                      required
                    />
                  </div>
                </label>
              </>
            )}

            {(loginMode === 'code' || isRegistering) && (
              <div className="flex flex-col gap-xs">
                <span className="font-label text-label-lg text-on-surface">Your role</span>
                <div className="grid grid-cols-3 gap-sm">
                  {roles.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setLoginRole(r.id)}
                      className={`min-h-[72px] rounded-button font-label text-[13px] border transition flex flex-col items-center justify-center gap-1 ${
                        loginRole === r.id
                          ? 'bg-primary text-on-primary border-primary shadow-glow'
                          : 'bg-surface-subtle text-on-surface border-border hover:bg-background hover:border-primary/40'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[20px]">{r.icon}</span>
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {loginRole === 'coordinator' && (loginMode === 'code' || isRegistering) && (
              <label className="flex flex-col gap-xs">
                <span className="font-label text-label-lg text-on-surface">{t.accessCode}</span>
                <div className="relative">
                  <span className="material-symbols-outlined text-[18px] text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">key</span>
                  <input
                    type="password"
                    value={loginCode}
                    onChange={(e) => setLoginCode(e.target.value)}
                    placeholder="blanket2026"
                    className="min-h-[48px] w-full pl-10 pr-md py-sm bg-surface text-on-surface border border-border rounded-button font-body text-body-md"
                    required
                  />
                </div>
              </label>
            )}

            <button
              type="submit"
              disabled={signingIn}
              className="min-h-[48px] w-full px-lg mt-1 bg-primary text-on-primary rounded-button font-label text-label-lg shadow-glow hover:brightness-105 active:scale-[0.99] disabled:opacity-60 inline-flex items-center justify-center gap-sm transition"
            >
              {signingIn && <span className="w-4 h-4 border-2 border-on-primary border-t-transparent rounded-full animate-spin" />}
              {signingIn
                ? (loginMode === 'cognito' && isRegistering ? 'Creating account...' : 'Signing in...')
                : (loginMode === 'cognito' && isRegistering ? 'Create Account & Sign In' : t.enterApp)}
            </button>

            {loginMode === 'cognito' && (
              <button
                type="button"
                onClick={() => setIsRegistering((v) => !v)}
                className="text-center font-label text-[14px] text-on-primary-tint hover:text-primary underline underline-offset-2"
              >
                {isRegistering ? 'Already have an account? Sign in' : 'New here? Register Cognito account'}
              </button>
            )}
          </form>
          <p className="text-center font-small text-[12px] text-on-surface-variant mt-md">
            Demo coordinator code: <span className="font-bold text-on-surface">blanket2026</span>
          </p>
        </main>
        <div aria-hidden="true" />
      </section>
    </div>
  );
}
