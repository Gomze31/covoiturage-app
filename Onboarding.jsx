import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card.jsx'
import { Input } from './components/ui/input.jsx'
import { Label } from './components/ui/label.jsx'
import { Button } from './components/ui/button.jsx'
import { User, Mail, Lock, Rocket } from 'lucide-react'
import './App.css'

function Onboarding({ onComplete }) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: ''
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    setLoading(true)
    
    // Simulation du temps de création
    setTimeout(() => {
      const firstUser = {
        id: 1,
        username: formData.username,
        email: formData.email,
        role: 'conducteur', // Le premier utilisateur devient conducteur (admin de base) par défaut
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${formData.username}`,
        isFirstUser: true,
        rating: 5.0,
        trips: 0
      }
      
      // Marquer l'application comme initialisée
      localStorage.setItem('appInitialized', 'true')
      // Connecter l'utilisateur
      localStorage.setItem('currentUser', JSON.stringify(firstUser))
      
      onComplete(firstUser)
    }, 1500)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
      {/* Background decoratif */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 to-cyan-900/20 z-0"></div>
      
      <Card className="w-full max-w-md glass border-white/10 relative z-10 shadow-2xl shadow-cyan-500/10">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto bg-gradient-to-r from-blue-500 to-cyan-500 w-16 h-16 rounded-full flex items-center justify-center mb-4 shadow-lg shadow-cyan-500/30">
            <Rocket className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-3xl text-white font-bold">Bienvenue !</CardTitle>
          <CardDescription className="text-gray-300 text-base mt-2">
            C'est votre premier lancement. Créons le profil administrateur pour démarrer.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label className="text-white flex items-center gap-2">
                <User className="w-4 h-4 text-cyan-400" />
                Nom d'utilisateur
              </Label>
              <Input 
                required 
                placeholder="Ex: Admin, Yannis..." 
                className="bg-white/5 border-white/10 text-white placeholder:text-gray-500"
                value={formData.username}
                onChange={(e) => setFormData({...formData, username: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-white flex items-center gap-2">
                <Mail className="w-4 h-4 text-cyan-400" />
                Adresse Email
              </Label>
              <Input 
                type="email" 
                required 
                placeholder="admin@covoituramis.fr" 
                className="bg-white/5 border-white/10 text-white placeholder:text-gray-500"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-white flex items-center gap-2">
                <Lock className="w-4 h-4 text-cyan-400" />
                Mot de passe
              </Label>
              <Input 
                type="password" 
                required 
                placeholder="••••••••" 
                className="bg-white/5 border-white/10 text-white placeholder:text-gray-500"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
              />
            </div>
            <Button 
              type="submit" 
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white mt-6 h-12 text-lg transition-all"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Création de l'espace...
                </span>
              ) : (
                "Démarrer l'application"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

export default Onboarding
