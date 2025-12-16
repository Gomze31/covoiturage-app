import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card.jsx'
import { Input } from './components/ui/input.jsx'
import { Label } from './components/ui/label.jsx'
import { Button } from './components/ui/button.jsx'
import { Car, User, Mail, Lock, Eye, EyeOff } from 'lucide-react'

function Auth({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [role, setRole] = useState('voyageur')
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    // Validation
    if (!isLogin) {
      if (formData.password !== formData.confirmPassword) {
        setError('Les mots de passe ne correspondent pas')
        setLoading(false)
        return
      }
      if (formData.password.length < 6) {
        setError('Le mot de passe doit contenir au moins 6 caractères')
        setLoading(false)
        return
      }
    }

    // Simulation d'appel API
    setTimeout(() => {
      const user = {
        id: Date.now(),
        username: formData.username || formData.email.split('@')[0],
        email: formData.email,
        phone: formData.phone || '0123456789',
        role,
        avatar: `https://ui-avatars.com/api/?name=${formData.username || 'User'}&background=3b82f6&color=fff`,
        memberSince: new Date().getFullYear(),
        rating: 4.8,
        reviewCount: isLogin ? 24 : 0
      }
      
      localStorage.setItem('currentUser', JSON.stringify(user))
      onLogin(user)
      setLoading(false)
    }, 1000)
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  return (
    <div className="auth-container">
      <div className="auth-background"></div>
      
      <div className="auth-content">
        {/* Logo et titre */}
        <div className="auth-header">
          <div className="logo-circle">
            <Car size={48} strokeWidth={2} />
          </div>
          <h1 className="auth-title">CovoiturAmis</h1>
          <p className="auth-subtitle">Voyagez ensemble, économisez ensemble</p>
        </div>

        {/* Formulaire */}
        <Card className="auth-card">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold">
              {isLogin ? 'Connexion' : 'Créer un compte'}
            </CardTitle>
            <CardDescription>
              {isLogin 
                ? 'Connectez-vous pour accéder à votre compte'
                : 'Rejoignez notre communauté de covoitureurs'
              }
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Choix du rôle */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2 text-white/80">Choisissez votre rôle</Label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole('voyageur')}
                    className={`rounded-xl border px-4 py-3 text-sm font-semibold transition-all ${role === 'voyageur' ? 'border-cyan-400 bg-cyan-500/10 text-white shadow-[0_10px_30px_rgba(59,130,246,0.35)]' : 'border-white/10 bg-white/5 text-white/70 hover:border-cyan-400/50'}`}
                  >
                    🧳 Voyageur
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('conducteur')}
                    className={`rounded-xl border px-4 py-3 text-sm font-semibold transition-all ${role === 'conducteur' ? 'border-emerald-400 bg-emerald-500/10 text-white shadow-[0_10px_30px_rgba(16,185,129,0.35)]' : 'border-white/10 bg-white/5 text-white/70 hover:border-emerald-400/50'}`}
                  >
                    🚗 Conducteur
                  </button>
                </div>
                <p className="text-xs text-gray-400">Vous pourrez changer de rôle plus tard dans l'onglet Compte.</p>
              </div>

              {/* Username (Inscription uniquement) */}
              {!isLogin && (
                <div className="space-y-2">
                  <Label htmlFor="username" className="flex items-center gap-2">
                    <User size={16} />
                    Nom d'utilisateur
                  </Label>
                  <Input
                    id="username"
                    name="username"
                    type="text"
                    placeholder="jean_dupont"
                    value={formData.username}
                    onChange={handleChange}
                    required
                    className="auth-input"
                  />
                </div>
              )}

              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email" className="flex items-center gap-2">
                  <Mail size={16} />
                  Email
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="jean@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="auth-input"
                />
              </div>

              {/* Téléphone (Inscription uniquement) */}
              {!isLogin && (
                <div className="space-y-2">
                  <Label htmlFor="phone" className="flex items-center gap-2">
                    <User size={16} />
                    Téléphone (optionnel)
                  </Label>
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    placeholder="0612345678"
                    value={formData.phone}
                    onChange={handleChange}
                    className="auth-input"
                  />
                </div>
              )}

              {/* Password */}
              <div className="space-y-2">
                <Label htmlFor="password" className="flex items-center gap-2">
                  <Lock size={16} />
                  Mot de passe
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    className="auth-input pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Confirm Password (Inscription uniquement) */}
              {!isLogin && (
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="flex items-center gap-2">
                    <Lock size={16} />
                    Confirmer le mot de passe
                  </Label>
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                    className="auth-input"
                  />
                </div>
              )}

              {/* Error Message */}
              {error && (
                <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-3 text-red-400 text-sm">
                  {error}
                </div>
              )}

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={loading}
                className="w-full auth-button"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="spinner"></div>
                    {isLogin ? 'Connexion...' : 'Inscription...'}
                  </span>
                ) : (
                  isLogin ? 'Se connecter' : "S'inscrire"
                )}
              </Button>
            </form>

            {/* Toggle Login/Register */}
            <div className="mt-6 text-center">
              <p className="text-gray-400 text-sm">
                {isLogin ? "Vous n'avez pas de compte ?" : 'Vous avez déjà un compte ?'}
                <button
                  onClick={() => {
                    setIsLogin(!isLogin)
                    setError('')
                    setFormData({
                      username: '',
                      email: '',
                      password: '',
                      confirmPassword: '',
                      phone: ''
                    })
                  }}
                  className="ml-2 text-cyan-400 hover:text-cyan-300 font-semibold transition-colors"
                >
                  {isLogin ? "S'inscrire" : 'Se connecter'}
                </button>
              </p>
            </div>

            {/* Forgot Password */}
            {isLogin && (
              <div className="mt-4 text-center">
                <button className="text-sm text-gray-400 hover:text-cyan-400 transition-colors">
                  Mot de passe oublié ?
                </button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Features */}
        <div className="auth-features">
          <div className="feature-item">
            <div className="feature-icon">🚗</div>
            <p>Trajets sécurisés</p>
          </div>
          <div className="feature-item">
            <div className="feature-icon">💰</div>
            <p>Économies garanties</p>
          </div>
          <div className="feature-item">
            <div className="feature-icon">🌍</div>
            <p>Éco-responsable</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Auth
