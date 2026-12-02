import { useEffect, useId, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, Lock, ShieldCheck, Wrench } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

/**
 * Primary authentication page for ToolShare.
 */
function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const emailId = useId();
  const passwordId = useId();
  const emailHintId = useId();
  const emailErrorId = useId();
  const passwordErrorId = useId();
  const rememberId = useId();

  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [touched, setTouched] = useState({ email: false, motDePasse: false });
  const [fieldErrors, setFieldErrors] = useState({ email: '', motDePasse: '' });
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    document.title = 'Connexion | ToolShare';
  }, []);

  const validateEmailValue = (value) => {
    const trimmed = value.trim();
    if (!trimmed) {
      return "L'adresse e-mail est obligatoire.";
    }
    const input = emailRef.current;
    if (input && input.validity.typeMismatch) {
      return 'Saisissez une adresse e-mail valide (ex. nom@entreprise.com).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      return 'Saisissez une adresse e-mail valide (ex. nom@entreprise.com).';
    }
    return '';
  };

  const validatePasswordValue = (value) => {
    if (!value) {
      return 'Le mot de passe est obligatoire.';
    }
    return '';
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    if (field === 'email') {
      setFieldErrors((prev) => ({ ...prev, email: validateEmailValue(email) }));
    } else {
      setFieldErrors((prev) => ({
        ...prev,
        motDePasse: validatePasswordValue(motDePasse),
      }));
    }
  };

  const handleEmailChange = (e) => {
    const nextValue = e.target.value;
    setEmail(nextValue);
    if (serverError) setServerError('');
    if (touched.email && fieldErrors.email) {
      setFieldErrors((prev) => ({ ...prev, email: validateEmailValue(nextValue) }));
    }
  };

  const handlePasswordChange = (e) => {
    const nextValue = e.target.value;
    setMotDePasse(nextValue);
    if (serverError) setServerError('');
    if (touched.motDePasse && fieldErrors.motDePasse) {
      setFieldErrors((prev) => ({
        ...prev,
        motDePasse: validatePasswordValue(nextValue),
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const nextEmailError = validateEmailValue(email);
    const nextPasswordError = validatePasswordValue(motDePasse);

    setTouched({ email: true, motDePasse: true });
    setFieldErrors({ email: nextEmailError, motDePasse: nextPasswordError });

    if (nextEmailError) {
      emailRef.current?.focus();
      return;
    }
    if (nextPasswordError) {
      passwordRef.current?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      await login({
        email: email.trim().toLowerCase(),
        motDePasse,
        remember,
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const apiMessage =
        err.response?.data?.message ||
        (err.code === 'ERR_NETWORK'
          ? "Impossible de joindre le serveur d'authentification. Vérifiez que l'API est démarrée."
          : 'Identifiants invalides. Veuillez réessayer.');
      setServerError(apiMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const emailDescribedBy = fieldErrors.email
    ? `${emailHintId} ${emailErrorId}`
    : emailHintId;

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Panneau de présentation gauche */}
      <aside className="hidden lg:flex lg:w-1/2 relative bg-blue-950 text-white flex-col justify-between p-14 overflow-hidden">
        <div
          className="absolute -top-32 -left-32 w-96 h-96 bg-orange-500 rounded-full opacity-20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="absolute bottom-0 right-0 w-96 h-96 bg-blue-500 rounded-full opacity-20 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 border border-white/15">
            <Wrench className="h-5 w-5 text-orange-400" aria-hidden="true" />
          </span>
          <p className="text-2xl font-bold tracking-tight">
            Tool<span className="text-orange-500">Share.</span>
          </p>
        </div>

        <div className="relative z-10 max-w-lg">
          <p className="text-sm font-semibold uppercase tracking-widest text-orange-400 mb-4">
            Gestion d&apos;outillage &amp; réservations
          </p>
          <h2 className="text-4xl xl:text-5xl font-bold leading-tight mb-6">
            Pilotez vos magasins et{' '}
            <span className="text-orange-400">suivez chaque emprunt.</span>
          </h2>
          <p className="text-blue-200 text-lg leading-relaxed">
            Consultez la disponibilité du matériel en temps réel, réservez vos
            équipements et simplifiez les sorties et retours en atelier.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-3 text-sm text-blue-200">
          <ShieldCheck className="h-4 w-4 text-orange-400 shrink-0" aria-hidden="true" />
          <span>Accès réservé aux membres autorisés de l&apos;organisation</span>
        </div>
      </aside>

      {/* Formulaire d'authentification */}
      <main className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-10 flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-950 text-white">
              <Wrench className="h-5 w-5 text-orange-400" aria-hidden="true" />
            </span>
            <p className="text-2xl font-bold text-blue-950">
              Tool<span className="text-orange-500">Share.</span>
            </p>
          </div>

          <div className="mb-8">
            <p className="text-orange-600 font-semibold text-xs uppercase tracking-widest mb-2">
              Espace membre
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-2">
              Connexion
            </h1>
            <p className="text-slate-600">
              Entrez vos identifiants pour accéder à votre espace ToolShare.
            </p>
          </div>

          {serverError && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm text-red-800"
            >
              <AlertCircle
                className="h-5 w-5 shrink-0 text-red-600 mt-0.5"
                aria-hidden="true"
              />
              <span>{serverError}</span>
            </div>
          )}

          <form
            method="post"
            action="/api/auth/login"
            onSubmit={handleSubmit}
            noValidate
            className="space-y-5"
          >
            {/* Adresse e-mail */}
            <div>
              <label
                htmlFor={emailId}
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Adresse e-mail{' '}
                <span className="text-orange-600" aria-hidden="true">
                  *
                </span>
              </label>
              <p id={emailHintId} className="text-xs text-slate-500 mb-1.5">
                Format attendu : nom@exemple.com
              </p>
              <input
                ref={emailRef}
                id={emailId}
                name="email"
                type="email"
                value={email}
                onChange={handleEmailChange}
                onBlur={() => handleBlur('email')}
                placeholder="utilisateur@exemple.com"
                autoComplete="username"
                spellCheck={false}
                enterKeyHint="next"
                required
                aria-invalid={fieldErrors.email ? 'true' : 'false'}
                aria-describedby={emailDescribedBy}
                className={`field-input w-full min-h-[48px] px-4 py-3 rounded-xl border bg-white text-slate-900 transition ${
                  fieldErrors.email
                    ? 'border-red-500 bg-red-50'
                    : 'border-slate-300 focus:border-blue-600'
                }`}
              />
              {fieldErrors.email && (
                <p
                  id={emailErrorId}
                  className="mt-1.5 flex items-center gap-1.5 text-sm text-red-700"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{fieldErrors.email}</span>
                </p>
              )}
            </div>

            {/* Mot de passe */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor={passwordId}
                  className="text-sm font-semibold text-slate-800"
                >
                  Mot de passe{' '}
                  <span className="text-orange-600" aria-hidden="true">
                    *
                  </span>
                </label>
              </div>

              <div className="relative">
                <input
                  ref={passwordRef}
                  id={passwordId}
                  name="motDePasse"
                  type={showPassword ? 'text' : 'password'}
                  value={motDePasse}
                  onChange={handlePasswordChange}
                  onBlur={() => handleBlur('motDePasse')}
                  placeholder="Entrez votre mot de passe"
                  autoComplete="current-password"
                  enterKeyHint="done"
                  required
                  aria-invalid={fieldErrors.motDePasse ? 'true' : 'false'}
                  aria-describedby={
                    fieldErrors.motDePasse ? passwordErrorId : undefined
                  }
                  className={`field-input w-full min-h-[48px] pl-4 pr-12 py-3 rounded-xl border bg-white text-slate-900 transition ${
                    fieldErrors.motDePasse
                      ? 'border-red-500 bg-red-50'
                      : 'border-slate-300 focus:border-blue-600'
                  }`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-pressed={showPassword}
                  aria-label={
                    showPassword
                      ? 'Masquer le mot de passe'
                      : 'Afficher le mot de passe'
                  }
                  className="absolute right-2 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-blue-900 transition"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <Eye className="h-5 w-5" aria-hidden="true" />
                  )}
                </button>
              </div>

              {fieldErrors.motDePasse && (
                <p
                  id={passwordErrorId}
                  className="mt-1.5 flex items-center gap-1.5 text-sm text-red-700"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{fieldErrors.motDePasse}</span>
                </p>
              )}
            </div>

            {/* Rester connecté */}
            <div className="flex items-center gap-2.5 pt-1">
              <input
                type="checkbox"
                id={rememberId}
                name="remember"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="h-4 w-4 rounded accent-blue-700"
              />
              <label
                htmlFor={rememberId}
                className="text-sm text-slate-700 select-none cursor-pointer"
              >
                Rester connecté sur cet appareil
              </label>
            </div>

            {/* Bouton de connexion */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full min-h-[48px] py-3.5 px-5 rounded-xl bg-blue-950 text-white font-semibold hover:bg-orange-500 disabled:opacity-60 disabled:cursor-not-allowed transition duration-200 shadow-lg shadow-blue-950/10 cursor-pointer"
            >
              {isSubmitting ? 'Connexion en cours…' : 'Se connecter →'}
            </button>
          </form>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center" aria-hidden="true">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center">
              <span className="inline-flex items-center gap-1.5 bg-slate-50 px-4 text-xs font-medium uppercase tracking-wider text-slate-500">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                Accès sécurisé
              </span>
            </div>
          </div>

          <p className="text-center text-sm text-slate-600">
            Pas encore de compte ?{' '}
            <span className="font-medium text-slate-800">
              Contactez votre administrateur ou gestionnaire de magasin.
            </span>
          </p>

          <footer className="text-center text-xs text-slate-500 mt-10">
            © 2026 ToolShare. Tous droits réservés.
          </footer>
        </div>
      </main>
    </div>
  );
}

export default Login;
