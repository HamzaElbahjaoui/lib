# Documentation Front-End - BiblioIA / بيت الحكمة

Ce document explique l'architecture, les technologies et le fonctionnement de la partie Front-End du projet **Digital Library (BiblioIA)**.

## 🚀 Stack Technique

Le front-end est construit avec les technologies les plus modernes pour garantir performance, esthétique et accessibilité :

- **Framework** : [Next.js 15+](https://nextjs.org/) (App Router) - Utilisation du Rendu Côté Serveur (SSR) et Côté Client (CSR).
- **Langage** : [TypeScript](https://www.typescriptlang.org/) pour une robustesse accrue du code.
- **Styling** : [Tailwind CSS 4](https://tailwindcss.com/) - Design système basé sur des utilitaires, avec un thème sombre ("Sanctuaire") premium.
- **Icônes** : [Lucide React](https://lucide.dev/) pour une iconographie moderne et légère.
- **Gestion d'État** : Context API (notamment pour le multilingue) et hooks natifs de React.
- **Authentification** : [NextAuth.js](https://next-auth.js.org/) pour la gestion des sessions (Érudit, Archiviste, Bibliothécaire).
- **Lecteur PDF** : [PDF.js](https://mozilla.github.io/pdf.js/) pour le module "Smart Reader".

---

## 📂 Structure du Projet (`src/`)

L'organisation suit les conventions de Next.js avec une séparation claire des responsabilités :

```text
src/
├── app/                  # Routes et Pages (App Router)
│   ├── admin/            # Dashboard Archiviste (Gestion des livres, utilisateurs)
│   ├── api/              # API Routes (Backend intégré via Next.js)
│   ├── auditorium/       # Section Audio / Podcasts
│   ├── books/            # Catalogue et détails des ouvrages
│   ├── login/register/   # Authentification
│   ├── read/             # Lecteur PDF interactif
│   └── layout.tsx        # Structure globale (Navbar, Footer, Providers)
├── components/           # Composants UI réutilisables
│   ├── Navbar.tsx        # Navigation adaptative et premium
│   ├── SearchBar.tsx     # Recherche intelligente avec filtres
│   ├── SmartReader.tsx   # Lecteur de documents avancé
│   └── Chatbot.tsx       # Assistant IA "L'Érudit Virtuel"
├── context/              # Contextes React (ex: LanguageContext)
├── lib/                  # Utilitaires et configurations (db, auth)
└── models/               # Modèles de données (Mongoose)
```

---

## ✨ Fonctionnalités Clés du Front-End

### 1. Système Multilingue (i18n)
Situé dans `src/context/LanguageContext.tsx`, il gère trois langues : **Français, Arabe et Anglais**.
- **Support RTL** : Le site bascule automatiquement en mode *Right-To-Left* pour la langue Arabe.
- **Persistance** : La langue choisie est sauvegardée dans le `localStorage`.

### 2. Design "Sanctuaire" Premium
Le design utilise une esthétique inspirée des bibliothèques anciennes fusionnée avec le futurisme :
- **Couleurs** : Palettes de bruns profonds, or, et bois (`#2a1f1a`, `#d2a679`).
- **Animations** : Transitions fluides, effets de "glow" (éclat) et scroll révélateur (`Intersection Observer`).
- **Typographie** : Utilisation de polices Serif pour une sensation de prestige et de savoir.

### 3. Recherche Intelligente (`SearchBar.tsx`)
Un composant complexe permettant de filtrer les ouvrages par titre, auteur ou thématique, avec une interface visuelle riche et des suggestions dynamiques.

### 4. Smart Reader (`SmartReader.tsx`)
Un lecteur de PDF intégré qui ne se contente pas d'afficher le texte, mais propose une expérience immersive de lecture dans le navigateur.

### 5. Assistant IA : L'Érudit Virtuel
Un chatbot (`Chatbot.tsx`) intégré qui guide l'utilisateur dans ses recherches et répond aux questions sur les ouvrages disponibles.

---

## 🛠️ Commandes Utiles

- `npm run dev` : Lance le serveur de développement sur [http://localhost:3000](http://localhost:3000).
- `npm run build` : Génère la version optimisée pour la production.
- `npm run start` : Lance l'application produite.

---

## 🎨 Système de Design (Tailwind)

Le projet utilise des classes personnalisées et des gradients spécifiques :
- **Gradients** : `text-gradient-gold` pour les titres importants.
- **Effets** : `fx-noise` (grain de papier ancien) et `fx-scanlines` pour le look rétro-futuriste.
- **Composants Verre** : `glass-card` pour les éléments flottants.
