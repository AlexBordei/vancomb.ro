'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AlertsDashboard from '@/components/tracking/AlertsDashboard';
import RefuelingHistory from '@/components/tracking/RefuelingHistory';
import BreaksMonitor from '@/components/tracking/BreaksMonitor';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';

// Import dinamic pentru hartă (pentru a evita SSR issues cu Leaflet)
const LiveMap = dynamic(() => import('@/components/tracking/LiveMap'), {
  ssr: false,
  loading: () => (
    <div className="h-full flex items-center justify-center">
      <div className="text-gray-500">Se încarcă harta...</div>
    </div>
  ),
});

export default function TrackingPage() {
  const [selectedVehicle, setSelectedVehicle] = useState<string | undefined>(undefined);
  const [selectedDriver, setSelectedDriver] = useState<string | undefined>(undefined);

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-900 p-6">
          <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">
            Tracking în Timp Real
          </h1>
          <p className="text-gray-600 mt-2">
            Monitorizare șoferi, vehicule, alimentări și pauze obligatorii
          </p>
        </div>

        <Tabs defaultValue="map" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-auto">
            <TabsTrigger value="map">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
              </svg>
              Hartă Live
            </TabsTrigger>
            <TabsTrigger value="alerts">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              Alerte
            </TabsTrigger>
            <TabsTrigger value="refueling">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Alimentări
            </TabsTrigger>
            <TabsTrigger value="breaks">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Pauze
            </TabsTrigger>
          </TabsList>

          <TabsContent value="map" className="space-y-4">
            <div className="bg-white rounded-lg shadow-lg p-4">
              <div className="h-[600px] rounded-lg overflow-hidden">
                <LiveMap
                  vehicleId={selectedVehicle}
                  driverId={selectedDriver}
                  autoRefresh={true}
                  refreshInterval={30000}
                />
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <svg className="w-5 h-5 text-blue-500 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
                <div className="flex-1">
                  <h4 className="font-semibold text-blue-900 mb-1">Tracking GPS în timp real</h4>
                  <p className="text-sm text-blue-700">
                    Harta se actualizează automat la fiecare 30 de secunde. Marcajele verzi indică vehicule în mișcare,
                    iar cele roșii indică vehicule oprite. Click pe un marker pentru detalii complete.
                  </p>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="alerts" className="space-y-4">
            <AlertsDashboard />

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <svg className="w-5 h-5 text-yellow-500 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <div className="flex-1">
                  <h4 className="font-semibold text-yellow-900 mb-1">Sistem de alerte automat</h4>
                  <p className="text-sm text-yellow-700">
                    Alertele sunt generate automat când: șoferul depășește viteza legală (130 km/h),
                    depășește timpul maxim de conducere (4.5 ore), sau sare pauzele obligatorii.
                  </p>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="refueling" className="space-y-4">
            <RefuelingHistory
              vehicleId={selectedVehicle}
              driverId={selectedDriver}
            />

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <svg className="w-5 h-5 text-green-500 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
                <div className="flex-1">
                  <h4 className="font-semibold text-green-900 mb-1">Detectare automată alimentări</h4>
                  <p className="text-sm text-green-700">
                    Alimentările sunt detectate automat din plățile cu cardul companiei.
                    Kilometrajul este calculat din datele GPS între alimentări pentru a determina consumul real.
                  </p>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="breaks" className="space-y-4">
            <BreaksMonitor
              driverId={selectedDriver}
              showActions={true}
            />

            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <svg className="w-5 h-5 text-purple-500 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
                <div className="flex-1">
                  <h4 className="font-semibold text-purple-900 mb-1">Monitorizare pauze obligatorii</h4>
                  <p className="text-sm text-purple-700">
                    Conform regulamentelor UE: după 4.5 ore de conducere este obligatorie o pauză de minimum 45 minute.
                    Sistemul monitorizează automat și generează alerte când este depășit timpul.
                  </p>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
}
