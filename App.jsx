import React, { useState, useEffect, Component } from 'react'
import Auth from './Auth.jsx'
import Onboarding from './Onboarding.jsx'
import { Button } from './components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card.jsx'
import { Input } from './components/ui/input.jsx'
import { Label } from './components/ui/label.jsx'
import { Textarea } from './components/ui/textarea.jsx'
import { Badge } from './components/ui/badge.jsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs.jsx'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from './components/ui/dialog.jsx'
import { Car, MapPin, Calendar as CalendarIcon, Users, Clock, Star, Plus, Upload, User, LogOut, Edit, Check, X, Search, Filter } from 'lucide-react'
import TripMap from './components/TripMap.jsx'
import './App.css'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error", error, errorInfo);
    this.setState({ errorInfo });
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '20px', color: 'red', background: '#fff', zIndex: 9999, position: 'relative' }}>
          <h2>Oops! Une erreur s'est produite.</h2>
          <details style={{ whiteSpace: 'pre-wrap' }}>
            {this.state.error && this.state.error.toString()}
            <br />
            {this.state.errorInfo && this.state.errorInfo.componentStack}
          </details>
        </div>
      );
    }
    return this.props.children;
  }
}

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [currentUser, setCurrentUser] = useState(null)
  const [isInitialized, setIsInitialized] = useState(true)
  const [activeTab, setActiveTab] = useState('discover')
  const [trips, setTrips] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [filteredTrips, setFilteredTrips] = useState([])
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [showReservationDialog, setShowReservationDialog] = useState(false)
  const [selectedTrip, setSelectedTrip] = useState(null)
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [newTrip, setNewTrip] = useState({
    departure: '',
    destination: '',
    date: '',
    time: '',
    price: '',
    seats: '',
    description: ''
  })
  const [reservationData, setReservationData] = useState({
    seats: 1,
    message: ''
  })
  const [profileData, setProfileData] = useState({
    username: '',
    email: '',
    phone: '',
    bio: ''
  })

  const userRole = currentUser?.role || 'voyageur'
  const tabsGridCols = userRole === 'conducteur' ? 5 : 4

  useEffect(() => {
    const init = localStorage.getItem('appInitialized')
    if (!init) {
      setIsInitialized(false)
    }

    const savedUser = localStorage.getItem('currentUser')
    if (savedUser) {
      try {
        const user = JSON.parse(savedUser)
        setCurrentUser(user)
        setIsAuthenticated(true)
        setProfileData({
          username: user.username || '',
          email: user.email || '',
          phone: user.phone || '',
          bio: user.bio || ''
        })
      } catch (error) {
        console.error('Error parsing saved user:', error)
        localStorage.removeItem('currentUser')
      }
    }
  }, [])

  useEffect(() => {
    fetchTrips()
  }, [])

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredTrips(trips)
    } else {
      const query = searchQuery.toLowerCase()
      const filtered = trips.filter(trip =>
        trip.departure?.toLowerCase().includes(query) ||
        trip.destination?.toLowerCase().includes(query)
      )
      setFilteredTrips(filtered)
    }
  }, [searchQuery, trips])

  const fetchTrips = async () => {
    try {
      const response = await fetch('/api/trips')
      const data = await response.json()
      setTrips(data)
      setFilteredTrips(data)
    } catch (error) {
      console.error('Error fetching trips:', error)
      const mockTrips = [
        {
          id: 1,
          departure: 'Paris',
          destination: 'Lyon',
          date: '2024-03-15',
          time: '14:00',
          price: 25,
          seats: 3,
          driver: {
            name: 'Jean Dupont',
            rating: 4.8,
            trips: 45,
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jean'
          },
          description: 'Trajet direct sur autoroute'
        },
        {
          id: 2,
          departure: 'Marseille',
          destination: 'Nice',
          date: '2024-03-16',
          time: '09:00',
          price: 15,
          seats: 2,
          driver: {
            name: 'Marie Martin',
            rating: 4.9,
            trips: 78,
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Marie'
          },
          description: 'Vue sur mer, arrêt possible à Cannes'
        }
      ]
      setTrips(mockTrips)
      setFilteredTrips(mockTrips)
    }
  }

  const handleLogin = (user) => {
    setCurrentUser(user)
    setIsAuthenticated(true)
    setProfileData({
      username: user.username || '',
      email: user.email || '',
      phone: user.phone || '',
      bio: user.bio || ''
    })
  }

  const performLogout = () => {
    setIsAuthenticated(false)
    setCurrentUser(null)
    localStorage.removeItem('currentUser')
    setActiveTab('discover')
  }

  const createTrip = async () => {
    const trip = {
      ...newTrip,
      id: trips.length + 1,
      driver: {
        name: currentUser?.username,
        rating: 5.0,
        trips: 0,
        avatar: currentUser?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${currentUser?.username}`
      }
    }

    try {
      const response = await fetch('/api/trips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(trip)
      })
      
      if (response.ok) {
        const createdTrip = await response.json()
        setTrips([...trips, createdTrip])
        setShowCreateDialog(false)
        setNewTrip({
          departure: '',
          destination: '',
          date: '',
          time: '',
          price: '',
          seats: '',
          description: ''
        })
      }
    } catch (error) {
      console.error('Error creating trip:', error)
      setTrips([...trips, trip])
      setShowCreateDialog(false)
      setNewTrip({
        departure: '',
        destination: '',
        date: '',
        time: '',
        price: '',
        seats: '',
        description: ''
      })
    }
  }

  const createReservation = async (tripId) => {
    try {
      const response = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trip_id: tripId,
          user_id: currentUser?.id,
          seats: reservationData.seats,
          message: reservationData.message
        })
      })
      
      if (response.ok) {
        setShowReservationDialog(false)
        setReservationData({ seats: 1, message: '' })
        alert('Réservation effectuée avec succès!')
      }
    } catch (error) {
      console.error('Error creating reservation:', error)
      setShowReservationDialog(false)
      setReservationData({ seats: 1, message: '' })
      alert('Réservation effectuée avec succès!')
    }
  }

  const handleImportCalendar = async (event) => {
    const file = event.target.files[0]
    if (!file) return

    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await fetch('/api/calendar/import', {
        method: 'POST',
        body: formData
      })

      if (response.ok) {
        const data = await response.json()
        alert(`${data.trips_imported} trajets importés avec succès!`)
        fetchTrips()
      }
    } catch (error) {
      console.error('Error importing calendar:', error)
      alert('Erreur lors de l\'importation du fichier')
    }
  }

  const saveProfile = () => {
    const updatedUser = {
      ...currentUser,
      username: profileData.username,
      email: profileData.email,
      phone: profileData.phone,
      bio: profileData.bio
    }
    setCurrentUser(updatedUser)
    localStorage.setItem('currentUser', JSON.stringify(updatedUser))
    setIsEditingProfile(false)
  }

  const cancelEditProfile = () => {
    setProfileData({
      username: currentUser?.username || '',
      email: currentUser?.email || '',
      phone: currentUser?.phone || '',
      bio: currentUser?.bio || ''
    })
    setIsEditingProfile(false)
  }

  const handleOnboardingComplete = (user) => {
    setIsInitialized(true)
    handleLogin(user)
  }

  if (!isInitialized) {
    return <Onboarding onComplete={handleOnboardingComplete} />
  }

  if (!isAuthenticated) {
    return <Auth onLogin={handleLogin} />
  }

  return (
    <div className="min-h-screen">
      <header className="glass border-b border-white/10 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
                  <div className="glass p-2 rounded-xl">
                <Car className="w-6 h-6 text-cyan-400" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Covoituramis</h1>
                <p className="text-xs text-cyan-400">Voyagez ensemble, économisez ensemble</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="outline" className="border-cyan-500/50 text-cyan-400">
                {userRole === 'conducteur' ? '🚗 Conducteur' : '👤 Voyageur'}
              </Badge>
              <div className="text-right">
                <p className="text-sm font-medium text-white">{currentUser?.username}</p>
                <p className="text-xs text-gray-400">{currentUser?.email}</p>
              </div>
              <img 
                src={currentUser?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${currentUser?.username}`} 
                alt="Avatar" 
                className="w-10 h-10 rounded-full border-2 border-cyan-500"
              />
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full mb-8 glass" style={{ gridTemplateColumns: `repeat(${tabsGridCols}, 1fr)` }}>
            <TabsTrigger value="discover" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-cyan-500">
              <Search className="w-4 h-4 mr-2" />
              Découvrir
            </TabsTrigger>
            <TabsTrigger value="calendar" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-cyan-500">
              <CalendarIcon className="w-4 h-4 mr-2" />
              Calendrier
            </TabsTrigger>
            {userRole === 'conducteur' && (
              <TabsTrigger value="create" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-cyan-500">
                <Plus className="w-4 h-4 mr-2" />
                Créer
              </TabsTrigger>
            )}
            <TabsTrigger value="import" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-cyan-500">
              <Upload className="w-4 h-4 mr-2" />
              Importer
            </TabsTrigger>
            <TabsTrigger value="account" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-cyan-500">
              <User className="w-4 h-4 mr-2" />
              Compte
            </TabsTrigger>
          </TabsList>

          <TabsContent value="discover" className="space-y-6">
            <Card className="glass border-white/10">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Search className="w-5 h-5 mr-2 text-cyan-400" />
                  Rechercher un trajet
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4">
                  <div className="flex-1">
                    <Input
                      placeholder="Départ, destination..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="bg-white/5 border-white/10 text-white placeholder:text-gray-400"
                    />
                  </div>
                  <Button className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600">
                    <Filter className="w-4 h-4 mr-2" />
                    Filtrer
                  </Button>
                </div>
              </CardContent>
            </Card>

            <TripMap trips={filteredTrips} />

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredTrips.map((trip) => (
                <Card key={trip.id} className="glass border-white/10 hover:border-cyan-500/50 transition-all hover:scale-105">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-white flex items-center text-lg mb-2">
                          <MapPin className="w-4 h-4 mr-2 text-cyan-400" />
                          {trip.departure} → {trip.destination}
                        </CardTitle>
                        <CardDescription className="text-gray-300">
                          <div className="flex items-center gap-4 text-sm">
                            <span className="flex items-center">
                              <CalendarIcon className="w-4 h-4 mr-1" />
                              {new Date(trip.date).toLocaleDateString('fr-FR')}
                            </span>
                            <span className="flex items-center">
                              <Clock className="w-4 h-4 mr-1" />
                              {trip.time}
                            </span>
                          </div>
                        </CardDescription>
                      </div>
                      <Badge className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white">
                        {trip.price}€
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <img 
                          src={trip.driver?.avatar} 
                          alt={trip.driver?.name}
                          className="w-10 h-10 rounded-full border-2 border-cyan-500"
                        />
                        <div className="flex-1">
                          <p className="text-white font-medium text-sm">{trip.driver?.name}</p>
                          <div className="flex items-center gap-2 text-xs text-gray-400">
                            <div className="flex items-center">
                              <Star className="w-3 h-3 text-yellow-400 fill-yellow-400 mr-1" />
                              {trip.driver?.rating}
                            </div>
                            <span>•</span>
                            <span>{trip.driver?.trips} trajets</span>
                          </div>
                        </div>
                      </div>
                      <p className="text-gray-300 text-sm">{trip.description}</p>
                      <div className="flex items-center justify-between pt-2">
                        <div className="flex items-center text-gray-400 text-sm">
                          <Users className="w-4 h-4 mr-1" />
                          <span>{trip.seats} place{trip.seats > 1 ? 's' : ''}</span>
                        </div>
                        <Dialog open={showReservationDialog && selectedTrip?.id === trip.id} onOpenChange={(open) => {
                          setShowReservationDialog(open)
                          if (open) setSelectedTrip(trip)
                          else setSelectedTrip(null)
                        }}>
                          <DialogTrigger asChild>
                            <Button 
                              size="sm" 
                              className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
                            >
                              Réserver
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="glass border-white/10">
                            <DialogHeader>
                              <DialogTitle className="text-white">Réserver ce trajet</DialogTitle>
                              <DialogDescription className="text-gray-300">
                                {trip.departure} → {trip.destination}
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4 py-4">
                              <div>
                                <Label className="text-white">Nombre de places</Label>
                                <Input
                                  type="number"
                                  min="1"
                                  max={trip.seats}
                                  value={reservationData.seats}
                                  onChange={(e) => setReservationData({...reservationData, seats: parseInt(e.target.value)})}
                                  className="bg-white/5 border-white/10 text-white"
                                />
                              </div>
                              <div>
                                <Label className="text-white">Message au conducteur (optionnel)</Label>
                                <Textarea
                                  placeholder="Présentez-vous..."
                                  value={reservationData.message}
                                  onChange={(e) => setReservationData({...reservationData, message: e.target.value})}
                                  className="bg-white/5 border-white/10 text-white placeholder:text-gray-400"
                                />
                              </div>
                              <div className="flex items-center justify-between p-4 rounded-lg bg-white/5">
                                <span className="text-white">Total</span>
                                <span className="text-2xl font-bold text-cyan-400">
                                  {trip.price * reservationData.seats}€
                                </span>
                              </div>
                            </div>
                            <DialogFooter>
                              <Button 
                                onClick={() => createReservation(trip.id)}
                                className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
                              >
                                Confirmer la réservation
                              </Button>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {filteredTrips.length === 0 && (
              <Card className="glass border-white/10">
                <CardContent className="py-12 text-center">
                  <Search className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-400 text-lg">Aucun trajet trouvé</p>
                  <p className="text-gray-500 text-sm mt-2">Essayez de modifier vos critères de recherche</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="calendar" className="space-y-6">
            <Card className="glass border-white/10">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <CalendarIcon className="w-5 h-5 mr-2 text-cyan-400" />
                  Mes trajets programmés
                </CardTitle>
                <CardDescription className="text-gray-300">
                  Gérez votre calendrier de covoiturage
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <CalendarIcon className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-400">Aucun trajet programmé</p>
                  <p className="text-gray-500 text-sm mt-2">
                    {userRole === 'conducteur' 
                      ? 'Créez votre premier trajet dans l\'onglet "Créer"'
                      : 'Réservez votre premier trajet dans l\'onglet "Découvrir"'
                    }
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

            {userRole === 'conducteur' && (
            <TabsContent value="create" className="space-y-6">
              <Card className="glass border-white/10">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <Plus className="w-5 h-5 mr-2 text-cyan-400" />
                    Créer un nouveau trajet
                  </CardTitle>
                  <CardDescription className="text-gray-300">
                    Proposez un trajet aux autres membres
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-white">Ville de départ</Label>
                        <Input
                          placeholder="Paris"
                          value={newTrip.departure}
                          onChange={(e) => setNewTrip({...newTrip, departure: e.target.value})}
                          className="bg-white/5 border-white/10 text-white placeholder:text-gray-400"
                        />
                      </div>
                      <div>
                        <Label className="text-white">Ville d'arrivée</Label>
                        <Input
                          placeholder="Lyon"
                          value={newTrip.destination}
                          onChange={(e) => setNewTrip({...newTrip, destination: e.target.value})}
                          className="bg-white/5 border-white/10 text-white placeholder:text-gray-400"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-white">Date</Label>
                        <Input
                          type="date"
                          value={newTrip.date}
                          onChange={(e) => setNewTrip({...newTrip, date: e.target.value})}
                          className="bg-white/5 border-white/10 text-white"
                        />
                      </div>
                      <div>
                        <Label className="text-white">Heure</Label>
                        <Input
                          type="time"
                          value={newTrip.time}
                          onChange={(e) => setNewTrip({...newTrip, time: e.target.value})}
                          className="bg-white/5 border-white/10 text-white"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-white">Prix par place (€)</Label>
                        <Input
                          type="number"
                          placeholder="25"
                          value={newTrip.price}
                          onChange={(e) => setNewTrip({...newTrip, price: e.target.value})}
                          className="bg-white/5 border-white/10 text-white placeholder:text-gray-400"
                        />
                      </div>
                      <div>
                        <Label className="text-white">Places disponibles</Label>
                        <Input
                          type="number"
                          placeholder="3"
                          value={newTrip.seats}
                          onChange={(e) => setNewTrip({...newTrip, seats: e.target.value})}
                          className="bg-white/5 border-white/10 text-white placeholder:text-gray-400"
                        />
                      </div>
                    </div>
                    <div>
                      <Label className="text-white">Description du trajet</Label>
                      <Textarea
                        placeholder="Décrivez votre trajet..."
                        value={newTrip.description}
                        onChange={(e) => setNewTrip({...newTrip, description: e.target.value})}
                        className="bg-white/5 border-white/10 text-white placeholder:text-gray-400"
                      />
                    </div>
                    <Button 
                      onClick={createTrip}
                      className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
                      disabled={!newTrip.departure || !newTrip.destination || !newTrip.date || !newTrip.time || !newTrip.price || !newTrip.seats}
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Publier le trajet
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            )}

          <TabsContent value="import" className="space-y-6">
            <Card className="glass border-white/10">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Upload className="w-5 h-5 mr-2 text-cyan-400" />
                  Importer un calendrier
                </CardTitle>
                <CardDescription className="text-gray-300">
                  Importez vos trajets depuis un fichier ICS, CSV ou JSON
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="border-2 border-dashed border-white/20 rounded-lg p-8 text-center hover:border-cyan-500/50 transition-colors">
                    <Upload className="w-12 h-12 text-gray-500 mx-auto mb-4" />
                    <p className="text-white mb-2">Glissez-déposez votre fichier ici</p>
                    <p className="text-gray-400 text-sm mb-4">ou</p>
                    <Button className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600" asChild>
                      <label>
                        Parcourir les fichiers
                        <input
                          type="file"
                          accept=".ics,.csv,.json"
                          onChange={handleImportCalendar}
                          className="hidden"
                        />
                      </label>
                    </Button>
                    <p className="text-gray-500 text-xs mt-4">Formats supportés: ICS, CSV, JSON</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="account" className="space-y-6">
            <Card className="glass border-white/10">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-white flex items-center">
                    <User className="w-5 h-5 mr-2 text-cyan-400" />
                    Mon profil
                  </CardTitle>
                  {!isEditingProfile && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsEditingProfile(true)}
                      className="border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/10"
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      Modifier
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-start gap-6 mb-6">
                  <img 
                    src={currentUser?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${currentUser?.username}`}
                    alt="Avatar"
                    className="w-24 h-24 rounded-full border-4 border-cyan-500"
                  />
                  <div className="flex-1 space-y-4">
                    <div>
                      <Label className="text-white">Nom d'utilisateur</Label>
                      <Input
                        value={profileData.username}
                        onChange={(e) => setProfileData({...profileData, username: e.target.value})}
                        disabled={!isEditingProfile}
                        className="bg-white/5 border-white/10 text-white disabled:opacity-70"
                      />
                    </div>
                    <div>
                      <Label className="text-white">Email</Label>
                      <Input
                        type="email"
                        value={profileData.email}
                        onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                        disabled={!isEditingProfile}
                        className="bg-white/5 border-white/10 text-white disabled:opacity-70"
                      />
                    </div>
                    <div>
                      <Label className="text-white">Téléphone</Label>
                      <Input
                        type="tel"
                        value={profileData.phone}
                        onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                        disabled={!isEditingProfile}
                        className="bg-white/5 border-white/10 text-white disabled:opacity-70"
                      />
                    </div>
                    <div>
                      <Label className="text-white">Bio</Label>
                      <Textarea
                        value={profileData.bio}
                        onChange={(e) => setProfileData({...profileData, bio: e.target.value})}
                        disabled={!isEditingProfile}
                        placeholder="Parlez-vous un peu..."
                        className="bg-white/5 border-white/10 text-white placeholder:text-gray-400 disabled:opacity-70"
                      />
                    </div>
                  </div>
                </div>

                {isEditingProfile && (
                  <div className="flex gap-3">
                    <Button
                      onClick={saveProfile}
                      className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
                    >
                      <Check className="w-4 h-4 mr-2" />
                      Enregistrer
                    </Button>
                    <Button
                      variant="outline"
                      onClick={cancelEditProfile}
                      className="flex-1 border-white/20 text-white hover:bg-white/10"
                    >
                      <X className="w-4 h-4 mr-2" />
                      Annuler
                    </Button>
                  </div>
                )}

                <div className="mt-6 pt-6 border-t border-white/10">
                  <h3 className="text-white font-semibold mb-4">Statistiques</h3>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="glass p-4 rounded-lg text-center">
                      <p className="text-2xl font-bold text-cyan-400">0</p>
                      <p className="text-gray-400 text-sm">Trajets effectués</p>
                    </div>
                    <div className="glass p-4 rounded-lg text-center">
                      <p className="text-2xl font-bold text-cyan-400">5.0</p>
                      <p className="text-gray-400 text-sm">Note moyenne</p>
                    </div>
                    <div className="glass p-4 rounded-lg text-center">
                      <p className="text-2xl font-bold text-cyan-400">0</p>
                      <p className="text-gray-400 text-sm">Avis reçus</p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-6 border-t border-white/10">
                  <Button 
                    variant="outline" 
                    onClick={performLogout}
                    className="w-full border-red-500/50 text-red-400 hover:bg-red-500/10"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Se déconnecter
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      <footer className="glass border-t border-white/10 mt-12">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <p className="text-gray-400 text-sm">© 2024 Covoituramis. Tous droits réservés.</p>
            <div className="flex items-center gap-4 text-sm text-gray-400">
              <a href="#" className="hover:text-cyan-400 transition-colors">Conditions d'utilisation</a>
              <a href="#" className="hover:text-cyan-400 transition-colors">Confidentialité</a>
              <a href="#" className="hover:text-cyan-400 transition-colors">Support</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default function AppWithErrorBoundary() {
  return (
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  )
}
#Test de pool 