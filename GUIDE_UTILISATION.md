# 📚 Guide d'Utilisation - CovoiturAmis

## 🎯 Vue d'ensemble

CovoiturAmis est une application moderne de covoiturage avec importation/exportation de calendrier avancée.

## 🚀 Démarrage Rapide

### 1. Interface Principale
L'application se divise en 4 onglets principaux:

```
┌─────────────────────────────────────────┐
│ 🚗 CovoiturAmis      Utilisateur 👤     │
├─────────────────────────────────────────┤
│ [Découvrir] [Calendrier] [Créer] [Importer] │
└─────────────────────────────────────────┘
```

### 2. Onglet "Découvrir"
Recherchez et réservez des trajets

**Comment faire:**
1. Entrez la ville de départ
2. Entrez la ville d'arrivée
3. Sélectionnez une date (optionnel)
4. Cliquez sur "Réserver" pour un trajet

**Pour chaque trajet, vous voyez:**
- Nom du conducteur avec notation ⭐
- Ville de départ → Ville d'arrivée
- Date et heure de départ
- Nombre de places disponibles
- Prix par place
- Description du trajet
- Boutons: Réserver / Télécharger (.ics)

### 3. Onglet "Créer"
Proposez un nouveau trajet

**Champs à remplir:**

| Champ | Type | Obligatoire | Exemple |
|-------|------|-------------|---------|
| Ville de départ | Texte | ✓ | Paris |
| Adresse de départ | Texte | ✗ | Gare de Lyon |
| Ville d'arrivée | Texte | ✓ | Lyon |
| Adresse d'arrivée | Texte | ✗ | Perrache |
| Date/Heure | Date-Heure | ✓ | 20/12/2025 10:00 |
| Prix par place | Nombre | ✓ | 25 |
| Nombre de places | Nombre | ✓ | 3 |
| Description | Texte | ✗ | Trajet direct non-fumeur |

**Exemple:**
```
Ville de départ: Paris
Adresse: Gare de Lyon
Ville d'arrivée: Lyon
Adresse: Perrache
Date/Heure: 20/12/2025 10:00
Places: 3
Prix: 25€
Description: Trajet direct, AC, musique classique
```

### 4. Onglet "Importer"
Importez des trajets en masse depuis un fichier

**Formats supportés:**
- **CSV** (.csv)
- **JSON** (.json)
- **ICS** (.ics)

#### Importer un fichier CSV

```csv
departure_city,arrival_city,departure_address,arrival_address,departure_time,available_seats,price_per_seat,description
Paris,Lyon,Gare de Lyon,Perrache,2025-12-20T10:00,3,25,Trajet direct non-fumeur
Marseille,Nice,Centre Bourse,Gare Nice-Ville,2025-12-21T14:00,2,20,Côte d'Azur
```

**Comment importer:**
1. Cliquez sur la zone de dépôt ou sélectionnez un fichier
2. Les trajets sont importés automatiquement
3. Un message de confirmation s'affiche

#### Importer un fichier JSON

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

#### Importer un fichier ICS

Les fichiers ICS sont analysés pour extraire les trajets:

```ics
BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//CovoiturAmis//CovoiturAmis App//FR
BEGIN:VEVENT
SUMMARY:Covoiturage: Paris → Lyon
DTSTART:20251220T100000Z
LOCATION:Gare de Lyon
DESCRIPTION:Trajet direct non-fumeur
END:VEVENT
END:VCALENDAR
```

## 🎯 Cas d'usage typiques

### Cas 1: Je veux trouver un trajet

1. Allez dans l'onglet "Découvrir"
2. Entrez votre ville de départ: "Paris"
3. Entrez votre ville d'arrivée: "Lyon"
4. Visualisez les trajets disponibles
5. Cliquez sur "Réserver" pour un trajet qui vous plaît
6. Sélectionnez le nombre de places
7. Ajoutez un message optionnel
8. Confirmez la réservation

### Cas 2: Je veux proposer un trajet

1. Allez dans l'onglet "Créer"
2. Remplissez tous les champs
3. Cliquez sur "Créer le trajet"
4. Votre trajet est maintenant visible pour les autres!

### Cas 3: J'ai 50 trajets à importer

1. Préparez un fichier CSV avec vos trajets
2. Allez dans l'onglet "Importer"
3. Glissez-déposez votre fichier ou sélectionnez-le
4. Les 50 trajets sont importés en quelques secondes!

### Cas 4: Je veux ajouter un trajet à mon calendrier

1. Trouvez le trajet dans l'onglet "Découvrir"
2. Cliquez sur le bouton "📥 Télécharger" (flèche de téléchargement)
3. Le fichier .ics se télécharge
4. Ouvrez-le avec votre application calendrier préférée
5. Le trajet s'ajoute automatiquement!

## 📊 Tableau de bord

En haut de l'écran, vous avez 3 statistiques:

```
┌──────────────┬──────────────┬──────────────┐
│ 10 Trajets   │ 2 Mes trajets│ 15 Passagers │
│ disponibles  │ créés        │ au total     │
└──────────────┴──────────────┴──────────────┘
```

## 🔧 Astuces

### 💡 Astuce 1: Créer rapidement un trajet récurrent
1. Créez un trajet unique
2. Exportez-le
3. Modifiez les dates dans le fichier
4. Réimportez

### 💡 Astuce 2: Combiner trajets externes
1. Exportez vos trajets actuels (CSV)
2. Fusionnez avec des trajets externes
3. Réimportez le tout

### 💡 Astuce 3: Utiliser plusieurs calendriers
1. Téléchargez un trajet au format .ics
2. Importez-le dans Google Calendar, Outlook, Apple Calendar
3. Le trajet est synchronisé partout!

### 💡 Astuce 4: Partager des trajets
1. Préparez un fichier CSV avec vos trajets
2. Partagez le fichier avec vos amis
3. Ils peuvent l'importer directement dans l'app

## ⚠️ Points importants

### Validation des données
- Les champs obligatoires doivent être remplis
- Les dates doivent être au format ISO (YYYY-MM-DD HH:MM)
- Les prix doivent être des nombres positifs

### Limitations
- Un fichier ne peut pas faire plus de 10 MB
- Maximum 1000 trajets par import
- Les trajets passés ne sont pas affichés

### Sécurité
- Vos données personnelles ne sont jamais partagées
- Les fichiers importés sont traités localement
- Les connexions HTTPS sont recommandées

## 🆘 Dépannage

### Le fichier ne s'importe pas
**Solution:**
- Vérifiez le format (CSV, JSON ou ICS)
- Vérifiez que les colonnes/champs sont corrects
- Essayez avec un fichier plus petit d'abord

### Le trajet n'apparaît pas après création
**Solution:**
- Rafraîchissez la page
- Vérifiez que tous les champs obligatoires sont remplis
- Vérifiez que la date est valide

### Le fichier .ics ne s'ouvre pas
**Solution:**
- Essayez avec une application calendrier différente
- Vérifiez que l'extension du fichier est bien ".ics"
- Essayez de réinitialiser votre application calendrier

## 📧 Support

Si vous rencontrez un problème non listé ci-dessus, veuillez contacter le support CovoiturAmis.

---

**Bon covoiturage! 🚗 Économisez et voyagez ensemble!**
