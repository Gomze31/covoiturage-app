import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog.jsx'
import { Car, MapPin, Clock, Users, Plus, Search, Calendar, CalendarPlus, Download, Upload, FileUp, Trash2, Star, MessageCircle, User, Settings, LogOut, Edit2, Mail, Phone, MapIcon, Award } from 'lucide-react'
import './App.css'

function App() {
  const [trips, setTrips] = useState([])
  const [users, setUsers] = useState([])
  const [currentUser, setCurrentUser] = useState(null)
  const [searchFilters, setSearchFilters] = useState({
    departure_city: '',
    arrival_city: '',
    departure_date: ''
  })
  const [newTrip, setNewTrip] = useState({
    departure_city: '',
    arrival_city: '',
    departure_address: '',
    arrival_address: '',
    departure_time: '',
    available_seats: 1,
    price_per_seat: 0,
    description: ''
  })
  const [reservationData, setReservationData] = useState({
    tripId: null,
    seats: 1,
    message: ''
  })
  const [activeTab, setActiveTab] = useState('discover')
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [editedUser, setEditedUser] = useState(null)

  // Initialize mock data
  useEffect(() => {
    const mockUsers = [
      { id: 1, username: 'Alice Martin', email: 'alice@example.com', phone: '0123456789', avatar: '👩' },
      { id: 2, username: 'Bob Dupont', email: 'bob@example.com', phone: '0987654321', avatar: '👨' },
      { id: 3, username: 'Charlie Durand', email: 'charlie@example.com', phone: '0147258369', avatar: '👨' }
    ]
    setUsers(mockUsers)
    setCurrentUser(mockUsers[0])
    
    const mockTrips = [
      {
        id: 1,
        driver_id: 2,
        driver: mockUsers[1],
        departure_city: 'Paris',
        arrival_city: 'Lyon',
        departure_address: 'Gare de Lyon, Paris',
        arrival_address: 'Perrache, Lyon',
        departure_time: new Date(Date.now() + 86400000).toISOString(),
        available_seats: 3,
        price_per_seat: 25,
        description: 'Trajet direct, non-fumeur, musique classique',
        reservations: []
      },
      {
        id: 2,
        driver_id: 3,
        driver: mockUsers[2],
        departure_city: 'Marseille',
        arrival_city: 'Nice',
        departure_address: 'Centre Bourse, Marseille',
        arrival_address: 'Gare Nice-Ville',
        departure_time: new Date(Date.now() + 172800000).toISOString(),
        available_seats: 2,
        price_per_seat: 20,
        description: 'Côte d\'Azur express',
        reservations: []
      }
    ]
    setTrips(mockTrips)
  }, [])

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await fetch('/api/calendar/import', {
        method: 'POST',
        body: formData,
        headers: { 'User-ID': currentUser?.id || 1 }
      })

      if (response.ok) {
        const data = await response.json()
        setTrips([...trips, ...data.imported_trips])
        alert(`${data.imported_trips.length} trajet(s) importé(s) avec succès!`)
      } else {
        alert('Erreur lors de l\'importation du fichier')
      }
    } catch (error) {
      console.error('Erreur:', error)
      alert('Erreur lors du traitement du fichier')
    }
  }

  const createTrip = async (e) => {
    e.preventDefault()
    try {
      const response = await fetch('/api/trips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newTrip,
          driver_id: currentUser.id
        })
      })

      if (response.ok) {
        const trip = await response.json()
        setTrips([...trips, trip])
        setNewTrip({
          departure_city: '',
          arrival_city: '',
          departure_address: '',
          arrival_address: '',
          departure_time: '',
          available_seats: 1,
          price_per_seat: 0,
          description: ''
        })
        alert('Trajet créé avec succès!')
      }
    } catch (error) {
      console.error('Erreur:', error)
    }
  }

  const createReservation = async (tripId) => {
    try {
      const response = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trip_id: tripId,
          passenger_id: currentUser.id,
          seats_reserved: reservationData.seats,
          message: reservationData.message
        })
      })

      if (response.ok) {
        alert('Réservation effectuée! 🎉')
        setReservationData({ tripId: null, seats: 1, message: '' })
      }
    } catch (error) {
      console.error('Erreur:', error)
    }
  }

  const downloadCalendar = async (tripId) => {
    try {
      const response = await fetch(`/api/calendar/export/${tripId}`, {
        headers: { 'User-ID': currentUser?.id || 1 }
      })

      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `trajet-${tripId}.ics`
        a.click()
      }
    } catch (error) {
      console.error('Erreur:', error)
    }
  }

  const deleteTrip = (tripId) => {
    setTrips(trips.filter(t => t.id !== tripId))
  }

  const filteredTrips = trips.filter(trip => {
    return (!searchFilters.departure_city || trip.departure_city.toLowerCase().includes(searchFilters.departure_city.toLowerCase())) &&
           (!searchFilters.arrival_city || trip.arrival_city.toLowerCase().includes(searchFilters.arrival_city.toLowerCase())) &&
           (!searchFilters.departure_date || trip.departure_time.startsWith(searchFilters.departure_date))
  })

  const stats = {
    totalTrips: trips.length,
    myTrips: trips.filter(t => t.driver_id === currentUser?.id).length,
    totalPassengers: trips.reduce((acc, t) => acc + (t.reservations?.length || 0), 0)
  }

  const updateProfile = () => {
    if (editedUser) {
      setCurrentUser(editedUser)
      setIsEditingProfile(false)
      alert('Profil mis à jour avec succès!')
    }
  }

  const handleLogout = () => {
    if (confirm('Êtes-vous sûr de vouloir vous déconnecter?')) {
      setCurrentUser(null)
      setTrips([])
      alert('Déconnecté avec succès!')
    }
  }

  const userStats = {
    totalTripsCreated: trips.filter(t => t.driver_id === currentUser?.id).length,
    totalReservations: trips.reduce((acc, t) => acc + (t.reservations?.filter(r => r.passenger_id === currentUser?.id).length || 0), 0),
    totalDistanceEstimate: (trips.filter(t => t.driver_id === currentUser?.id).length * 150) + 'km',
    rating: 4.8,
    reviews: 24
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/10 backdrop-blur-md border-b border-white/20 shadow-xl">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg">
              <Car className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">CovoiturAmis</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right text-white/80">
              <p className="text-sm font-semibold text-white">{currentUser?.username}</p>
              <p className="text-xs">{currentUser?.email}</p>
            </div>
            <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-cyan-400 rounded-full flex items-center justify-center text-xl">
              {currentUser?.avatar || '👤'}
            </div>
          </div>
        </div>
      </header>

      {/* Stats Bar */}
      <div className="bg-white/5 border-b border-white/10 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 py-4 grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-cyan-400">{stats.totalTrips}</div>
            <div className="text-sm text-white/60">Trajets disponibles</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-400">{stats.myTrips}</div>
            <div className="text-sm text-white/60">Mes trajets</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-emerald-400">{stats.totalPassengers}</div>
            <div className="text-sm text-white/60">Passagers au total</div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-5 bg-white/10 backdrop-blur border border-white/20">
            <TabsTrigger value="discover" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-cyan-500">
              <Search className="w-4 h-4 mr-2" />
              Découvrir
            </TabsTrigger>
            <TabsTrigger value="calendar" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-cyan-500">
              <Calendar className="w-4 h-4 mr-2" />
              Calendrier
            </TabsTrigger>
            <TabsTrigger value="create" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-cyan-500">
              <Plus className="w-4 h-4 mr-2" />
              Créer
            </TabsTrigger>
            <TabsTrigger value="import" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-cyan-500">
              <Upload className="w-4 h-4 mr-2" />
              Importer
            </TabsTrigger>
            <TabsTrigger value="account" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-cyan-500">
              <User className="w-4 h-4 mr-2" />
              Compte
            </TabsTrigger>
          </TabsList>

          {/* Discover Tab */}
          <TabsContent value="discover" className="space-y-6">
            <Card className="bg-white/10 backdrop-blur border-white/20 shadow-2xl">
              <CardHeader>
                <CardTitle className="text-white">Rechercher un trajet</CardTitle>
                <CardDescription className="text-white/60">Trouvez le trajet parfait pour votre prochain déplacement</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label className="text-white/80">Départ</Label>
                    <Input
                      placeholder="Ville de départ"
                      className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                      value={searchFilters.departure_city}
                      onChange={(e) => setSearchFilters({...searchFilters, departure_city: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-white/80">Arrivée</Label>
                    <Input
                      placeholder="Ville d'arrivée"
                      className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                      value={searchFilters.arrival_city}
                      onChange={(e) => setSearchFilters({...searchFilters, arrival_city: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-white/80">Date</Label>
                    <Input
                      type="date"
                      className="bg-white/10 border-white/20 text-white"
                      value={searchFilters.departure_date}
                      onChange={(e) => setSearchFilters({...searchFilters, departure_date: e.target.value})}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Trips Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTrips.length > 0 ? (
                filteredTrips.map(trip => (
                  <Card key={trip.id} className="bg-white/10 backdrop-blur border-white/20 hover:border-blue-400/50 transition-all shadow-2xl hover:shadow-blue-500/20 group">
                    <CardHeader className="space-y-2">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-cyan-400 rounded-full flex items-center justify-center text-sm">
                              {trip.driver?.avatar || '👤'}
                            </div>
                            <span className="text-white/80 text-sm font-semibold">{trip.driver?.username}</span>
                            <Badge className="ml-auto bg-gradient-to-r from-yellow-500 to-orange-500 text-white border-0">
                              <Star className="w-3 h-3 mr-1" />
                              4.8
                            </Badge>
                          </div>
                          <CardTitle className="text-white text-lg">
                            <div className="flex items-center gap-2">
                              <MapPin className="w-5 h-5 text-cyan-400" />
                              {trip.departure_city} → {trip.arrival_city}
                            </div>
                          </CardTitle>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2 text-white/70">
                          <Clock className="w-4 h-4 text-cyan-400" />
                          {new Date(trip.departure_time).toLocaleString('fr-FR', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </div>
                        <div className="flex items-center gap-2 text-white/70">
                          <Users className="w-4 h-4 text-cyan-400" />
                          {trip.available_seats} place{trip.available_seats > 1 ? 's' : ''} disponible{trip.available_seats > 1 ? 's' : ''}
                        </div>
                        <div className="text-2xl font-bold text-cyan-400">
                          {trip.price_per_seat}€ <span className="text-sm text-white/60">par place</span>
                        </div>
                      </div>
                      {trip.description && (
                        <p className="text-white/60 text-sm italic border-l-2 border-cyan-400/50 pl-3">
                          "{trip.description}"
                        </p>
                      )}
                      <div className="grid grid-cols-3 gap-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button className="col-span-2 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white border-0">
                              Réserver
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="bg-slate-900 border-white/20 text-white">
                            <DialogHeader>
                              <DialogTitle>Réserver une place</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div>
                                <Label>Nombre de places</Label>
                                <Input
                                  type="number"
                                  min="1"
                                  max={trip.available_seats}
                                  className="bg-white/10 border-white/20 text-white mt-2"
                                  value={reservationData.seats}
                                  onChange={(e) => setReservationData({...reservationData, seats: parseInt(e.target.value)})}
                                />
                              </div>
                              <div>
                                <Label>Message (optionnel)</Label>
                                <Textarea
                                  placeholder="Présentez-vous..."
                                  className="bg-white/10 border-white/20 text-white mt-2"
                                  value={reservationData.message}
                                  onChange={(e) => setReservationData({...reservationData, message: e.target.value})}
                                />
                              </div>
                              <Button
                                onClick={() => createReservation(trip.id)}
                                className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white"
                              >
                                Confirmer la réservation
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                        <Button
                          variant="outline"
                          size="icon"
                          className="border-white/20 hover:bg-white/10"
                          onClick={() => downloadCalendar(trip.id)}
                        >
                          <Download className="w-4 h-4 text-cyan-400" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="col-span-full text-center py-12">
                  <Search className="w-16 h-16 text-white/20 mx-auto mb-4" />
                  <p className="text-white/60 text-lg">Aucun trajet trouvé. Ajustez vos critères de recherche.</p>
                </div>
              )}
            </div>
          </TabsContent>

          {/* Calendar Tab */}
          <TabsContent value="calendar" className="space-y-6">
            <Card className="bg-white/10 backdrop-blur border-white/20 shadow-2xl">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-cyan-400" />
                  Vue Calendrier
                </CardTitle>
                <CardDescription className="text-white/60">Visualisez vos trajets dans un calendrier</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-white/5 rounded-lg p-8 text-center border border-white/10">
                  <Calendar className="w-16 h-16 text-white/30 mx-auto mb-4" />
                  <p className="text-white/60 mb-4">Intégration calendrier complète</p>
                  <p className="text-white/40 text-sm">La vue calendrier interactive est en cours de développement...</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Create Trip Tab */}
          <TabsContent value="create" className="space-y-6">
            <Card className="bg-white/10 backdrop-blur border-white/20 shadow-2xl">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Plus className="w-5 h-5 text-cyan-400" />
                  Créer un trajet
                </CardTitle>
                <CardDescription className="text-white/60">Proposez un nouveau trajet à la communauté</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={createTrip} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-white/80">Ville de départ *</Label>
                      <Input
                        required
                        placeholder="Ex: Paris"
                        className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                        value={newTrip.departure_city}
                        onChange={(e) => setNewTrip({...newTrip, departure_city: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-white/80">Adresse de départ</Label>
                      <Input
                        placeholder="Ex: Gare de Lyon"
                        className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                        value={newTrip.departure_address}
                        onChange={(e) => setNewTrip({...newTrip, departure_address: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-white/80">Ville d'arrivée *</Label>
                      <Input
                        required
                        placeholder="Ex: Lyon"
                        className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                        value={newTrip.arrival_city}
                        onChange={(e) => setNewTrip({...newTrip, arrival_city: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-white/80">Adresse d'arrivée</Label>
                      <Input
                        placeholder="Ex: Perrache"
                        className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                        value={newTrip.arrival_address}
                        onChange={(e) => setNewTrip({...newTrip, arrival_address: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-white/80">Date et heure de départ *</Label>
                      <Input
                        required
                        type="datetime-local"
                        className="bg-white/10 border-white/20 text-white"
                        value={newTrip.departure_time}
                        onChange={(e) => setNewTrip({...newTrip, departure_time: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-white/80">Prix par place (€) *</Label>
                      <Input
                        required
                        type="number"
                        min="0"
                        step="0.5"
                        className="bg-white/10 border-white/20 text-white"
                        value={newTrip.price_per_seat}
                        onChange={(e) => setNewTrip({...newTrip, price_per_seat: parseFloat(e.target.value)})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-white/80">Nombre de places *</Label>
                      <Input
                        required
                        type="number"
                        min="1"
                        max="8"
                        className="bg-white/10 border-white/20 text-white"
                        value={newTrip.available_seats}
                        onChange={(e) => setNewTrip({...newTrip, available_seats: parseInt(e.target.value)})}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-white/80">Description / Informations supplémentaires</Label>
                    <Textarea
                      placeholder="Ex: Trajet direct, non-fumeur, possibilité de stops..."
                      className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                      value={newTrip.description}
                      onChange={(e) => setNewTrip({...newTrip, description: e.target.value})}
                    />
                  </div>
                  <Button className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white text-lg py-6">
                    Créer le trajet
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Import Tab */}
          <TabsContent value="import" className="space-y-6">
            <Card className="bg-white/10 backdrop-blur border-white/20 shadow-2xl">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Upload className="w-5 h-5 text-cyan-400" />
                  Importer des trajets
                </CardTitle>
                <CardDescription className="text-white/60">Importez des trajets depuis un fichier (ICS, CSV)</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="border-2 border-dashed border-white/30 rounded-lg p-12 text-center hover:border-blue-400/50 transition-colors cursor-pointer group">
                  <input
                    type="file"
                    accept=".ics,.csv,.json"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="file-upload"
                  />
                  <label htmlFor="file-upload" className="cursor-pointer block">
                    <FileUp className="w-12 h-12 text-cyan-400/40 group-hover:text-cyan-400 mx-auto mb-4 transition-colors" />
                    <p className="text-white font-semibold mb-2">Glissez-déposez votre fichier ici</p>
                    <p className="text-white/60 text-sm mb-4">ou cliquez pour sélectionner</p>
                    <p className="text-white/40 text-xs">Formats acceptés: ICS, CSV, JSON</p>
                  </label>
                </div>

                <div className="bg-blue-500/10 border border-blue-400/30 rounded-lg p-4">
                  <p className="text-white text-sm font-semibold mb-2">📋 Format CSV accepté:</p>
                  <code className="text-cyan-300 text-xs block bg-black/30 p-2 rounded">
                    departure_city,arrival_city,departure_time,available_seats,price_per_seat<br/>
                    Paris,Lyon,2025-12-20T10:00,3,25<br/>
                    Marseille,Nice,2025-12-21T14:00,2,20
                  </code>
                </div>

                <div className="bg-emerald-500/10 border border-emerald-400/30 rounded-lg p-4">
                  <p className="text-white text-sm font-semibold mb-2">✨ Fonctionnalités:</p>
                  <ul className="text-white/70 text-sm space-y-1">
                    <li>✓ Import multiple de trajets</li>
                    <li>✓ Synchronisation calendrier</li>
                    <li>✓ Export ICS automatique</li>
                    <li>✓ Support de tous les formats standards</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Account Tab */}
          <TabsContent value="account" className="space-y-6">
            {/* Profile Card */}
            <Card className="bg-white/10 backdrop-blur border-white/20 shadow-2xl">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <User className="w-5 h-5 text-cyan-400" />
                  Mon Profil
                </CardTitle>
                <CardDescription className="text-white/60">Gérez vos informations personnelles</CardDescription>
              </CardHeader>
              <CardContent>
                {!isEditingProfile ? (
                  <div className="space-y-6">
                    <div className="flex items-center gap-6">
                      <div className="w-20 h-20 bg-gradient-to-br from-blue-400 to-cyan-400 rounded-full flex items-center justify-center text-4xl">
                        {currentUser?.avatar || '👤'}
                      </div>
                      <div className="flex-1">
                        <h3 className="text-2xl font-bold text-white">{currentUser?.username}</h3>
                        <p className="text-white/60 text-sm">Membre depuis 2025</p>
                        <div className="flex items-center gap-2 mt-2">
                          <Star className="w-4 h-4 text-yellow-400" />
                          <span className="text-white font-semibold">{userStats.rating}</span>
                          <span className="text-white/60 text-sm">({userStats.reviews} avis)</span>
                        </div>
                      </div>
                      <Button
                        onClick={() => {
                          setIsEditingProfile(true)
                          setEditedUser({...currentUser})
                        }}
                        className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white"
                      >
                        <Edit2 className="w-4 h-4 mr-2" />
                        Modifier
                      </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                        <div className="flex items-center gap-2 mb-2">
                          <Mail className="w-4 h-4 text-cyan-400" />
                          <p className="text-white/60 text-sm">Email</p>
                        </div>
                        <p className="text-white font-semibold">{currentUser?.email}</p>
                      </div>
                      <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                        <div className="flex items-center gap-2 mb-2">
                          <Phone className="w-4 h-4 text-cyan-400" />
                          <p className="text-white/60 text-sm">Téléphone</p>
                        </div>
                        <p className="text-white font-semibold">{currentUser?.phone}</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <Label className="text-white/80">Nom d'utilisateur</Label>
                      <Input
                        className="bg-white/10 border-white/20 text-white mt-2"
                        value={editedUser?.username || ''}
                        onChange={(e) => setEditedUser({...editedUser, username: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label className="text-white/80">Email</Label>
                      <Input
                        type="email"
                        className="bg-white/10 border-white/20 text-white mt-2"
                        value={editedUser?.email || ''}
                        onChange={(e) => setEditedUser({...editedUser, email: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label className="text-white/80">Téléphone</Label>
                      <Input
                        className="bg-white/10 border-white/20 text-white mt-2"
                        value={editedUser?.phone || ''}
                        onChange={(e) => setEditedUser({...editedUser, phone: e.target.value})}
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={updateProfile}
                        className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white"
                      >
                        Enregistrer
                      </Button>
                      <Button
                        onClick={() => setIsEditingProfile(false)}
                        variant="outline"
                        className="border-white/20 hover:bg-white/10"
                      >
                        Annuler
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card className="bg-white/10 backdrop-blur border-white/20">
                <CardContent className="pt-6 text-center">
                  <div className="text-2xl font-bold text-cyan-400">{userStats.totalTripsCreated}</div>
                  <p className="text-white/60 text-sm">Trajets créés</p>
                </CardContent>
              </Card>
              <Card className="bg-white/10 backdrop-blur border-white/20">
                <CardContent className="pt-6 text-center">
                  <div className="text-2xl font-bold text-blue-400">{userStats.totalReservations}</div>
                  <p className="text-white/60 text-sm">Réservations</p>
                </CardContent>
              </Card>
              <Card className="bg-white/10 backdrop-blur border-white/20">
                <CardContent className="pt-6 text-center">
                  <div className="text-2xl font-bold text-emerald-400">{userStats.totalDistanceEstimate}</div>
                  <p className="text-white/60 text-sm">Distance estimée</p>
                </CardContent>
              </Card>
              <Card className="bg-white/10 backdrop-blur border-white/20">
                <CardContent className="pt-6 text-center">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${i < Math.floor(userStats.rating) ? 'text-yellow-400 fill-yellow-400' : 'text-white/30'}`}
                      />
                    ))}
                  </div>
                  <p className="text-white/60 text-sm">{userStats.rating}/5</p>
                </CardContent>
              </Card>
            </div>

            {/* My Trips History */}
            <Card className="bg-white/10 backdrop-blur border-white/20 shadow-2xl">
              <CardHeader>
                <CardTitle className="text-white">Mes Trajets</CardTitle>
                <CardDescription className="text-white/60">Trajets que vous avez créés</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {trips.filter(t => t.driver_id === currentUser?.id).length > 0 ? (
                    trips.filter(t => t.driver_id === currentUser?.id).map(trip => (
                      <div key={trip.id} className="bg-white/5 rounded-lg p-4 border border-white/10 hover:border-blue-400/50 transition-colors">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-cyan-400" />
                            <span className="text-white font-semibold">{trip.departure_city} → {trip.arrival_city}</span>
                          </div>
                          <Badge className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white border-0">
                            {trip.available_seats} places
                          </Badge>
                        </div>
                        <p className="text-white/60 text-sm">{trip.price_per_seat}€ par place</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-white/60 text-center py-4">Aucun trajet créé pour le moment</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Preferences & Settings */}
            <Card className="bg-white/10 backdrop-blur border-white/20 shadow-2xl">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Settings className="w-5 h-5 text-cyan-400" />
                  Préférences
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/10">
                  <label className="text-white font-semibold cursor-pointer">Notifications par email</label>
                  <input type="checkbox" defaultChecked className="w-5 h-5 cursor-pointer" />
                </div>
                <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/10">
                  <label className="text-white font-semibold cursor-pointer">Profil public</label>
                  <input type="checkbox" defaultChecked className="w-5 h-5 cursor-pointer" />
                </div>
                <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/10">
                  <label className="text-white font-semibold cursor-pointer">Notifications de réservation</label>
                  <input type="checkbox" defaultChecked className="w-5 h-5 cursor-pointer" />
                </div>
              </CardContent>
            </Card>

            {/* Logout */}
            <Button
              onClick={handleLogout}
              className="w-full bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white text-lg py-6"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Se Déconnecter
            </Button>
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="bg-white/5 border-t border-white/10 backdrop-blur mt-12">
        <div className="max-w-7xl mx-auto px-4 py-8 text-center text-white/60 text-sm">
          <p>© 2025 CovoiturAmis - Voyagez ensemble, économisez ensemble</p>
        </div>
      </footer>
    </div>
  )
}

export default App
