-- CreateTable
CREATE TABLE "DriverLeave" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "driverId" TEXT NOT NULL,
    "leaveType" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "startDate" DATETIME NOT NULL,
    "endDate" DATETIME NOT NULL,
    "days" INTEGER NOT NULL,
    "reason" TEXT,
    "documents" JSONB,
    "approvedBy" TEXT,
    "approvedAt" DATETIME,
    "rejectionReason" TEXT,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "DriverLeave_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "DriverProfile" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "VehicleMaintenance" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "vehicleId" TEXT NOT NULL,
    "maintenanceType" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'SCHEDULED',
    "scheduledDate" DATETIME NOT NULL,
    "scheduledEndDate" DATETIME,
    "actualStartDate" DATETIME,
    "actualEndDate" DATETIME,
    "serviceProvider" TEXT,
    "description" TEXT,
    "odometer" REAL,
    "estimatedCost" REAL,
    "actualCost" REAL,
    "invoiceUrl" TEXT,
    "documents" JSONB,
    "parts" JSONB,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "VehicleMaintenance_vehicleId_fkey" FOREIGN KEY ("vehicleId") REFERENCES "Vehicle" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "DriverLeave_driverId_idx" ON "DriverLeave"("driverId");

-- CreateIndex
CREATE INDEX "DriverLeave_status_idx" ON "DriverLeave"("status");

-- CreateIndex
CREATE INDEX "DriverLeave_startDate_idx" ON "DriverLeave"("startDate");

-- CreateIndex
CREATE INDEX "DriverLeave_endDate_idx" ON "DriverLeave"("endDate");

-- CreateIndex
CREATE INDEX "DriverLeave_driverId_startDate_endDate_idx" ON "DriverLeave"("driverId", "startDate", "endDate");

-- CreateIndex
CREATE INDEX "VehicleMaintenance_vehicleId_idx" ON "VehicleMaintenance"("vehicleId");

-- CreateIndex
CREATE INDEX "VehicleMaintenance_status_idx" ON "VehicleMaintenance"("status");

-- CreateIndex
CREATE INDEX "VehicleMaintenance_scheduledDate_idx" ON "VehicleMaintenance"("scheduledDate");

-- CreateIndex
CREATE INDEX "VehicleMaintenance_maintenanceType_idx" ON "VehicleMaintenance"("maintenanceType");

-- CreateIndex
CREATE INDEX "VehicleMaintenance_vehicleId_scheduledDate_idx" ON "VehicleMaintenance"("vehicleId", "scheduledDate");
