# Documentație Sistem de Autentificare și Autorizare

## Prezentare Generală

Sistemul de autentificare și autorizare implementat oferă un control granular al accesului bazat pe:
- **Roluri** (ADMIN, MANAGER, DISPATCHER, DRIVER, CLIENT, ACCOUNTANT)
- **Permisiuni** (ORDER_CREATE, ORDER_READ, etc.)
- **Niveluri de acces** (FULL, WRITE, READ, NONE)

## Structura Rolurilor

### 1. ADMIN (Administrator)
- **Acces**: Complet la toate funcționalitățile
- **Permisiuni**: Toate permisiunile cu nivel FULL
- **Utilizare**: Gestionare completă a sistemului

### 2. MANAGER
- **Acces**: Gestionează operațiuni și utilizatori
- **Permisiuni**:
  - Comenzi: CREATE, READ, UPDATE, DELETE, ASSIGN
  - Clienți: CREATE, READ, UPDATE
  - Șoferi: READ, UPDATE
  - Vehicule: READ, UPDATE
  - Rapoarte: VIEW, EXPORT, FINANCIAL
  - Utilizatori: READ, UPDATE
- **Utilizare**: Supervizează operațiunile zilnice

### 3. DISPATCHER (Dispecer)
- **Acces**: Gestionează comenzi și șoferi
- **Permisiuni**:
  - Comenzi: CREATE, READ, UPDATE, ASSIGN
  - Clienți: READ
  - Șoferi: READ, UPDATE
  - Vehicule: READ
  - Tracking: VIEW, MANAGE
- **Utilizare**: Coordonează livrările și șoferii

### 4. DRIVER (Șofer)
- **Acces**: Vede și actualizează doar comenzile proprii
- **Permisiuni**:
  - Comenzi: READ, UPDATE (doar ale sale)
  - Tracking: VIEW
- **Utilizare**: Execută livrările

### 5. CLIENT
- **Acces**: Vede doar comenzile proprii
- **Permisiuni**:
  - Comenzi: CREATE, READ (doar ale sale)
- **Utilizare**: Plasează și urmărește comenzi

### 6. ACCOUNTANT (Contabil)
- **Acces**: Acces la rapoarte și facturi
- **Permisiuni**:
  - Comenzi: READ
  - Clienți: READ
  - Rapoarte: VIEW, EXPORT, FINANCIAL
- **Utilizare**: Gestionează aspectele financiare

## Permisiuni Disponibile

### Comenzi
- `ORDER_CREATE` - Creare comenzi noi
- `ORDER_READ` - Vizualizare comenzi
- `ORDER_UPDATE` - Actualizare comenzi
- `ORDER_DELETE` - Ștergere comenzi
- `ORDER_ASSIGN` - Atribuire comenzi către șoferi

### Clienți
- `CLIENT_CREATE` - Adăugare clienți noi
- `CLIENT_READ` - Vizualizare clienți
- `CLIENT_UPDATE` - Actualizare date clienți
- `CLIENT_DELETE` - Ștergere clienți

### Șoferi
- `DRIVER_CREATE` - Adăugare șoferi noi
- `DRIVER_READ` - Vizualizare șoferi
- `DRIVER_UPDATE` - Actualizare date șoferi
- `DRIVER_DELETE` - Ștergere șoferi

### Vehicule
- `VEHICLE_CREATE` - Adăugare vehicule noi
- `VEHICLE_READ` - Vizualizare vehicule
- `VEHICLE_UPDATE` - Actualizare date vehicule
- `VEHICLE_DELETE` - Ștergere vehicule

### Rapoarte
- `REPORT_VIEW` - Vizualizare rapoarte
- `REPORT_EXPORT` - Export rapoarte (Excel/PDF)
- `REPORT_FINANCIAL` - Acces la rapoarte financiare

### Utilizatori
- `USER_CREATE` - Creare utilizatori noi
- `USER_READ` - Vizualizare utilizatori
- `USER_UPDATE` - Actualizare utilizatori
- `USER_DELETE` - Ștergere utilizatori
- `USER_MANAGE_ROLES` - Gestionare roluri utilizatori

### Setări
- `SETTINGS_VIEW` - Vizualizare setări
- `SETTINGS_UPDATE` - Actualizare setări

### Tracking
- `TRACKING_VIEW` - Vizualizare tracking în timp real
- `TRACKING_MANAGE` - Gestionare tracking

## Niveluri de Acces

1. **FULL** - Acces complet (citire, scriere, ștergere)
2. **WRITE** - Citire și scriere
3. **READ** - Doar citire
4. **NONE** - Fără acces

## Utilizare în Cod

### 1. Protejare API Routes

```typescript
import { requireWritePermission } from '@/lib/auth-utils'
import { Permission } from '@prisma/client'

export async function POST(request: NextRequest) {
  const user = await requireWritePermission(Permission.ORDER_CREATE)
  if (user instanceof NextResponse) return user

  // Logica API-ului...
}
```

### 2. Verificare Roluri

```typescript
import { requireRole } from '@/lib/auth-utils'
import { UserRole } from '@prisma/client'

export async function GET(request: NextRequest) {
  const user = await requireRole([UserRole.ADMIN, UserRole.MANAGER])
  if (user instanceof NextResponse) return user

  // Logica API-ului...
}
```

### 3. Filtrare Date Bazate pe Rol

```typescript
import { filterDataByRole } from '@/lib/auth-utils'

const orders = await prisma.order.findMany()
const filteredOrders = filterDataByRole(orders, user)
```

### 4. Componente React Protejate

```tsx
import { PermissionGuard } from '@/components/auth/permission-guard'
import { Permission, UserRole } from '@prisma/client'

<PermissionGuard
  permission={Permission.ORDER_CREATE}
  fallback={<div>Nu aveți acces</div>}
>
  <CreateOrderButton />
</PermissionGuard>

// SAU

<PermissionGuard
  role={[UserRole.ADMIN, UserRole.MANAGER]}
>
  <AdminPanel />
</PermissionGuard>
```

### 5. Hook pentru Permisiuni

```tsx
import { usePermissions } from '@/hooks/use-permissions'

function MyComponent() {
  const {
    hasPermission,
    canWrite,
    canDelete,
    isAdmin,
    canManageOrders
  } = usePermissions()

  if (hasPermission(Permission.ORDER_CREATE)) {
    return <CreateButton />
  }

  if (canManageOrders()) {
    return <OrderManagement />
  }
}
```

## Configurare Inițială

### 1. Configurare Variabile de Mediu

```env
DATABASE_URL="your-database-url"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key"
BCRYPT_SALT_ROUNDS=10
```

### 2. Generare Secret NextAuth

```bash
openssl rand -base64 32
```

### 3. Inițializare Baza de Date

```bash
npx prisma migrate dev --name init
npx prisma generate
```

### 4. Creare Utilizator Admin

```typescript
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'

const hashedPassword = await bcrypt.hash('admin123', 10)

await prisma.user.create({
  data: {
    email: 'admin@example.com',
    password: hashedPassword,
    name: 'Administrator',
    role: 'ADMIN',
    isActive: true,
  },
})
```

## Fluxuri de Autentificare

### 1. Login
1. Utilizatorul introduce email și parolă
2. NextAuth verifică credențialele în baza de date
3. Se generează JWT cu rol și permisiuni
4. Sesiunea este stocată cu toate informațiile utilizatorului

### 2. Verificare Permisiuni
1. Request vine la API route
2. Middleware verifică JWT și extrage datele utilizatorului
3. Se verifică rolul și permisiunile
4. Se filtrează datele bazate pe rol
5. Se returnează doar datele permise

### 3. Permisiuni Personalizate
1. Admin poate adăuga permisiuni custom utilizatorilor
2. Permisiunile custom suprascriu permisiunile rolului
3. Se pot seta niveluri de acces diferite pentru fiecare permisiune

## Exemple de Scenarii

### Scenario 1: Client creează comandă
```typescript
// Client are permisiunea ORDER_CREATE
// API verifică că utilizatorul este autentificat
// Se creează comanda cu clientId = user.id
// Clientul vede doar comenzile proprii
```

### Scenario 2: Dispatcher atribuie comandă șoferului
```typescript
// Dispatcher are ORDER_ASSIGN
// Poate vedea toate comenzile și toți șoferii
// Poate atribui comenzi și actualiza statusul
// Nu poate șterge comenzi
```

### Scenario 3: Șofer actualizează status comandă
```typescript
// Șofer are ORDER_UPDATE dar doar pentru comenzile sale
// Poate actualiza doar status, notes, startedAt, deliveredAt
// Nu poate modifica alte câmpuri
// Nu poate vedea comenzile altor șoferi
```

### Scenario 4: Manager modifică permisiuni
```typescript
// Manager nu poate modifica permisiuni (doar ADMIN)
// Poate doar vizualiza permisiunile utilizatorilor
// Poate actualiza date utilizatori dar nu rolurile
```

## Securitate

### Best Practices
1. **Parolele** sunt hash-uite cu bcrypt (10 rounds)
2. **JWT Secret** trebuie generat securizat și păstrat în .env
3. **Sesiunile** expiră după 30 de zile
4. **Middleware** protejează toate rutele sensibile
5. **Verificare dublă** - atât în middleware cât și în API routes
6. **Filtrare date** - utilizatorii văd doar datele permise

### Notă Importantă
- **Nu commit-ați niciodată .env în git**
- **Schimbați NEXTAUTH_SECRET în producție**
- **Folosiți HTTPS în producție**
- **Activați 2FA pentru administratori**

## Extindere Sistem

### Adăugare Rol Nou
1. Adaugă rolul în `schema.prisma` enum `UserRole`
2. Definește permisiunile în `lib/permissions.ts`
3. Actualizează middleware-ul dacă sunt rute specifice
4. Rulează `npx prisma migrate dev`

### Adăugare Permisiune Nouă
1. Adaugă permisiunea în `schema.prisma` enum `Permission`
2. Actualizează `ROLE_PERMISSIONS` și `ROLE_ACCESS_LEVELS`
3. Rulează `npx prisma migrate dev`

### Personalizare Permisiuni Utilizator
```typescript
// Adaugă permisiune custom
POST /api/users/[id]/permissions
{
  "permission": "ORDER_DELETE",
  "accessLevel": "FULL"
}

// Șterge permisiune custom
DELETE /api/users/[id]/permissions?permission=ORDER_DELETE
```
