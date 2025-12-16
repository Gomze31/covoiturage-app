# 🚗 CovoiturAmis - Application de Covoiturage

**Voyagez ensemble, économisez ensemble**

Application web moderne de covoiturage avec authentification par rôle (Voyageur/Conducteur), recherche de trajets, création de trajets et import de calendrier.

## ✨ Fonctionnalités

- 🔐 **Authentification** avec gestion de compte et rôles (Voyageur/Conducteur)
- 🔍 **Recherche de trajets** avec filtres
- 🚗 **Création de trajets** (réservé aux conducteurs)
- 📅 **Calendrier** pour gérer vos trajets programmés
- 📤 **Import de calendrier** (formats ICS, CSV, JSON)
- 👤 **Gestion de profil** avec édition des informations
- 💎 **Design glassmorphism** moderne avec animations fluides
- 📱 **Responsive** - fonctionne sur mobile, tablette et desktop

## 🛠️ Technologies Utilisées

### Frontend
- **React 18** - Framework JavaScript
- **Vite** - Build tool et serveur de développement
- **Tailwind CSS** - Framework CSS utilitaire
- **Lucide React** - Bibliothèque d'icônes
- **PostCSS** - Transformation CSS

### Backend
- **Python 3.14+** - Langage de programmation
- **Flask** - Framework web Python
- **Flask-CORS** - Gestion CORS

## 📋 Prérequis

- **Node.js** (version 16 ou supérieure) - [Télécharger](https://nodejs.org/)
- **Python** (version 3.9 ou supérieure) - [Télécharger](https://www.python.org/)
- **npm** (inclus avec Node.js)
- **pip** (inclus avec Python)

## 🚀 Installation

### 1. Cloner le dépôt

```bash
git clone https://github.com/Gomze31/covoiturage-app.git
cd covoiturage-app
```

### 2. Installer les dépendances Frontend

```bash
npm install
```

### 3. Configurer Python et installer les dépendances Backend

#### Windows (PowerShell)
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

#### Linux/macOS
```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

## 🎮 Lancement de l'application

### Option 1 : Lancement automatique (Windows)

Double-cliquez sur `START_APP.bat` ou exécutez :
```powershell
.\START_APP.bat
```

### Option 2 : Lancement manuel

**Terminal 1 - Backend (Flask)** :
```powershell
# Activer l'environnement virtuel
.\.venv\Scripts\Activate.ps1  # Windows
# ou
source .venv/bin/activate  # Linux/macOS

# Lancer le serveur Flask
python main.py
```

Le backend sera accessible sur `http://localhost:5000`

**Terminal 2 - Frontend (Vite)** :
```bash
npm start
```

Le frontend sera accessible sur `http://localhost:3000` (ou 3003 si le port est occupé)

## 🌐 Accès à l'application

Ouvrez votre navigateur et accédez à :
```
http://localhost:3000
```

## 👥 Utilisation

### 1. Créer un compte

- Cliquez sur **"S'inscrire"**
- Choisissez votre rôle : **Voyageur** ou **Conducteur**
- Remplissez le formulaire d'inscription
- Cliquez sur **"S'inscrire"**

### 2. Se connecter

- Entrez votre email et mot de passe
- Cliquez sur **"Se connecter"**

### 3. Fonctionnalités par rôle

#### 👤 En tant que Voyageur
- **Découvrir** : Rechercher et réserver des trajets
- **Calendrier** : Voir vos réservations
- **Importer** : Importer des trajets depuis un fichier
- **Compte** : Gérer votre profil

#### 🚗 En tant que Conducteur
- Toutes les fonctionnalités Voyageur +
- **Créer** : Publier vos propres trajets

## 📁 Structure du Projet

```
covoiturage-app/
├── components/           # Composants React UI
│   └── ui/              # Composants d'interface (Button, Card, Input, etc.)
├── .venv/               # Environnement virtuel Python (non versionné)
├── node_modules/        # Dépendances Node.js (non versionné)
├── App.jsx              # Composant React principal
├── Auth.jsx             # Page d'authentification
├── App.css              # Styles globaux
├── main.jsx             # Point d'entrée React
├── main.py              # Serveur Flask
├── calendar_import.py   # Gestion de l'import de calendrier
├── index.html           # Template HTML
├── package.json         # Configuration npm
├── vite.config.js       # Configuration Vite
├── tailwind.config.js   # Configuration Tailwind CSS
├── postcss.config.js    # Configuration PostCSS
├── requirements.txt     # Dépendances Python
└── README.md           # Ce fichier
```

## 🔧 Configuration

### Ports par défaut

- **Frontend (Vite)** : `3000` (peut basculer automatiquement sur 3001, 3002, 3003, etc.)
- **Backend (Flask)** : `5000`

### Modification des ports

**Backend** - Dans `main.py` :
```python
if __name__ == '__main__':
    app.run(debug=True, port=5000)  # Changez le numéro de port ici
```

**Frontend** - Dans `vite.config.js` :
```javascript
server: {
  port: 3000,  // Changez le numéro de port ici
}
```

## 📤 Import de Calendrier

L'application supporte l'import de trajets depuis des fichiers :

- **ICS** (iCalendar) - Format standard de calendrier
- **CSV** - Fichier tableur avec colonnes : departure, destination, date, time, price, seats
- **JSON** - Format structuré

### Exemple CSV
```csv
departure,destination,date,time,price,seats,description
Paris,Lyon,2024-03-15,14:00,25,3,Trajet direct
Marseille,Nice,2024-03-16,09:00,15,2,Vue sur mer
```

## 🐛 Dépannage

### Le frontend ne démarre pas
```bash
# Nettoyer le cache et réinstaller
rm -rf node_modules package-lock.json
npm install
```

### Le backend ne démarre pas
```bash
# Vérifier que l'environnement virtuel est activé
.\.venv\Scripts\Activate.ps1  # Windows
source .venv/bin/activate      # Linux/macOS

# Réinstaller les dépendances
pip install -r requirements.txt
```

### Erreur de port déjà utilisé
- Le frontend basculera automatiquement sur un autre port
- Pour le backend, changez le port dans `main.py`

### Écran blanc après connexion
- Ouvrez la console du navigateur (F12) pour voir les erreurs
- Vérifiez que le backend est bien lancé sur le port 5000

## 🤝 Contribution

Les contributions sont les bienvenues ! N'hésitez pas à :

1. Fork le projet
2. Créer une branche pour votre fonctionnalité (`git checkout -b feature/AmazingFeature`)
3. Commit vos changements (`git commit -m 'Add some AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

## 📝 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## 👨‍💻 Auteur

**Gomze31** - [GitHub](https://github.com/Gomze31)

## 🙏 Remerciements

- Design inspiré par les principes de glassmorphism
- Icônes par Lucide React
- Framework UI inspiré par shadcn/ui

## 📞 Support

Pour toute question ou problème :
- Ouvrez une [issue](https://github.com/Gomze31/covoiturage-app/issues)
- Consultez la documentation

---

**Bon covoiturage ! 🚗💨**
