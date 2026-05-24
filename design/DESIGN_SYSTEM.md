# Design System — CovoiturAmis (Design 2026)

But: fournir un guide de style et des maquettes haute-fidélité pour guider l'implémentation frontend.

Tokens
- Fonts: `Inter` variable (400..800)
- Palette:
  - --accent-500: #06b6d4 (cyan)
  - --accent-700: #0891b2
  - --primary-500: #3b82f6
  - --bg-900: #071124
  - --card-900: #0b2540
  - --muted-400: #94a3b8
  - --success: #10b981
  - --danger: #ef4444
- Radii: `--radius: 12px` (large), `--radius-sm: 8px`
- Elevation: soft glows with cooler tints
- Spacing scale: 4,8,12,16,24,32,48

Principes 2026
- Minimal, glassmorphism, focus sur mobilité et lectures rapides
- Accessibilité: contrast >= 4.5:1 pour textes principaux
- Responsive-first: mobile puis desktop

Composants (extraits)
- Button primary: gradient cyan→blue, rounded, shadow
- Card: glass background, subtle border, padding 16–24px
- Header: slim, blurred background, prominent brand
- Forms: large inputs, floating labels, strong focus state

Workflow
1. Valider maquette desktop et mobile
2. Extraire composants Réutilisables (React + Tailwind)
3. Implémenter tokens CSS (voir `tokens.css`)
4. Intégrer et tester avec Lighthouse/WCAG

Livrables fournis:
- `mockup-desktop.html` : prototype haute-fidélité (desktop)
- `mockup-mobile.html` : prototype (mobile)
- `tokens.css` : variables CSS pour implémentation
- `logo.svg` : logo minimal pour la marque

Notes
- Ces maquettes sont des prototypes statiques — pour export PNG/SVG utilisez le navigateur ou un outil d'édition.
- Après validation, j'implémente les composants dans `components/` et adapte `App.jsx`.
