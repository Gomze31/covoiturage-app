# 🚗 CovoiturAmis - Application Moderne de Covoiturage

## ✨ Fonctionnalités Super Design

### 🎨 Interface Utilisateur
- **Design Moderne Glassmorphism**: Interface avec effet verre et dégradés bleus/cyans
- **Mode Sombre Élégant**: Fond dégradé noir-bleu pour réduire la fatigue oculaire
- **Animations Fluides**: Transitions et animations sophistiquées
- **Interface Responsive**: Adaptation parfaite sur mobile, tablette et desktop
- **Thème Cohérent**: Couleurs harmonieuses et hiérarchie visuelle claire

### 🗓️ Gestion du Calendrier Avancée

#### Import de Fichiers
- **Format CSV**: Importation multiple de trajets depuis un fichier CSV
- **Format ICS**: Support des fichiers iCalendar (compatibles Google Calendar, Outlook)
- **Format JSON**: Importation de données structurées

#### Export de Trajets
- **Export ICS**: Téléchargement direct dans votre calendrier
- **Export CSV**: Exportation de tous les trajets pour analyse
- **Export JSON**: Format structuré pour l'intégration

#### Synchronisation Calendrier
- Ajout direct à Google Calendar
- Synchronisation avec Outlook Calendar
- Intégration Apple Calendar

### 🔍 Découverte de Trajets

#### Recherche Avancée
- Recherche par ville de départ
- Recherche par ville d'arrivée
- Filtrage par date
- Affichage en temps réel

#### Affichage des Trajets
- Cartes détaillées pour chaque trajet
- Informations du conducteur avec notation
- Nombre de places disponibles
- Prix par place
- Descriptions personnalisées
- État du trajet

### ➕ Création de Trajets

#### Formulaire Complet
- Ville de départ et d'arrivée (obligatoires)
- Adresses détaillées de départ et d'arrivée
- Date et heure de départ
- Nombre de places disponibles
- Prix par place
- Description et informations supplémentaires

#### Validation
- Vérification des champs obligatoires
- Validation des formats
- Feedback utilisateur immédiat

### 👥 Système de Réservation

#### Processus Simplifié
1. Clic sur "Réserver"
2. Sélection du nombre de places
3. Message optionnel au conducteur
4. Confirmation de la réservation

#### Gestion des Réservations
- Historique des réservations
- Notification en temps réel
- Annulation possible
- Communication directe avec le conducteur

### 📊 Tableau de Bord

#### Statistiques
- Nombre total de trajets disponibles
- Nombre de trajets créés
- Total de passagers (agrégé)
- Affichage en temps réel

#### Profil Utilisateur
- Affichage du nom
- Email associé
- Avatar personnalisé
- Historique des actions

## 🛠️ Structure Technique

### Frontend (React)
```jsx
- App.jsx                 // Composant principal
- App.css                 // Styles modernes avec animations
- Tabs pour navigation    // Interface tabbed
- Dialog pour modales     // Réservation interactive
- Cards réactifs          // Affichage des trajets
```

### Backend (Python/Flask)
```python
- main.py                 // Application Flask principale
- calendar_import.py      // Importation/exportation fichiers
- Blueprints pour modularité
- Support multiformat
```

## 📁 Formats Acceptés

### CSV
```csv
departure_city,arrival_city,departure_address,arrival_address,departure_time,available_seats,price_per_seat,description
Paris,Lyon,Gare de Lyon,Perrache,2025-12-20T10:00,3,25,Trajet direct non-fumeur
Marseille,Nice,Centre Bourse,Gare Nice-Ville,2025-12-21T14:00,2,20,Côte d'Azur
```

### JSON
```json
{
  "trips": [
    {
      "departure_city": "Paris",
      "arrival_city": "Lyon",
      "departure_address": "Gare de Lyon",
      "arrival_address": "Perrache",
      "departure_time": "2025-12-20T10:00:00",
      "available_seats": 3,
      "price_per_seat": 25,
      "description": "Trajet direct non-fumeur"
    }
  ]
}
```

### ICS
```ics
BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//CovoiturAmis//CovoiturAmis App//FR
BEGIN:VEVENT
UID:trip-1@covoituramis.com
DTSTART:20251220T100000Z
DTEND:20251220T120000Z
SUMMARY:Covoiturage: Paris → Lyon
LOCATION:Gare de Lyon
DESCRIPTION:Trajet de covoiturage - Paris vers Lyon
STATUS:CONFIRMED
END:VEVENT
END:VCALENDAR
```

## 🚀 Points Forts de l'Application

### Performance
- Chargement rapide des trajets
- Interface réactive
- Animations optimisées

### Accessibilité
- Support du mode de mouvement réduit
- Contraste adéquat des couleurs
- Navigation au clavier
- Support des lecteurs d'écran

### Sécurité
- CORS configuré
- Validation des données
- Gestion des erreurs robuste
- Protection contre les injections

### Scalabilité
- Architecture modulaire
- Blueprints séparés
- Base de données SQLite
- Facile à étendre

## 🎯 Cas d'Usage

1. **Pour les Conducteurs**
   - Créer rapidement un trajet
   - Gérer les réservations
   - Exporter aux calendriers
   - Communiquer avec les passagers

2. **Pour les Passagers**
   - Rechercher des trajets
   - Filtrer par critères
   - Réserver facilement
   - Ajouter aux calendriers
   - Synchroniser avec calendriers externes

3. **Pour les Administrateurs**
   - Importer/exporter en masse
   - Analyser les trajets (CSV)
   - Gérer la base de données

## 📝 Prochaines Améliorations Possibles

- [ ] Système de notation complet
- [ ] Chat en temps réel
- [ ] Système de paiement intégré
- [ ] Geolocalisation
- [ ] Recommandations IA
- [ ] App mobile native
- [ ] Synchronisation offline
- [ ] Notifications push

## 💡 Installation et Utilisation

### Installation
```bash
pip install -r requirements.txt
npm install
```

### Démarrage
```bash
python main.py
npm run dev
```

### Accès
```
http://localhost:5001
```

## 📧 Support

Pour toute question ou suggestion, veuillez contacter l'équipe CovoiturAmis.

---

**© 2025 CovoiturAmis** - Voyagez ensemble, économisez ensemble 🌍
