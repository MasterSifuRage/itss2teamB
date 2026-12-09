import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useI18n } from '../i18n/I18nContext.jsx';
import { LanguageButton } from './LanguageButton.jsx';
import { Button, Mark, fieldClass } from './ui.jsx';

export function AuthScreen() {
  const { login, register, loginDemo, demo } = useAuth();
  const { t } = useI18n();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState(demo.email);
  const [password, setPassword] = useState(demo.password);
  const [error, setError] = useState('');

  function submit(event) {
    event.preventDefault();
    const message = mode === 'login' ? login(email, password) : register(name, email, password);
    setError(message);
  }

  return (
    <main className="min-h-dvh bg-hust-paper lg:grid lg:grid-cols-2">
      <div className="bg-hust-red px-5 pb-8 pt-10 text-white lg:flex lg:flex-col lg:justify-between lg:border-r-4 lg:border-hust-gold lg:px-14 lg:py-14">
        <div className="mx-auto flex max-w-md items-center gap-3 lg:mx-0 lg:max-w-none">
          <Mark />
          <div className="min-w-0 flex-1">
            <p className="text-2xl font-semibold leading-none">AHaHust</p>
            <p className="mt-1 text-sm">{t('campus')}</p>
          </div>
          <LanguageButton />
        </div>
        <div className="mx-auto hidden max-w-lg lg:mx-0 lg:block">
          <p className="text-sm font-semibold text-hust-gold">{t('auth.kicker')}</p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight">{t('auth.headline')}</h1>
          <p className="mt-4 max-w-[36ch] text-lg leading-relaxed">{t('auth.lede')}</p>
        </div>
        <p className="mx-auto hidden max-w-lg text-sm text-white/80 lg:mx-0 lg:block">{t('auth.school')}</p>
      </div>
      <div className="lg:flex lg:items-center lg:justify-center lg:bg-white lg:px-12">
        <div className="w-full lg:max-w-md">
          <div className="h-1 bg-hust-gold lg:hidden" />
          <div className="mx-auto max-w-md px-5 py-6 lg:max-w-none lg:px-0 lg:py-12">
        <h1 className="text-[1.7rem] font-semibold leading-tight lg:hidden">{t('auth.headline')}</h1>
        <p className="mt-2 max-w-[42ch] text-[15px] leading-relaxed text-hust-mute lg:hidden">{t('auth.lede')}</p>
        <h1 className="hidden text-3xl font-semibold leading-tight lg:block">{t('auth.enter')}</h1>
        <Button variant="gold" className="mt-5 w-full text-lg" onClick={loginDemo}>
          {t('auth.demo')}
        </Button>
        <p className="mt-2 text-sm text-hust-mute">{t('auth.demoHint')}</p>

        <div className="mt-6 grid grid-cols-2 gap-2">
          <button
            type="button"
            aria-pressed={mode === 'login'}
            className={`min-h-[44px] rounded-2xl font-semibold ${mode === 'login' ? 'bg-hust-red text-white' : 'border border-hust-line bg-white'}`}
            onClick={() => { setMode('login'); setError(''); }}
          >
            {t('auth.login')}
          </button>
          <button
            type="button"
            aria-pressed={mode === 'register'}
            className={`min-h-[44px] rounded-2xl font-semibold ${mode === 'register' ? 'bg-hust-red text-white' : 'border border-hust-line bg-white'}`}
            onClick={() => { setMode('register'); setEmail(''); setPassword(''); setError(''); }}
          >
            {t('auth.register')}
          </button>
        </div>

        <form className="mt-4 space-y-3" onSubmit={submit} noValidate>
          {mode === 'register' ? (
            <label className="block">
              <span className="mb-1 block text-sm font-semibold">{t('auth.name')}</span>
              <input className={fieldClass} value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" placeholder={t('auth.namePh')} />
            </label>
          ) : null}
          <label className="block">
            <span className="mb-1 block text-sm font-semibold">{t('auth.email')}</span>
            <input className={fieldClass} value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" inputMode="email" placeholder={t('auth.emailPh')} />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-semibold">{t('auth.password')}</span>
            <input className={fieldClass} type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} placeholder={t('auth.passwordPh')} />
          </label>
          {error ? <p className="text-sm font-medium text-hust-deep" role="alert">{t(error)}</p> : null}
          <Button type="submit" className="w-full">
            {mode === 'login' ? t('auth.submitLogin') : t('auth.submitRegister')}
          </Button>
        </form>
          </div>
        </div>
      </div>
    </main>
  );
}
