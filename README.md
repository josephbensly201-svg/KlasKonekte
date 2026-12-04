# 🎓 KlasKonekte — Application Web Progressive (PWA) de Salle de Classe Virtuelle

[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.x-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![SQLite](https://img.shields.io/badge/SQLite-3-003B57?logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![PWA](https://img.shields.io/badge/PWA-Installable%20Mobile-059669?logo=pwa&logoColor=white)](https://web.dev/progressive-web-apps/)
[![Langues](https://img.shields.io/badge/Langues-Fran%C3%A7ais%20%7C%20Krey%C3%B2l-blue)](#)

**KlasKonekte** est une application web full-stack en production conçue pour la gestion pédagogique, le partage de supports de cours, la remise et la correction de devoirs, ainsi que la communication collaborative entre professeurs et élèves.

L'application est **bilingue (Français par défaut / Kreyòl)**, **multi-établissements**, extensible à de nouveaux cours et de nouveaux enseignants, et **installable directement sur smartphone (PWA)** avec son logo officiel.

---

## ✨ Fonctionnalités Principales

### 1. 🌐 Interface Bilingue (Français / Kreyòl) & Application Mobile (PWA)
* **Sélecteur de langue instantané :** Basculez à tout moment entre le **Français** (langue par défaut) et le **Kreyòl** depuis l'en-tête.
* **Installable sur téléphone (`manifest.json` + `sw.js` + `icon.svg`) :** Bouton **« Installer l'App »** sur Android/Chrome et ajout à l'écran d'accueil sur iOS/Safari avec l'icône officielle **KlasKonekte**.
* **Design Responsive Mobile-First :** Navigation fluide sur smartphone, tablette et ordinateur, avec vue Master/Detail pour la messagerie privée sur mobile.

### 2. 🛡️ Espace Administration & Extensibilité
* **Équipe d'administration :** Les professeurs fondateurs disposent des privilèges administrateurs (`is_admin = 1`) pour faire évoluer la plateforme en production :
  1. **Ajouter de nouveaux établissements scolaires** (sans limitation à une liste fixe).
  2. **Créer des comptes pour de nouveaux professeurs** de n'importe quel établissement.
  3. **Ajouter de nouveaux cours / matières** par établissement et par classe.

### 3. 💬 Mini Réseau Social Éducatif & Messagerie Privée
* **Fil d'actualité par portée :** Mur de classe, mur d'établissement et **Salle des Professeurs** inter-établissements.
* **Interactions & Mentions (`@username`) :** Réactions (👍 *J'aime*, 👏 *Bravo*, 💡 *Utile*), commentaires, partage d'images et notifications automatiques lors d'une mention `@username`.
* **Présence en ligne & Messages privés 1-à-1 :** Indicateur de statut en ligne, mini-profil des membres et messagerie directe avec accusés de lecture (`✓✓`).

### 4. 📚 Gestion des Cours, Devoirs & Évaluations
* **Documents de cours :** Dépôt de fichiers (PDF, DOCX, PPTX, TXT, `.py`, `.js`, ZIP, etc.) avec gestion des versions et filtres de recherche.
* **Devoirs & Corrections :** Création de devoirs avec échéance, remise de travaux par les élèves (détection automatique des retards) et notation avec commentaires.
* **Tableau de bord & Suivi :** Statistiques en temps réel, alerte sur les élèves en difficulté, calendrier scolaire, journal d'activité (`audit_logs`) et exportation de sauvegarde `.JSON`.

---

## 🚀 Installation & Démarrage

### 1. Cloner le dépôt
```bash
git clone <url-du-depot-prive>
cd KlasKonekte
```

### 2. Installer les dépendances
```bash
npm install
```

### 3. Configurer les variables d'environnement
Sur Windows (PowerShell / CMD) :
```powershell
copy .env.example .env
```
Sur Linux / macOS :
```bash
cp .env.example .env
```
*(Pensez à définir une valeur forte pour `JWT_SECRET` dans `.env` en production.)*

### 4. Démarrer le serveur
```bash
npm start
```
La base de données SQLite (`database/klaskonekte.sqlite`) est initialisée automatiquement au premier lancement.
Accédez à l'application sur : **`http://localhost:3000`**

---

## 🧪 Comptes Élèves de Démonstration (Pour les tests)

Pour tester le parcours élève immédiatement, vous pouvez utiliser l'un des comptes élèves suivants (mot de passe : `Elev123!`) ou créer un nouveau compte depuis la page d'inscription :

| Identifiant (`username`) | Nom complet | Classe | Statut |
| :--- | :--- | :--- | :--- |
| `marie` | Marie-Claire Pierre | NS4 | Approuvé |
| `jeanluc` | Jean-Luc Baptiste | NS4 | Approuvé |
| `widler` | Widler Joseph | NS3 | Approuvé |

*(Note : Les identifiants des comptes professeurs et administrateurs sont confidentiels et communiqués séparément aux enseignants concernés.)*

---

## 📱 Installer l'Application sur Téléphone
1. Ouvrez l'URL de **KlasKonekte** dans le navigateur de votre téléphone (**Chrome** sur Android ou **Safari** sur iPhone).
2. Sur Android, cliquez sur le bouton **« Installer l'App »** dans la barre supérieure (ou via le menu *Ajouter à l'écran d'accueil*).
3. Sur iPhone, appuyez sur l'icône **Partager** puis **« Sur l'écran d'accueil »**.
4. L'application s'installe avec son logo officiel **KlasKonekte** et s'ouvre en plein écran.
