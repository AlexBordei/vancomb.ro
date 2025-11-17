# Getting Started - Sistem de Livrare Gaz

## 🚀 Instalare Rapidă

### 1. Instalare Dependințe
```bash
npm install
```

### 2. Configurare Variabile de Mediu

Fișierul `.env` este deja configurat, dar trebuie să generați un secret nou pentru producție:

```bash
# Generare NEXTAUTH_SECRET
openssl rand -base64 32
```

Apoi înlocuiți în `.env`:
```env
NEXTAUTH_SECRET="your-generated-secret-here"
```

### 3. Inițializare Bază de Date

```bash
# Creare migrare inițială
npm run db:migrate

# Generare Prisma Client
npm run db:generate

# Populare cu date de test
npm run db:seed
```

### 4. Pornire Aplicație

```bash
npm run dev
```

Aplicația va rula pe [http://localhost:3000](http://localhost:3000)

## 👥 Conturi de Test

După rularea seed-ului, veți avea următoarele conturi disponibile:

### Administrator
- **Email**: admin@gasmanger.ro
- **Parolă**: password123
- **Acces**: Complet la toate funcționalitățile

### Manager
- **Email**: manager@gasmanger.ro
- **Parolă**: password123
- **Acces**: Gestionează operațiuni și utilizatori

### Dispatcher
- **Email**: dispatcher@gasmanger.ro
- **Parolă**: password123
- **Acces**: Gestionează comenzi și șoferi

### Contabil
- **Email**: contabil@gasmanger.ro
- **Parolă**: password123
- **Acces**: Rapoarte și facturi

### Șoferi
- **Email**: sofer1@gasmanger.ro / sofer2@gasmanger.ro
- **Parolă**: password123
- **Acces**: Comenzile proprii

### Clienți
- **Email**: client1@example.com / client2@example.com / client3@example.com
- **Parolă**: password123
- **Acces**: Comenzile proprii

## 📁 Structura Proiectului

```
gas-delivery-manager/
├── prisma/
│   ├── schema.prisma          # Schema bază de date
│   ├── seed.ts                # Date inițiale
│   └── migrations/            # Migrații
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/          # NextAuth endpoints
│   │   │   ├── orders/        # API comenzi
│   │   │   └── users/         # API utilizatori
│   │   └── ...
│   ├── components/
│   │   ├── auth/              # Componente autentificare
│   │   └── ui/                # Componente UI (shadcn)
│   ├── lib/
│   │   ├── auth.ts            # Configurare NextAuth
│   │   ├── auth-utils.ts      # Utilitare autorizare
│   │   ├── permissions.ts     # Sistem permisiuni
│   │   └── prisma.ts          # Prisma client
│   ├── hooks/
│   │   └── use-permissions.ts # Hook pentru permisiuni
│   ├── types/
│   │   └── next-auth.d.ts     # Tipuri TypeScript
│   └── middleware.ts          # Middleware rutare
├── .env                       # Variabile de mediu
├── AUTH_DOCUMENTATION.md      # Documentație sistem autentificare
└── GETTING_STARTED.md         # Acest fișier
```

## 🔐 Sistem de Autentificare

### Roluri Disponibile

1. **ADMIN** - Acces complet
2. **MANAGER** - Gestionează operațiuni
3. **DISPATCHER** - Coordonează livrări
4. **DRIVER** - Execută livrări
5. **CLIENT** - Plasează comenzi
6. **ACCOUNTANT** - Rapoarte financiare

Pentru detalii complete, consultați [AUTH_DOCUMENTATION.md](./AUTH_DOCUMENTATION.md)

## 📝 Comenzi Utile

```bash
# Development
npm run dev              # Pornește serverul de development

# Database
npm run db:migrate       # Creează migrare nouă
npm run db:generate      # Generează Prisma Client
npm run db:seed          # Populează baza de date
npm run db:reset         # Resetează și re-populează baza de date

# Build
npm run build           # Build pentru producție
npm run start           # Pornește serverul de producție
npm run lint            # Verifică codul
```

## 🔧 Configurare Bază de Date

Proiectul folosește Prisma Postgres. Pentru a schimba baza de date:

1. Modificați `DATABASE_URL` în `.env`
2. Actualizați `provider` în `prisma/schema.prisma` dacă este necesar
3. Rulați migrările: `npm run db:migrate`

## 📚 Resurse

- [NextAuth.js Documentation](https://next-auth.js.org/)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Next.js Documentation](https://nextjs.org/docs)
- [shadcn/ui Documentation](https://ui.shadcn.com/)

## 🐛 Troubleshooting

### Eroare: "Missing required environment variable: DATABASE_URL"
```bash
# Asigurați-vă că fișierul .env există și conține DATABASE_URL
# Verificați că prisma.config.ts are import "dotenv/config"
```

### Eroare: "Prisma Client not generated"
```bash
npm run db:generate
```

### Baza de date nu se conectează
```bash
# Verificați că Prisma Postgres rulează
# sau actualizați DATABASE_URL cu conexiunea corectă
```

## 🚀 Next Steps

1. **Explorați dashboard-ul** - Logați-vă cu diferite roluri pentru a vedea permisiunile
2. **Creați comenzi noi** - Testați fluxul complet de la client la livrare
3. **Personalizați permisiuni** - Folosiți API-ul pentru a adăuga permisiuni custom
4. **Integrați hărți** - Adăugați Google Maps/Mapbox pentru tracking în timp real
5. **Configurați notificări** - Implementați push notifications pentru șoferi

## 📞 Suport

Pentru întrebări sau probleme, consultați documentația sau deschideți un issue pe repository.

---

**Dezvoltat cu ❤️ pentru gestionarea eficientă a livrărilor de gaz**
