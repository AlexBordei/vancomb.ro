# GasFlow - Sistem Management Livrări Gaz

## Privire de ansamblu

GasFlow este un sistem complet de management pentru livrări de gaz, construit cu Next.js 15, TypeScript, și Tailwind CSS.

## Caracteristici Principale

### 1. **Dashboard Central**
- Statistici în timp real: total comenzi, livrări active, livrări finalizate
- Status flotă de camioane (disponibile, în tranzit, în mentenanță)
- Venit total și analitice
- Vizualizare comenzi recente cu status și priorități

### 2. **Gestionare Comenzi** (`/orders`)
- Tabel complet cu toate comenzile
- Filtre avansate:
  - Căutare după nume client, ID comandă, oraș
  - Filtrare după status: pending, asignat, în livrare, livrat, anulat
  - Filtrare după prioritate: urgent, ridicat, mediu, scăzut
- Informații detaliate: client, adresă, tip gaz, cantitate, preț
- Badge-uri vizuale pentru status și prioritate
- Acțiuni rapide: vizualizare, editare

### 3. **Flota Camioane** (`/trucks`)
- Grid vizual cu toate camioanele
- Statistici flotă: disponibile, în tranzit, mentenanță, total
- Pentru fiecare camion:
  - Status în timp real
  - Bară de progres încărcare (capacitate)
  - Informații șofer asignat
  - Locație curentă
  - Planning mentenanță
  - Tip gaz transportat
- Filtrare după status și căutare

### 4. **Planificare Rute** (`/routes`)
- Vizualizare rute planificate și active
- Statistici: rute active, planificate, completate, total comenzi
- Pentru fiecare rută:
  - Bară progres comenzi livrate
  - Informații camion și șofer
  - Distanță totală și număr livrări
  - Lista punctelor de livrare cu:
    - Ordine secvențială
    - Timp estimat sosire
    - Status fiecare punct
    - Detalii comandă
  - Acțiuni: pornire rută, pauză, vizualizare hartă

## Stack Tehnologic

### Frontend
- **Next.js 15** - Framework React cu App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling modern și responsive
- **shadcn/ui** - Componente UI profesionale
- **lucide-react** - Iconițe moderne

### Structură Proiect
```
gas-delivery-manager/
├── src/
│   ├── app/                    # Pages (Next.js App Router)
│   │   ├── page.tsx           # Dashboard
│   │   ├── orders/            # Pagina Comenzi
│   │   ├── trucks/            # Pagina Flota
│   │   ├── routes/            # Pagina Rute
│   │   └── layout.tsx         # Layout principal
│   ├── components/            # Componente React
│   │   ├── ui/               # Componente shadcn/ui
│   │   ├── Sidebar.tsx       # Navigare sidebar
│   │   └── Header.tsx        # Header aplicație
│   ├── types/                # TypeScript types
│   │   └── index.ts          # Toate tipurile
│   ├── data/                 # Date mock
│   │   └── mockData.ts       # Comenzi, camioane, șoferi, rute
│   └── lib/                  # Utilități
│       └── utils.ts          # Helper functions
```

## Tipuri de Date

### Order (Comandă)
- ID unic, client (nume, telefon)
- Adresă livrare, oraș
- Tip gaz (LPG, CNG, LNG, Propane, Butane)
- Cantitate, preț
- Status (pending, asignat, în livrare, livrat, anulat)
- Prioritate (urgent, ridicat, mediu, scăzut)
- Date comandă și livrare
- Camion și șofer asignat
- Notițe

### Truck (Camion)
- ID, număr înmatriculare, model
- Capacitate maximă și încărcare curentă
- Tip gaz transportat
- Status (disponibil, în tranzit, mentenanță, offline)
- Șofer asignat
- Locație GPS curentă
- Planning mentenanță

### Driver (Șofer)
- ID, nume, contact
- Permis conducere (număr, expirare)
- Camion asignat
- Status (activ, inactiv, concediu)
- Total livrări, rating

### Route (Rută)
- ID, camion și șofer
- Lista comenzi
- Timp start, estimat, actual
- Status (planificată, activă, completată, anulată)
- Distanță totală
- Progres (comenzi completate/total)
- Waypoints (puncte livrare) cu GPS și status

## Comenzi Disponibile

### Pornire server dezvoltare
```bash
npm run dev
```
Aplicația va fi disponibilă la: **http://localhost:3000**

### Build pentru producție
```bash
npm run build
```

### Start producție
```bash
npm start
```

### Linting
```bash
npm run lint
```

## Funcționalități Implementate

✅ Dashboard cu statistici în timp real
✅ Gestionare comenzi cu filtre avansate
✅ Management flotă camioane
✅ Planificare și tracking rute
✅ Sistem de prioritizare comenzi
✅ Status tracking pentru comenzi, camioane, rute
✅ UI responsive (mobile, tablet, desktop)
✅ Dark mode support
✅ Type-safe cu TypeScript
✅ Componente UI moderne și accesibile

## Următorii Pași (Opțional)

### Backend Integration
- [ ] API routes în Next.js pentru CRUD
- [ ] Bază de date (PostgreSQL + Prisma sau Supabase)
- [ ] Autentificare (NextAuth.js)
- [ ] WebSockets pentru tracking în timp real

### Features Avansate
- [ ] Hartă interactivă (Google Maps / Mapbox)
- [ ] Optimizare rute automată
- [ ] Notificări push pentru șoferi
- [ ] Rapoarte și export Excel/PDF
- [ ] Sistem facturare
- [ ] Aplicație mobilă pentru șoferi (React Native)

### Analytics
- [ ] Dashboard analitic avansat
- [ ] Predicții ML pentru cerere gaz
- [ ] Optimizare costuri combustibil

## Cum să extinzi aplicația

### Adăugare pagină nouă
1. Creează folder în `src/app/` (ex: `drivers/`)
2. Adaugă `page.tsx` în acel folder
3. Actualizează navigarea în `src/components/Sidebar.tsx`

### Adăugare tip de date
1. Definește interfața în `src/types/index.ts`
2. Creează date mock în `src/data/mockData.ts`
3. Folosește în componente

### Instalare componente shadcn/ui noi
```bash
npx shadcn@latest add [component-name]
```
Exemplu: `npx shadcn@latest add calendar`

## Prompt-uri utile pentru Cursor AI

### Generare formular comandă nouă
```
Creează un dialog/modal pentru adăugare comandă nouă cu:
- Formular cu toate câmpurile din tipul Order
- Validare cu react-hook-form și zod
- Submit care adaugă în listă comenzi
- Buton trigger în pagina /orders
```

### Integrare Google Maps
```
Adaugă hartă Google Maps în pagina /routes care:
- Afișează toate camioanele active
- Desenează ruta planificată
- Arată markere pentru punctele de livrare
- Update în timp real
```

### Backend cu Supabase
```
Setup Supabase pentru backend:
- Creează schema pentru toate tabelele (orders, trucks, drivers, routes)
- Adaugă Supabase client
- Înlocuiește mockData cu fetch-uri reale
- Adaugă mutations pentru CRUD
```

## Suport și Documentație

- [Next.js Docs](https://nextjs.org/docs)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [shadcn/ui](https://ui.shadcn.com/)
- [Lucide Icons](https://lucide.dev/)

---

**Autor**: Creat cu Claude Code
**Versiune**: 1.0.0
**Data**: Noiembrie 2025
