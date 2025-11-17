# Calendar Disponibilitate - Documentație

## Prezentare generală

Am implementat un sistem complet de calendar pentru gestionarea disponibilității șoferilor și camioanelor, inclusiv gestionarea concediilor și reviziilor/mentenanței.

## Caracteristici implementate

### 1. Extensii la baza de date

Am adăugat următoarele modele în schema Prisma:

#### DriverLeave (Concedii Șoferi)
- **Tipuri de concediu**: Concediu de odihnă, Medical, Personal, Fără plată, Altele
- **Status**: În așteptare, Aprobat, Respins, Anulat
- **Informații**: Date început/sfârșit, număr de zile, motiv, documente
- **Aprobare**: Cine a aprobat și când

#### VehicleMaintenance (Mentenanță Vehicule)
- **Tipuri**: Service periodic, Schimb anvelope, Service frâne, Schimb ulei, ITP, Reparație, Curățenie
- **Status**: Programată, În desfășurare, Finalizată, Anulată, Depășită
- **Detalii**: Furnizor service, descriere, kilometraj
- **Costuri**: Cost estimat și cost efectiv

### 2. Componente UI

#### AvailabilityCalendar
**Locație**: [src/components/calendar/AvailabilityCalendar.tsx](src/components/calendar/AvailabilityCalendar.tsx)

Componentă principală de calendar cu următoarele funcționalități:
- Vizualizare calendar lunar cu navigare între luni
- Afișare disponibilitate șoferi și camioane pentru fiecare zi
- Indicatori vizuali pentru concedii și mentenanță
- Filtrare pe toate resursele, doar șoferi sau doar camioane
- Detalii complete pentru fiecare zi la selectare
- Codificare prin culori:
  - Verde: disponibilitate bună (>50%)
  - Portocaliu: disponibilitate redusă (<50%)

#### LeaveForm
**Locație**: [src/components/calendar/LeaveForm.tsx](src/components/calendar/LeaveForm.tsx)

Formular pentru adăugarea concediilor:
- Selectare șofer din lista disponibilă
- Tipuri de concediu predefinite
- Date început și sfârșit cu calcul automat zile
- Motiv opțional
- Validări pentru date și câmpuri obligatorii

#### MaintenanceForm
**Locație**: [src/components/calendar/MaintenanceForm.tsx](src/components/calendar/MaintenanceForm.tsx)

Formular pentru programarea mentenanței:
- Selectare vehicul din lista disponibilă
- Tipuri de mentenanță predefinite
- Programare cu date început și sfârșit
- Furnizor service și descriere
- Cost estimat și kilometraj
- Validări complete

### 3. Pagina Admin

**Locație**: [src/app/availability/page.tsx](src/app/availability/page.tsx)

Pagină completă pentru administratori cu:
- Statistici în timp real:
  - Total șoferi și disponibili
  - Total camioane și active
  - Concedii active și în așteptare
  - Service-uri programate și finalizate
- Calendar interactiv cu toate funcționalitățile
- Butoane pentru adăugare rapidă:
  - Adaugă concediu
  - Programează service
- Dialoguri modale cu formulare

### 4. API Endpoints

#### GET /api/drivers
**Locație**: [src/app/api/drivers/route.ts](src/app/api/drivers/route.ts)

Returnează lista șoferilor cu disponibilitatea lor.

#### GET /api/vehicles
**Locație**: [src/app/api/vehicles/route.ts](src/app/api/vehicles/route.ts)

Returnează lista vehiculelor cu status-ul lor.

#### GET /api/leaves
**Locație**: [src/app/api/leaves/route.ts](src/app/api/leaves/route.ts)

Returnează toate concediile cu detalii șoferi.

#### POST /api/leaves
Creează un concediu nou (auto-aprobat pentru administratori).

Payload exemplu:
```json
{
  "driverId": "cuid-sofer",
  "leaveType": "VACATION",
  "startDate": "2025-12-01",
  "endDate": "2025-12-07",
  "days": 7,
  "reason": "Concediu de odihnă"
}
```

#### GET /api/maintenance
**Locație**: [src/app/api/maintenance/route.ts](src/app/api/maintenance/route.ts)

Returnează toate mentenanțele programate.

#### POST /api/maintenance
Creează o mentenanță nouă.

Payload exemplu:
```json
{
  "vehicleId": "cuid-vehicul",
  "maintenanceType": "ROUTINE_SERVICE",
  "scheduledDate": "2025-12-15",
  "scheduledEndDate": "2025-12-16",
  "serviceProvider": "Service Auto Pro",
  "description": "Service periodic 50.000 km",
  "estimatedCost": 1500,
  "odometer": 50000
}
```

### 5. Navigare

Am adăugat link către calendar în sidebar:
**Locație**: [src/components/Sidebar.tsx](src/components/Sidebar.tsx)

Noul link "Calendar Disponibilitate" se află între "Livrări Active" și "Flota Camioane".

## Migrație bază de date

Migrația a fost aplicată automat:
```bash
prisma/migrations/20251117175436_add_leaves_and_maintenance/
```

## Date de test

Am creat un script de seed pentru a adăuga date de test:
**Locație**: [prisma/seed-calendar.ts](prisma/seed-calendar.ts)

Pentru a rula scriptul:
```bash
npx tsx prisma/seed-calendar.ts
```

Scriptul creează:
- 3 șoferi de test (dacă nu există)
- 3 vehicule de test (dacă nu există)
- Concedii de test pentru șoferi
- Mentenanță programată pentru vehicule

## Utilizare

### Pentru Administratori

1. **Accesare Calendar**
   - Click pe "Calendar Disponibilitate" în sidebar
   - Vezi calendarul lunar cu disponibilitatea resurselor

2. **Adăugare Concediu**
   - Click pe butonul "Adaugă Concediu"
   - Selectează șoferul
   - Alege tipul de concediu
   - Setează datele de început și sfârșit
   - Adaugă motiv (opțional)
   - Click "Salvează Concediu"

3. **Programare Service**
   - Click pe butonul "Adaugă Service"
   - Selectează vehiculul
   - Alege tipul de mentenanță
   - Setează data programată
   - Completează detalii (furnizor, cost, etc.)
   - Click "Salvează Mentenanță"

4. **Vizualizare Detalii**
   - Click pe orice zi din calendar
   - Vezi detalii complete:
     - Șoferi disponibili
     - Concedii în desfășurare
     - Camioane disponibile
     - Service-uri programate

5. **Filtrare**
   - Click "Toate" - vezi disponibilitatea generală
   - Click "Șoferi" - vezi doar disponibilitatea șoferilor
   - Click "Camioane" - vezi doar disponibilitatea camioanelor

## Permisiuni

Sistemul folosește permisiunile existente din aplicație:
- `DRIVER_READ` - pentru vizualizare șoferi și concedii
- `DRIVER_UPDATE` - pentru adăugare/modificare concedii
- `VEHICLE_READ` - pentru vizualizare vehicule și mentenanță
- `VEHICLE_UPDATE` - pentru adăugare/modificare mentenanță

## Dependențe noi

Am instalat următoarele pachete:
- `date-fns` - pentru manipularea datelor
- `@tanstack/react-table` - pentru tabele avansate (opțional)

## Îmbunătățiri viitoare sugerate

1. **Notificări**
   - Alerte automate înainte de expirarea concediilor
   - Reminder-e pentru service-uri programate

2. **Export**
   - Export calendar în PDF
   - Export rapoarte concedii/mentenanță

3. **Planificare inteligentă**
   - Sugestii automate pentru programarea service-urilor
   - Optimizarea concediilor în funcție de volumul de comenzi

4. **Vizualizări suplimentare**
   - Vedere săptămânală
   - Vedere anuală
   - Timeline pentru mentenanță pe vehicul

5. **Integrări**
   - Sincronizare cu Google Calendar
   - Import concedii din fișiere Excel

## Notițe tehnice

- Toate datele sunt validate pe frontend și backend
- Componentele sunt optimizate pentru performanță
- Calendar-ul calculează disponibilitatea în timp real
- Sistemul este complet responsive și funcționează pe mobile

## Testare

Pentru a testa funcționalitatea:

1. Pornește aplicația:
```bash
npm run dev
```

2. Accesează: http://localhost:3000/availability

3. Testează:
   - Adăugare concediu pentru un șofer
   - Programare service pentru un camion
   - Navigare între luni
   - Filtrare pe șoferi/camioane
   - Click pe zile pentru detalii

## Suport

Pentru probleme sau întrebări, contactează echipa de development.
