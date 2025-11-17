'use client';

import { Suspense } from 'react';
import dynamic from 'next/dynamic';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import { Card, CardContent } from '@/components/ui/card';

// Import dinamic pentru hartă (evită SSR issues cu Leaflet)
const ActiveOrdersMap = dynamic(
  () => import('@/components/tracking/ActiveOrdersMap'),
  {
    ssr: false,
    loading: () => (
      <Card>
        <CardContent className="p-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Se încarcă harta cu livrările active...</p>
          </div>
        </CardContent>
      </Card>
    ),
  }
);

export default function ActiveDeliveriesPage() {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-900 p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Livrări Active
              </h1>
              <p className="text-gray-500 mt-1">
                Monitorizează toate comenzile în curs de livrare în timp real
              </p>
            </div>

            {/* Map Component */}
            <Suspense
              fallback={
                <Card>
                  <CardContent className="p-12">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                      <p className="text-gray-600">Se încarcă...</p>
                    </div>
                  </CardContent>
                </Card>
              }
            >
              <ActiveOrdersMap autoRefresh={true} refreshInterval={30000} />
            </Suspense>
          </div>
        </main>
      </div>
    </div>
  );
}
