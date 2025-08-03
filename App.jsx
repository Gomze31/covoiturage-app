import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu.jsx'
import { Car, MapPin, Clock, Users, Plus, Search, Calendar, CalendarPlus, Download } from 'lucide-react'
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

  // Simuler des données utilisateur pour le développement
  useEffect(() => {
    const mockUsers = [
      { id: 1, username: 'Alice', email: 'alice@example.com', phone: '0123456789' },
      { id: 2, username: 'Bob', email: 'bob@example.com', phone: '0987654321' },
      { id: 3, username: 'Charlie', email: 'charlie@example.com', phone: '0147258369' }
    ]
    setUsers(mockUsers)
    setCurrentUser(mockUsers[0]) // Simuler une connexion
    
    // Charger les trajets
    fetchTrips()
  }, [])

  const fetchTrips = async () => {
    try {
      const response = await fetch('/api/trips')
      if (response.ok) {
        const data = await response.json()
        setTrips(data)
      }
    } catch (error) {
      console.error('Erreur lors du chargement des trajets:', error)
    }
  }

  const createTrip = async (tripData) => {
    try {
      const response = await fetch('/api/trips', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...tripData,
          driver_id: currentUser.id
        }),
      })
      if (response.ok) {
        fetchTrips() // Recharger les trajets
      }
    } catch (error) {
      console.error('Erreur lors de la création du trajet:', error)
    }
  }

  const createReservation = async (tripId, seatsReserved, message) => {
    try {
      const response = await fetch('/api/reservations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          trip_id: tripId,
          passenger_id: currentUser.id,
          seats_reserved: seatsReserved,
          message: message
        }),
      })
      if (response.ok) {
        alert('Réservation créée avec succès!')
        fetchTrips() // Recharger les trajets
      } else {
        const error = await response.json()
        alert('Erreur: ' + error.error)
      }
    } catch (error) {
      console.error('Erreur lors de la réservation:', error)
    }
  }

  const filteredTrips = trips.filter(trip => {
    return (!searchFilters.departure_city || trip.departure_city.toLowerCase().includes(searchFilters.departure_city.toLowerCase())) &&
           (!searchFilters.arrival_city || trip.arrival_city.toLowerCase().includes(searchFilters.arrival_city.toLowerCase())) &&
           (!searchFilters.departure_date || trip.departure_time.startsWith(searchFilters.departure_date))
  })

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2 flex items-center justify-center gap-2">
            <Car className="text-blue-600" />
            CovoiturAmis
          </h1>
          <p className="text-gray-600">Partagez vos trajets entre amis en toute simplicité</p>
          {currentUser && (
            <p className="text-sm text-gray-500 mt-2">Connecté en tant que: {currentUser.username}</p>
          )}
        </header>

        <Tabs defaultValue="search" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="search">Rechercher</TabsTrigger>
            <TabsTrigger value="create">Créer un trajet</TabsTrigger>
            <TabsTrigger value="my-trips">Mes trajets</TabsTrigger>
          </TabsList>

          <TabsContent value="search" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Search className="w-5 h-5" />
                  Rechercher un trajet
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="departure">Ville de départ</Label>
                    <Input
                      id="departure"
                      placeholder="Paris, Lyon..."
                      value={searchFilters.departure_city}
                      onChange={(e) => setSearchFilters({...searchFilters, departure_city: e.target.value})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="arrival">Ville d'arrivée</Label>
                    <Input
                      id="arrival"
                      placeholder="Marseille, Toulouse..."
                      value={searchFilters.arrival_city}
                      onChange={(e) => setSearchFilters({...searchFilters, arrival_city: e.target.value})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="date">Date de départ</Label>
                    <Input
                      id="date"
                      type="date"
                      value={searchFilters.departure_date}
                      onChange={(e) => setSearchFilters({...searchFilters, departure_date: e.target.value})}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-4">
              {filteredTrips.map((trip) => (
                <TripCard 
                  key={trip.id} 
                  trip={trip} 
                  currentUser={currentUser}
                  onReserve={createReservation}
                />
              ))}
              {filteredTrips.length === 0 && (
                <Card>
                  <CardContent className="text-center py-8">
                    <p className="text-gray-500">Aucun trajet trouvé pour vos critères de recherche.</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="create">
            <CreateTripForm onSubmit={createTrip} />
          </TabsContent>

          <TabsContent value="my-trips">
            <MyTrips currentUser={currentUser} trips={trips} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

function TripCard({ trip, currentUser, onReserve }) {
  const [reservationSeats, setReservationSeats] = useState(1)
  const [reservationMessage, setReservationMessage] = useState('')
  const [showReservationForm, setShowReservationForm] = useState(false)

  const isOwnTrip = trip.driver_id === currentUser?.id
  const departureDate = new Date(trip.departure_time)

  const handleReservation = () => {
    onReserve(trip.id, reservationSeats, reservationMessage)
    setShowReservationForm(false)
    setReservationMessage('')
    setReservationSeats(1)
  }

  const handleDownloadICS = async () => {
    try {
      const response = await fetch(`/api/trips/${trip.id}/calendar?user_id=${currentUser.id}`)
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `covoiturage_${trip.departure_city}_${trip.arrival_city}_${departureDate.toISOString().split('T')[0]}.ics`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        window.URL.revokeObjectURL(url)
      }
    } catch (error) {
      console.error('Erreur lors du téléchargement du fichier ICS:', error)
    }
  }

  const handleAddToGoogleCalendar = async () => {
    try {
      const response = await fetch(`/api/trips/${trip.id}/calendar/google?user_id=${currentUser.id}`)
      if (response.ok) {
        const data = await response.json()
        window.open(data.google_calendar_url, '_blank')
      }
    } catch (error) {
      console.error('Erreur lors de l\'ajout à Google Calendar:', error)
    }
  }

  const handleAddToOutlookCalendar = async () => {
    try {
      const response = await fetch(`/api/trips/${trip.id}/calendar/outlook?user_id=${currentUser.id}`)
      if (response.ok) {
        const data = await response.json()
        window.open(data.outlook_calendar_url, '_blank')
      }
    } catch (error) {
      console.error('Erreur lors de l\'ajout à Outlook Calendar:', error)
    }
  }

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <MapPin className="w-4 h-4 text-blue-600" />
              <span className="font-semibold">{trip.departure_city}</span>
              <span className="text-gray-400">→</span>
              <span className="font-semibold">{trip.arrival_city}</span>
            </div>
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {departureDate.toLocaleDateString('fr-FR')} à {departureDate.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
              </div>
              <div className="flex items-center gap-1">
                <Users className="w-4 h-4" />
                {trip.available_seats} place(s) disponible(s)
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-lg font-bold text-green-600">
              {trip.price_per_seat}€
            </div>
            <div className="text-sm text-gray-500">par place</div>
          </div>
        </div>

        {trip.description && (
          <p className="text-gray-600 mb-4">{trip.description}</p>
        )}

        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Badge variant="outline">
              Conducteur: {trip.driver?.username || 'Inconnu'}
            </Badge>
            {trip.reservations_count > 0 && (
              <Badge variant="secondary">
                {trip.reservations_count} réservation(s)
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Bouton Ajouter au calendrier */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="flex items-center gap-1">
                  <CalendarPlus className="w-4 h-4" />
                  Calendrier
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleAddToGoogleCalendar}>
                  <Calendar className="w-4 h-4 mr-2" />
                  Google Calendar
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleAddToOutlookCalendar}>
                  <Calendar className="w-4 h-4 mr-2" />
                  Outlook Calendar
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleDownloadICS}>
                  <Download className="w-4 h-4 mr-2" />
                  Télécharger ICS
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {!isOwnTrip && trip.available_seats > 0 && (
              <Button 
                onClick={() => setShowReservationForm(!showReservationForm)}
                className="bg-blue-600 hover:bg-blue-700"
              >
                Réserver
              </Button>
            )}
          </div>
        </div>

        {showReservationForm && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <Label htmlFor="seats">Nombre de places</Label>
                <Input
                  id="seats"
                  type="number"
                  min="1"
                  max={trip.available_seats}
                  value={reservationSeats}
                  onChange={(e) => setReservationSeats(parseInt(e.target.value))}
                />
              </div>
              <div>
                <Label htmlFor="message">Message (optionnel)</Label>
                <Input
                  id="message"
                  placeholder="Votre message..."
                  value={reservationMessage}
                  onChange={(e) => setReservationMessage(e.target.value)}
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleReservation} className="bg-green-600 hover:bg-green-700">
                Confirmer la réservation
              </Button>
              <Button variant="outline" onClick={() => setShowReservationForm(false)}>
                Annuler
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function CreateTripForm({ onSubmit }) {
  const [formData, setFormData] = useState({
    departure_city: '',
    arrival_city: '',
    departure_address: '',
    arrival_address: '',
    departure_time: '',
    available_seats: 1,
    price_per_seat: 0,
    description: ''
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit(formData)
    setFormData({
      departure_city: '',
      arrival_city: '',
      departure_address: '',
      arrival_address: '',
      departure_time: '',
      available_seats: 1,
      price_per_seat: 0,
      description: ''
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plus className="w-5 h-5" />
          Créer un nouveau trajet
        </CardTitle>
        <CardDescription>
          Proposez un trajet à vos amis
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="departure_city">Ville de départ *</Label>
              <Input
                id="departure_city"
                required
                value={formData.departure_city}
                onChange={(e) => setFormData({...formData, departure_city: e.target.value})}
              />
            </div>
            <div>
              <Label htmlFor="arrival_city">Ville d'arrivée *</Label>
              <Input
                id="arrival_city"
                required
                value={formData.arrival_city}
                onChange={(e) => setFormData({...formData, arrival_city: e.target.value})}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="departure_address">Adresse de départ</Label>
              <Input
                id="departure_address"
                value={formData.departure_address}
                onChange={(e) => setFormData({...formData, departure_address: e.target.value})}
              />
            </div>
            <div>
              <Label htmlFor="arrival_address">Adresse d'arrivée</Label>
              <Input
                id="arrival_address"
                value={formData.arrival_address}
                onChange={(e) => setFormData({...formData, arrival_address: e.target.value})}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="departure_time">Date et heure de départ *</Label>
              <Input
                id="departure_time"
                type="datetime-local"
                required
                value={formData.departure_time}
                onChange={(e) => setFormData({...formData, departure_time: e.target.value})}
              />
            </div>
            <div>
              <Label htmlFor="available_seats">Places disponibles *</Label>
              <Input
                id="available_seats"
                type="number"
                min="1"
                max="8"
                required
                value={formData.available_seats}
                onChange={(e) => setFormData({...formData, available_seats: parseInt(e.target.value)})}
              />
            </div>
            <div>
              <Label htmlFor="price_per_seat">Prix par place (€)</Label>
              <Input
                id="price_per_seat"
                type="number"
                min="0"
                step="0.5"
                value={formData.price_per_seat}
                onChange={(e) => setFormData({...formData, price_per_seat: parseFloat(e.target.value)})}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Informations supplémentaires sur le trajet..."
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
            />
          </div>

          <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700">
            Créer le trajet
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

function MyTrips({ currentUser, trips }) {
  const myTrips = trips.filter(trip => trip.driver_id === currentUser?.id)

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Mes trajets</CardTitle>
          <CardDescription>
            Gérez vos trajets proposés
          </CardDescription>
        </CardHeader>
      </Card>

      {myTrips.map((trip) => (
        <Card key={trip.id}>
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <MapPin className="w-4 h-4 text-blue-600" />
                  <span className="font-semibold">{trip.departure_city}</span>
                  <span className="text-gray-400">→</span>
                  <span className="font-semibold">{trip.arrival_city}</span>
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {new Date(trip.departure_time).toLocaleDateString('fr-FR')} à {new Date(trip.departure_time).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    {trip.available_seats} place(s) disponible(s)
                  </div>
                </div>
              </div>
              <Badge variant={trip.is_active ? "default" : "secondary"}>
                {trip.is_active ? "Actif" : "Inactif"}
              </Badge>
            </div>

            {trip.description && (
              <p className="text-gray-600 mb-4">{trip.description}</p>
            )}

            <div className="flex items-center justify-between">
              <div className="text-lg font-bold text-green-600">
                {trip.price_per_seat}€ par place
              </div>
              {trip.reservations_count > 0 && (
                <Badge variant="secondary">
                  {trip.reservations_count} réservation(s)
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>
      ))}

      {myTrips.length === 0 && (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-gray-500">Vous n'avez pas encore créé de trajet.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export default App
