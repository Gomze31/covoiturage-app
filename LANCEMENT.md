# 🚀 GUIDE LANCEMENT - CovoiturAmis

## Option 1: Lancement Automatique (RECOMMANDÉ) ✅

### Sur Windows:
```powershell
Double-cliquez sur:
START_APP.bat
```

ou en PowerShell:
```powershell
.\START_APP.ps1
```

**Résultat:**
- ✅ Vérifie Python et Node.js
- ✅ Installe npm si nécessaire
- ✅ Lance Backend (Terminal 1)
- ✅ Lance Frontend (Terminal 2)
- ✅ Ouvre automatiquement l'app

---

## Option 2: Lancement Manuel

### Terminal 1 - Backend (Python)
```powershell
cd "c:\Users\y.gomez\Videos\covoiturage-app\covoiturage-app"
python main.py
```

**Attendez le message:**
```
 * Running on http://127.0.0.1:5000
```

### Terminal 2 - Frontend (React)
```powershell
cd "c:\Users\y.gomez\Videos\covoiturage-app\covoiturage-app"

# 1ère fois seulement:
npm install

# Lancer:
npm start
```

**Attendez le message:**
```
Compiled successfully!
Local: http://localhost:3000
```

---

## ✅ Vérification

### Backend OK?
- Ouvrez: http://localhost:5000/api/calendar/format-examples
- Devrait afficher le JSON des formats supportés

### Frontend OK?
- Ouvrez: http://localhost:3000
- Devrait afficher l'interface CovoiturAmis

---

## 🔧 Dépannage

### ❌ "Python n'est pas reconnu"
```
Solution:
1. Installez Python depuis python.org
2. ☑️ Cochez "Add Python to PATH" pendant l'installation
3. Redémarrez le terminal
```

### ❌ "npm: commande introuvable"
```
Solution:
1. Installez Node.js depuis nodejs.org
2. Redémarrez le terminal
3. Vérifiez: node --version
```

### ❌ "Port 5000/3000 déjà utilisé"
```
Solution:
1. Fermez les autres instances
2. Ou changez le port dans main.py et App.jsx
3. Vérifiez: netstat -ano | findstr :5000
```

### ❌ "Module Flask non trouvé"
```
Solution:
pip install flask flask-cors sqlalchemy
```

### ❌ "npm install échoue"
```
Solution:
npm cache clean --force
npm install
```

---

## 📊 Ports

| Service | Port | URL |
|---------|------|-----|
| Backend | 5000 | http://localhost:5000 |
| Frontend | 3000 | http://localhost:3000 |

---

## 🎯 Workflow Complet

```
1. Double-cliquez START_APP.bat
        ↓
2. Attendez les 2 terminaux
        ↓
3. Navigateur ouvre automatiquement
        ↓
4. L'app est prête! 🎉
```

---

## 🛑 Arrêter l'App

Pour arrêter complètement:

### Backend (Terminal 1)
```
Ctrl + C
```

### Frontend (Terminal 2)
```
Ctrl + C
```

Puis fermez les 2 terminaux.

---

## 🔄 Relancer

```
Simplement double-cliquez START_APP.bat à nouveau
```

---

## 📁 Fichiers de lancement

| Fichier | Type | Usage |
|---------|------|-------|
| **START_APP.bat** | Batch | Windows - Double-clic facile |
| **START_APP.ps1** | PowerShell | Avancé - Plus flexible |
| **LANCEMENT_MANUEL.txt** | Text | Guide manuel |

---

## 🌐 Accès à l'App

Une fois lancée:

### Frontend (Interface)
```
http://localhost:3000
```

### Backend (API)
```
http://localhost:5000/api
```

### Tests API
```
http://localhost:5000/api/calendar/format-examples
```

---

## 💾 Données

### Formatstests supportés (Import/Export)
- ✅ ICS (iCalendar)
- ✅ CSV
- ✅ JSON

### Fichiers d'exemple
- 📄 `exemple_trajets.ics`
- 📄 `exemple_trajets.csv`
- 📄 `exemple_trajets.json`

Utilisez-les pour tester l'import! 📥

---

## 🚀 Succès!

Si tout fonctionne:
- ✅ 2 terminaux ouverts
- ✅ Pas d'erreurs rouges
- ✅ Interface visible à http://localhost:3000
- ✅ Vous pouvez naviguer dans l'app

**L'app est prête à l'emploi!** 🎉

---

*Pour plus d'infos, voir:*
- 📖 README_FEATURES.md
- 📖 GUIDE_UTILISATION.md
- 📖 GESTION_COMPTE.md
