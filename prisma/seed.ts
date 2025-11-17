import { PrismaClient, UserRole, OrderStatus } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Începe seed-ul bazei de date...')

  // Șterge datele existente (în ordine inversă din cauza foreign keys)
  await prisma.order.deleteMany()
  await prisma.userPermission.deleteMany()
  await prisma.driverProfile.deleteMany()
  await prisma.clientProfile.deleteMany()
  await prisma.vehicle.deleteMany()
  await prisma.session.deleteMany()
  await prisma.account.deleteMany()
  await prisma.user.deleteMany()

  console.log('✅ Datele existente au fost șterse')

  // Creează utilizatori
  const hashedPassword = await bcrypt.hash('password123', 10)

  // 1. Admin
  const admin = await prisma.user.create({
    data: {
      email: 'admin@gasmanger.ro',
      password: hashedPassword,
      name: 'Administrator Principal',
      role: UserRole.ADMIN,
      phone: '+40721234567',
      isActive: true,
    },
  })
  console.log('✅ Admin creat:', admin.email)

  // 2. Manager
  const manager = await prisma.user.create({
    data: {
      email: 'manager@gasmanger.ro',
      password: hashedPassword,
      name: 'Manager Operațional',
      role: UserRole.MANAGER,
      phone: '+40721234568',
      isActive: true,
    },
  })
  console.log('✅ Manager creat:', manager.email)

  // 3. Dispatcher
  const dispatcher = await prisma.user.create({
    data: {
      email: 'dispatcher@gasmanger.ro',
      password: hashedPassword,
      name: 'Dispecer Central',
      role: UserRole.DISPATCHER,
      phone: '+40721234569',
      isActive: true,
    },
  })
  console.log('✅ Dispatcher creat:', dispatcher.email)

  // 4. Contabil
  const accountant = await prisma.user.create({
    data: {
      email: 'contabil@gasmanger.ro',
      password: hashedPassword,
      name: 'Contabil Șef',
      role: UserRole.ACCOUNTANT,
      phone: '+40721234570',
      isActive: true,
    },
  })
  console.log('✅ Contabil creat:', accountant.email)

  // 5. Șoferi
  const driver1User = await prisma.user.create({
    data: {
      email: 'sofer1@gasmanger.ro',
      password: hashedPassword,
      name: 'Ion Popescu',
      role: UserRole.DRIVER,
      phone: '+40721234571',
      isActive: true,
    },
  })

  const driver2User = await prisma.user.create({
    data: {
      email: 'sofer2@gasmanger.ro',
      password: hashedPassword,
      name: 'Vasile Ionescu',
      role: UserRole.DRIVER,
      phone: '+40721234572',
      isActive: true,
    },
  })
  console.log('✅ Șoferi creați')

  // 6. Clienți
  const client1 = await prisma.user.create({
    data: {
      email: 'client1@example.com',
      password: hashedPassword,
      name: 'Restaurant La Doi Pași',
      role: UserRole.CLIENT,
      phone: '+40721234573',
      isActive: true,
      clientProfile: {
        create: {
          companyName: 'Restaurant La Doi Pași SRL',
          taxId: 'RO12345678',
          address: 'Str. Victoriei nr. 10, București',
          billingAddress: 'Str. Victoriei nr. 10, București',
        },
      },
    },
  })

  const client2 = await prisma.user.create({
    data: {
      email: 'client2@example.com',
      password: hashedPassword,
      name: 'Hotel Carpați',
      role: UserRole.CLIENT,
      phone: '+40721234574',
      isActive: true,
      clientProfile: {
        create: {
          companyName: 'Hotel Carpați SA',
          taxId: 'RO87654321',
          address: 'Bd. Unirii nr. 50, București',
          billingAddress: 'Bd. Unirii nr. 50, București',
        },
      },
    },
  })

  const client3 = await prisma.user.create({
    data: {
      email: 'client3@example.com',
      password: hashedPassword,
      name: 'Pizzeria Bella',
      role: UserRole.CLIENT,
      phone: '+40721234575',
      isActive: true,
      clientProfile: {
        create: {
          companyName: 'Pizzeria Bella SRL',
          taxId: 'RO11223344',
          address: 'Str. Dorobanți nr. 25, București',
          billingAddress: 'Str. Dorobanți nr. 25, București',
        },
      },
    },
  })
  console.log('✅ Clienți creați')

  // Creează vehicule
  const vehicle1 = await prisma.vehicle.create({
    data: {
      plateNumber: 'B-123-ABC',
      model: 'Mercedes Sprinter',
      capacity: 1000,
      isActive: true,
    },
  })

  const vehicle2 = await prisma.vehicle.create({
    data: {
      plateNumber: 'B-456-DEF',
      model: 'Ford Transit',
      capacity: 800,
      isActive: true,
    },
  })
  console.log('✅ Vehicule create')

  // Creează profile șoferi
  const driver1 = await prisma.driverProfile.create({
    data: {
      userId: driver1User.id,
      licenseNumber: 'AB1234567',
      licenseExpiry: new Date('2026-12-31'),
      vehicleId: vehicle1.id,
      isAvailable: true,
      currentLocation: {
        lat: 44.4268,
        lng: 26.1025,
      },
    },
  })

  const driver2 = await prisma.driverProfile.create({
    data: {
      userId: driver2User.id,
      licenseNumber: 'CD9876543',
      licenseExpiry: new Date('2027-06-30'),
      vehicleId: vehicle2.id,
      isAvailable: true,
      currentLocation: {
        lat: 44.4378,
        lng: 26.0975,
      },
    },
  })
  console.log('✅ Profile șoferi create')

  // Creează comenzi
  const order1 = await prisma.order.create({
    data: {
      clientId: client1.id,
      driverId: driver1.id,
      vehicleId: vehicle1.id,
      deliveryAddress: 'Str. Victoriei nr. 10, București',
      deliveryLocation: {
        lat: 44.4362,
        lng: 26.0997,
      },
      quantity: 250,
      price: 500,
      status: OrderStatus.DELIVERED,
      assignedAt: new Date('2025-11-15T08:00:00'),
      startedAt: new Date('2025-11-15T09:00:00'),
      deliveredAt: new Date('2025-11-15T10:30:00'),
      notes: 'Livrare completă',
    },
  })

  const order2 = await prisma.order.create({
    data: {
      clientId: client2.id,
      driverId: driver2.id,
      vehicleId: vehicle2.id,
      deliveryAddress: 'Bd. Unirii nr. 50, București',
      deliveryLocation: {
        lat: 44.4268,
        lng: 26.1025,
      },
      quantity: 500,
      price: 1000,
      status: OrderStatus.IN_TRANSIT,
      assignedAt: new Date('2025-11-17T08:00:00'),
      startedAt: new Date('2025-11-17T09:00:00'),
      notes: 'În curs de livrare',
    },
  })

  const order3 = await prisma.order.create({
    data: {
      clientId: client3.id,
      driverId: driver1.id,
      vehicleId: vehicle1.id,
      deliveryAddress: 'Str. Dorobanți nr. 25, București',
      deliveryLocation: {
        lat: 44.4478,
        lng: 26.0875,
      },
      quantity: 150,
      price: 300,
      status: OrderStatus.ASSIGNED,
      assignedAt: new Date('2025-11-17T10:00:00'),
      notes: 'Livrare programată pentru după-amiază',
    },
  })

  const order4 = await prisma.order.create({
    data: {
      clientId: client1.id,
      deliveryAddress: 'Str. Victoriei nr. 10, București',
      deliveryLocation: {
        lat: 44.4362,
        lng: 26.0997,
      },
      quantity: 300,
      price: 600,
      status: OrderStatus.PENDING,
      notes: 'Comandă urgentă',
    },
  })
  console.log('✅ Comenzi create')

  console.log('\n🎉 Seed completat cu succes!')
  console.log('\n📝 Utilizatori creați:')
  console.log('   Admin: admin@gasmanger.ro / password123')
  console.log('   Manager: manager@gasmanger.ro / password123')
  console.log('   Dispatcher: dispatcher@gasmanger.ro / password123')
  console.log('   Contabil: contabil@gasmanger.ro / password123')
  console.log('   Șofer 1: sofer1@gasmanger.ro / password123')
  console.log('   Șofer 2: sofer2@gasmanger.ro / password123')
  console.log('   Client 1: client1@example.com / password123')
  console.log('   Client 2: client2@example.com / password123')
  console.log('   Client 3: client3@example.com / password123')
  console.log('\n📊 Statistici:')
  console.log(`   - ${await prisma.user.count()} utilizatori`)
  console.log(`   - ${await prisma.vehicle.count()} vehicule`)
  console.log(`   - ${await prisma.order.count()} comenzi`)
}

main()
  .catch((e) => {
    console.error('❌ Eroare la seed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
