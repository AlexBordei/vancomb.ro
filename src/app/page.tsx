'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Package, TrendingUp, Truck, CheckCircle, Clock, AlertCircle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import Sidebar from '@/components/Sidebar'
import Header from '@/components/Header'

export default function Dashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
    }
  }, [status, router])

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Se încarcă...</p>
        </div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  // Mock data pentru demo
  const stats = {
    totalOrders: 156,
    pendingOrders: 12,
    inTransitOrders: 8,
    deliveredToday: 24,
    totalRevenue: 125000,
    availableTrucks: 5,
    activeTrucks: 3,
    averageDeliveryTime: 45
  }

  const recentOrders = [
    {
      id: '1',
      customerName: 'Restaurant La Doi Pași',
      address: 'Str. Victoriei nr. 10',
      city: 'București',
      gasType: 'GPL',
      quantity: 250,
      status: 'delivered',
      priority: 'normal'
    },
    {
      id: '2',
      customerName: 'Hotel Carpați',
      address: 'Bd. Unirii nr. 50',
      city: 'București',
      gasType: 'Metan',
      quantity: 500,
      status: 'in_transit',
      priority: 'urgent'
    },
  ]

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-900">
          <div className="p-6 space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Bine ai venit, {session.user.name || session.user.email}!
              </h1>
              <p className="text-gray-500 mt-1">
                Privire de ansamblu asupra operațiunilor zilnice
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Total Comenzi</CardTitle>
                  <Package className="h-4 w-4 text-gray-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalOrders}</div>
                  <p className="text-xs text-gray-500 mt-1">
                    {stats.pendingOrders} în așteptare
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">În Livrare</CardTitle>
                  <Clock className="h-4 w-4 text-blue-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.inTransitOrders}</div>
                  <p className="text-xs text-gray-500 mt-1">Comenzi active</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Livrate Azi</CardTitle>
                  <CheckCircle className="h-4 w-4 text-green-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.deliveredToday}</div>
                  <p className="text-xs text-green-600 mt-1">+12% față de ieri</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Venit Total</CardTitle>
                  <TrendingUp className="h-4 w-4 text-green-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalRevenue.toLocaleString('ro-RO')} RON</div>
                  <p className="text-xs text-green-600 mt-1">+8% față de luna trecută</p>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Truck className="h-5 w-5" />
                    Status Flotă
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded-full bg-green-500"></div>
                        <span className="text-sm">Disponibile</span>
                      </div>
                      <span className="font-semibold">{stats.availableTrucks}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded-full bg-blue-500"></div>
                        <span className="text-sm">În tranzit</span>
                      </div>
                      <span className="font-semibold">{stats.activeTrucks}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded-full bg-orange-500"></div>
                        <span className="text-sm">În mentenanță</span>
                      </div>
                      <span className="font-semibold">1</span>
                    </div>
                    <div className="pt-4 border-t">
                      <p className="text-sm text-gray-500">
                        Timp mediu livrare: <span className="font-semibold text-gray-900 dark:text-white">{stats.averageDeliveryTime} min</span>
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="h-5 w-5" />
                    Comenzi Recente
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recentOrders.map((order) => (
                      <div key={order.id} className="flex items-start justify-between pb-3 border-b last:border-0">
                        <div className="space-y-1">
                          <p className="text-sm font-medium">{order.customerName}</p>
                          <p className="text-xs text-gray-500">{order.address}, {order.city}</p>
                          <div className="flex gap-2">
                            <Badge variant="outline" className="text-xs">
                              {order.gasType}
                            </Badge>
                            <span className="text-xs text-gray-500">{order.quantity}L</span>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <Badge
                            variant={
                              order.status === 'delivered' ? 'default' :
                              order.status === 'in_transit' ? 'secondary' : 'outline'
                            }
                          >
                            {order.status === 'delivered' ? 'Livrat' :
                             order.status === 'in_transit' ? 'În livrare' : 'Pending'}
                          </Badge>
                          {order.priority === 'urgent' && (
                            <AlertCircle className="h-4 w-4 text-red-500" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
