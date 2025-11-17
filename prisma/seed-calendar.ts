import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding calendar data...');

  // Verifică dacă există utilizatori și șoferi
  const drivers = await prisma.driverProfile.findMany({
    include: { user: true },
  });

  const vehicles = await prisma.vehicle.findMany();

  if (drivers.length === 0) {
    console.log('⚠️  Nu există șoferi în baza de date. Creez date de test...');

    // Creează utilizatori șoferi de test
    const driver1 = await prisma.user.create({
      data: {
        email: 'sofer1@gasflow.ro',
        name: 'Ion Popescu',
        password: 'hashed_password',
        role: 'DRIVER',
        driverProfile: {
          create: {
            licenseNumber: 'B123456',
            licenseExpiry: new Date('2026-12-31'),
            isAvailable: true,
          },
        },
      },
      include: { driverProfile: true },
    });

    const driver2 = await prisma.user.create({
      data: {
        email: 'sofer2@gasflow.ro',
        name: 'Vasile Ionescu',
        password: 'hashed_password',
        role: 'DRIVER',
        driverProfile: {
          create: {
            licenseNumber: 'B654321',
            licenseExpiry: new Date('2027-06-30'),
            isAvailable: true,
          },
        },
      },
      include: { driverProfile: true },
    });

    const driver3 = await prisma.user.create({
      data: {
        email: 'sofer3@gasflow.ro',
        name: 'Mihai Georgescu',
        password: 'hashed_password',
        role: 'DRIVER',
        driverProfile: {
          create: {
            licenseNumber: 'B789012',
            licenseExpiry: new Date('2028-03-15'),
            isAvailable: true,
          },
        },
      },
      include: { driverProfile: true },
    });

    console.log('✅ Șoferi de test creați');

    // Creează concedii de test
    const today = new Date();
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 7);

    const nextMonth = new Date(today);
    nextMonth.setMonth(today.getMonth() + 1);

    await prisma.driverLeave.create({
      data: {
        driverId: driver1.driverProfile!.id,
        leaveType: 'VACATION',
        status: 'APPROVED',
        startDate: nextWeek,
        endDate: new Date(nextWeek.getTime() + 7 * 24 * 60 * 60 * 1000),
        days: 7,
        reason: 'Concediu de odihnă planificat',
      },
    });

    await prisma.driverLeave.create({
      data: {
        driverId: driver2.driverProfile!.id,
        leaveType: 'PERSONAL',
        status: 'APPROVED',
        startDate: new Date(nextMonth.getTime() + 3 * 24 * 60 * 60 * 1000),
        endDate: new Date(nextMonth.getTime() + 5 * 24 * 60 * 60 * 1000),
        days: 2,
        reason: 'Eveniment personal',
      },
    });

    console.log('✅ Concedii de test create');
  }

  if (vehicles.length === 0) {
    console.log('⚠️  Nu există vehicule în baza de date. Creez vehicule de test...');

    const vehicle1 = await prisma.vehicle.create({
      data: {
        plateNumber: 'B-123-ABC',
        model: 'Mercedes Actros 2545',
        capacity: 25000,
        isActive: true,
      },
    });

    const vehicle2 = await prisma.vehicle.create({
      data: {
        plateNumber: 'B-456-DEF',
        model: 'Volvo FH16',
        capacity: 30000,
        isActive: true,
      },
    });

    const vehicle3 = await prisma.vehicle.create({
      data: {
        plateNumber: 'B-789-GHI',
        model: 'Scania R500',
        capacity: 28000,
        isActive: true,
      },
    });

    console.log('✅ Vehicule de test create');

    // Creează mentenanță de test
    const today = new Date();
    const in5Days = new Date(today);
    in5Days.setDate(today.getDate() + 5);

    const in2Weeks = new Date(today);
    in2Weeks.setDate(today.getDate() + 14);

    await prisma.vehicleMaintenance.create({
      data: {
        vehicleId: vehicle1.id,
        maintenanceType: 'ROUTINE_SERVICE',
        status: 'SCHEDULED',
        scheduledDate: in5Days,
        scheduledEndDate: new Date(in5Days.getTime() + 24 * 60 * 60 * 1000),
        serviceProvider: 'Service Auto Pro',
        description: 'Service periodic 50.000 km',
        estimatedCost: 1500,
        odometer: 50000,
      },
    });

    await prisma.vehicleMaintenance.create({
      data: {
        vehicleId: vehicle2.id,
        maintenanceType: 'INSPECTION',
        status: 'SCHEDULED',
        scheduledDate: in2Weeks,
        serviceProvider: 'RAR Constanta',
        description: 'Inspecție tehnică periodică (ITP)',
        estimatedCost: 500,
        odometer: 75000,
      },
    });

    console.log('✅ Mentenanță de test creată');
  } else {
    console.log('✅ Există deja vehicule în baza de date');

    // Adaugă mentenanță pentru vehiculele existente
    const today = new Date();
    const in5Days = new Date(today);
    in5Days.setDate(today.getDate() + 5);

    const existingMaintenance = await prisma.vehicleMaintenance.count();

    if (existingMaintenance === 0 && vehicles.length > 0) {
      await prisma.vehicleMaintenance.create({
        data: {
          vehicleId: vehicles[0].id,
          maintenanceType: 'ROUTINE_SERVICE',
          status: 'SCHEDULED',
          scheduledDate: in5Days,
          scheduledEndDate: new Date(in5Days.getTime() + 24 * 60 * 60 * 1000),
          serviceProvider: 'Service Auto Pro',
          description: 'Service periodic',
          estimatedCost: 1500,
        },
      });
      console.log('✅ Mentenanță de test adăugată');
    }
  }

  console.log('🎉 Seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
