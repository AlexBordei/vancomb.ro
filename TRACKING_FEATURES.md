# Sistem de Tracking în Timp Real - Gas Delivery Manager

## Prezentare Generală

Sistemul de tracking permite administratorilor să monitorizeze în timp real:
- 📍 **Traseul șoferilor** prin GPS
- ⛽ **Alimentările** detectate automat din plăți card
- ⏰ **Pauzele obligatorii** și ore de odihnă
- 🚨 **Alerte automate** pentru încălcări ale regulamentelor

## Funcționalități Implementate

### 1. Tracking GPS în Timp Real

**Modele de date:**
- `GPSTracking` - Stochează coordonate GPS, viteză, direcție, altitude
- Actualizare automată la fiecare 30 secunde
- Istoric complet al traseelor

**Funcționalități:**
- Hartă interactivă (Leaflet/OpenStreetMap)
- Vizualizare trasee complete
- Markere diferite pentru vehicule în mișcare vs oprite
- Popup cu informații detaliate (șofer, viteză, status)
- Auto-refresh configurabil

**API Endpoints:**
- `GET /api/tracking` - Obține date GPS
- `POST /api/tracking` - Adaugă poziție GPS nouă

### 2. Detectare Automată Alimentări

**Modele de date:**
- `Refueling` - Alimentări cu detalii complete
- Tip combustibil (Diesel, Benzină, GPL, CNG, Electric)
- Calculare automată kilometraj din GPS

**Funcționalități:**
- Detectare din plăți card (transaction ID)
- Calculare consum real (L/100km)
- Tracking costuri și litri
- Statistici complete (preț mediu, consum, distanță)

**Date calculate automat:**
- Kilometraj total (odometer)
- Distanță de la ultima alimentare
- Consum pe parcurs
- Locație alimentare (din GPS)

**API Endpoints:**
- `GET /api/refueling` - Obține istoricul alimentărilor
- `POST /api/refueling` - Adaugă alimentare nouă

### 3. Monitorizare Pauze Obligatorii

**Modele de date:**
- `DriverBreak` - Pauze programate și efectuate
- `DrivingSession` - Sesiuni de conducere active

**Tipuri de pauze:**
- **Pauză scurtă** (15-30 min)
- **Pauză masă** (minim 45 min)
- **Odihnă obligatorie** (9-11 ore)
- **Oprire urgență**

**Regulamente UE implementate:**
- După 4.5 ore conducere → pauză obligatorie 45 min
- Tracking ore conduse înainte de pauză
- Verificare conformitate automată
- Alerte pentru pauze depășite/sărite

**API Endpoints:**
- `GET /api/breaks` - Obține pauzele
- `POST /api/breaks` - Creează/începe pauză
- `PATCH /api/breaks` - Finalizează pauză

### 4. Sistem de Alerte Automate

**Modele de date:**
- `DrivingAlert` - Alerte cu severitate (INFO/WARNING/CRITICAL)

**Tipuri de alerte:**
- 🚗 **SPEEDING** - Viteză excesivă (>130 km/h)
- ⏰ **BREAK_OVERDUE** - Pauză obligatorie depășită
- 🕐 **DRIVING_TIME_LIMIT** - Limita timp conducere (>4.5h)
- 😴 **REST_TIME_REQUIRED** - Odihnă obligatorie necesară
- ⛽ **FUEL_LOW** - Combustibil scăzut
- 🔧 **MAINTENANCE_DUE** - Mentenanță necesară
- 🗺️ **ROUTE_DEVIATION** - Abatere de la traseu
- ⚠️ **HARSH_BRAKING** - Frânare bruscă
- ⚡ **HARSH_ACCELERATION** - Accelerare bruscă
- ⏱️ **IDLE_TIME_EXCESSIVE** - Ralanti excesiv

**Funcționalități:**
- Generare automată din date GPS
- Notificări în timp real
- Marcare citite/rezolvate
- Statistici dashboard
- Filtrare pe severitate

**API Endpoints:**
- `GET /api/alerts` - Obține alertele
- `POST /api/alerts` - Statistici alerte
- `PATCH /api/alerts` - Marchează citită/rezolvată

## Structura Bazei de Date

### Tabele Noi Adăugate:

```prisma
GPSTracking      - Poziții GPS în timp real
Refueling        - Alimentări și costuri
DriverBreak      - Pauze și ore odihnă
DrivingSession   - Sesiuni de conducere
DrivingAlert     - Alerte și notificări
```

### Enums Noi:

```prisma
FuelType          - DIESEL, PETROL, LPG, CNG, ELECTRIC
BreakType         - SHORT_BREAK, MEAL_BREAK, REST_BREAK, EMERGENCY
BreakStatus       - SCHEDULED, IN_PROGRESS, COMPLETED, SKIPPED, OVERDUE
DrivingSessionStatus - ACTIVE, PAUSED, COMPLETED
AlertType         - 10 tipuri diferite de alerte
AlertSeverity     - INFO, WARNING, CRITICAL
```

## Componente UI

### 1. LiveMap
- Hartă interactivă Leaflet
- Trasee în timp real
- Auto-refresh la 30s
- Legendă și controale

**Locație:** `src/components/tracking/LiveMap.tsx`

### 2. AlertsDashboard
- Card-uri statistici
- Lista alerte cu filtre
- Acțiuni (citire, rezolvare)
- Badge-uri colorate pe severitate

**Locație:** `src/components/tracking/AlertsDashboard.tsx`

### 3. RefuelingHistory
- Istoric complet alimentări
- Statistici consum și costuri
- Calcul automat consum mediu
- Filtrare pe vehicul/șofer

**Locație:** `src/components/tracking/RefuelingHistory.tsx`

### 4. BreaksMonitor
- Monitorizare pauze în desfășurare
- Verificare conformitate
- Acțiuni finalizare pauză
- Filtre multiple

**Locație:** `src/components/tracking/BreaksMonitor.tsx`

## Dashboard Administrator

**Pagina principală:** `/tracking`

**Tabs:**
1. **Hartă Live** - Tracking GPS toate vehiculele
2. **Alerte** - Dashboard alerte cu statistici
3. **Alimentări** - Istoricul și statistici combustibil
4. **Pauze** - Monitorizare pauze obligatorii

**Locație:** `src/app/tracking/page.tsx`

## Permisiuni și Access Control

**Roluri cu acces:**
- `ADMIN` - Acces complet la toate funcționalitățile
- `MANAGER` - Acces complet la tracking și rapoarte
- `DISPATCHER` - Acces la tracking și alerte
- `ACCOUNTANT` - Acces la rapoarte alimentări/costuri
- `DRIVER` - Acces doar la propriile date

**Verificări API:**
- Autentificare obligatorie (NextAuth)
- Verificare rol pentru fiecare endpoint
- Filtrare date pe bază de permisiuni

## Workflow Tipic

### Pentru Administrator:

1. **Dimineața:**
   - Verifică alertele critice
   - Monitorizează șoferii activi pe hartă
   - Verifică pauzele programate

2. **În timpul zilei:**
   - Auto-refresh hartă la 30s
   - Notificări alerte în timp real
   - Monitorizare pauze obligatorii

3. **Seara:**
   - Review statistici alimentări
   - Verifică conformitatea pauzelor
   - Rapoarte consumuri

### Pentru Sistem (Automat):

1. **GPS Device** → POST `/api/tracking` (la 30s)
2. **Sistem verifică:**
   - Viteză excesivă?
   - Timp conducere > 4.5h?
   - Pauză depășită?
3. **Generează alertă** dacă e necesar
4. **Administrator notificat** în dashboard

## Integrări Necesare

### 1. Dispozitive GPS
- API endpoint: `POST /api/tracking`
- Format JSON cu coordonate
- Trimitere la fiecare 30s

### 2. Sistem Plăți Card
- Webhook: `POST /api/refueling`
- Detectare automată benzinării
- Transaction ID pentru deduplicare

### 3. Notificări (Opțional)
- Email pentru alerte critice
- SMS pentru urgențe
- Push notifications

## Instalare și Setup

### 1. Instalare dependențe:
```bash
npm install react-leaflet leaflet @types/leaflet recharts date-fns
```

### 2. Generare Prisma Client:
```bash
npx prisma generate
```

### 3. Creare migrații (când DB e disponibil):
```bash
npx prisma migrate dev --name add_tracking_features
```

### 4. Seed date test (opțional):
```bash
npm run db:seed
```

## Configurare Leaflet CSS

Adaugă în `app/layout.tsx` sau `app/globals.css`:
```css
@import 'leaflet/dist/leaflet.css';
```

## Variabile de Mediu Necesare

```env
DATABASE_URL="postgresql://..."
NEXTAUTH_SECRET="..."
NEXTAUTH_URL="http://localhost:3000"
```

## Performanță și Optimizări

### Database Indexes
Toate modelele au index-uri pentru:
- Foreign keys (vehicleId, driverId)
- Timestamp fields (pentru queries temporale)
- Status fields (pentru filtrare)
- Compound indexes pentru queries frecvente

### Frontend
- Dynamic import pentru hartă (evită SSR issues)
- Auto-refresh configurabil
- Limit queries la ultimele 24h/7 zile
- Lazy loading componente

### Backend
- Batch queries cu `Promise.all`
- Selectare doar câmpuri necesare
- Pagination pentru liste mari
- Cache pentru statistici (opțional)

## Extensii Viitoare Posibile

1. **Rapoarte Avansate**
   - Export Excel/PDF
   - Grafice consum în timp
   - Analiza comportament șoferi

2. **Predicții AI**
   - Estimare moment alimentare
   - Predicție pauze necesare
   - Optimizare rute

3. **Gamification**
   - Scoring șoferi
   - Badges pentru condus sigur
   - Leaderboard consum

4. **Mobile App**
   - App șoferi Android/iOS
   - GPS tracking nativ
   - Notificări push

## Suport și Documentație

- Prisma Docs: https://www.prisma.io/docs
- Leaflet Docs: https://leafletjs.com/reference.html
- Next.js API Routes: https://nextjs.org/docs/api-routes/introduction
- Regulamente UE Conducători: https://ec.europa.eu/transport/road_safety

## Licență

Proprietate © 2024 Gas Delivery Manager
