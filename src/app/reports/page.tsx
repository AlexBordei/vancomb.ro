'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { mockOrders } from '@/data/mockData';
import {
  BarChart3,
  TrendingUp,
  Package,
  DollarSign,
  Calendar,
  Download
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';

export default function ReportsPage() {
  const currentYear = 2025;
  const currentMonth = 11; // Noiembrie

  const [selectedYear, setSelectedYear] = useState(currentYear.toString());
  const [selectedMonth, setSelectedMonth] = useState(currentMonth.toString());

  const months = [
    { value: '1', label: 'Ianuarie' },
    { value: '2', label: 'Februarie' },
    { value: '3', label: 'Martie' },
    { value: '4', label: 'Aprilie' },
    { value: '5', label: 'Mai' },
    { value: '6', label: 'Iunie' },
    { value: '7', label: 'Iulie' },
    { value: '8', label: 'August' },
    { value: '9', label: 'Septembrie' },
    { value: '10', label: 'Octombrie' },
    { value: '11', label: 'Noiembrie' },
    { value: '12', label: 'Decembrie' },
  ];

  const years = ['2023', '2024', '2025'];

  // Calculează statistici lunare
  const monthlyStats = useMemo(() => {
    const month = parseInt(selectedMonth);
    const year = parseInt(selectedYear);

    const monthOrders = mockOrders.filter(order => {
      const orderDate = new Date(order.orderDate);
      return orderDate.getMonth() + 1 === month && orderDate.getFullYear() === year;
    });

    const delivered = monthOrders.filter(o => o.status === 'delivered').length;
    const totalRevenue = monthOrders.reduce((sum, order) => sum + (order.totalPrice || 0), 0);
    const totalQuantity = monthOrders.reduce((sum, order) => sum + order.quantity, 0);

    // Calculează statistici pe tip de gaz
    const gasTypeStats = monthOrders.reduce((acc, order) => {
      if (!acc[order.gasType]) {
        acc[order.gasType] = { count: 0, quantity: 0, revenue: 0 };
      }
      acc[order.gasType].count++;
      acc[order.gasType].quantity += order.quantity;
      acc[order.gasType].revenue += order.totalPrice || 0;
      return acc;
    }, {} as Record<string, { count: number; quantity: number; revenue: number }>);

    return {
      totalOrders: monthOrders.length,
      deliveredOrders: delivered,
      totalRevenue,
      totalQuantity,
      gasTypeStats,
      averageOrderValue: monthOrders.length > 0 ? totalRevenue / monthOrders.length : 0,
    };
  }, [selectedMonth, selectedYear]);

  // Calculează statistici anuale
  const yearlyStats = useMemo(() => {
    const year = parseInt(selectedYear);

    const yearOrders = mockOrders.filter(order => {
      const orderDate = new Date(order.orderDate);
      return orderDate.getFullYear() === year;
    });

    const delivered = yearOrders.filter(o => o.status === 'delivered').length;
    const totalRevenue = yearOrders.reduce((sum, order) => sum + (order.totalPrice || 0), 0);
    const totalQuantity = yearOrders.reduce((sum, order) => sum + order.quantity, 0);

    // Statistici pe lună
    const monthlyBreakdown = Array.from({ length: 12 }, (_, i) => {
      const month = i + 1;
      const monthOrders = yearOrders.filter(order => {
        const orderDate = new Date(order.orderDate);
        return orderDate.getMonth() + 1 === month;
      });

      return {
        month: months[i].label,
        orders: monthOrders.length,
        revenue: monthOrders.reduce((sum, order) => sum + (order.totalPrice || 0), 0),
        quantity: monthOrders.reduce((sum, order) => sum + order.quantity, 0),
      };
    });

    // Statistici pe tip de gaz
    const gasTypeStats = yearOrders.reduce((acc, order) => {
      if (!acc[order.gasType]) {
        acc[order.gasType] = { count: 0, quantity: 0, revenue: 0 };
      }
      acc[order.gasType].count++;
      acc[order.gasType].quantity += order.quantity;
      acc[order.gasType].revenue += order.totalPrice || 0;
      return acc;
    }, {} as Record<string, { count: number; quantity: number; revenue: number }>);

    return {
      totalOrders: yearOrders.length,
      deliveredOrders: delivered,
      totalRevenue,
      totalQuantity,
      monthlyBreakdown,
      gasTypeStats,
      averageOrderValue: yearOrders.length > 0 ? totalRevenue / yearOrders.length : 0,
    };
  }, [selectedYear]);

  const handleExportPDF = () => {
    alert('Funcționalitate export PDF va fi implementată în curând');
  };

  const handleExportExcel = () => {
    alert('Funcționalitate export Excel va fi implementată în curând');
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-900 p-6">
          <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Rapoarte
          </h1>
          <p className="text-gray-500 mt-1">
            Analize și statistici detaliate despre livrări
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExportExcel}>
            <Download className="h-4 w-4 mr-2" />
            Export Excel
          </Button>
          <Button variant="outline" onClick={handleExportPDF}>
            <Download className="h-4 w-4 mr-2" />
            Export PDF
          </Button>
        </div>
      </div>

      {/* Tabs pentru rapoarte lunare și anuale */}
      <Tabs defaultValue="monthly" className="space-y-6">
        <TabsList>
          <TabsTrigger value="monthly">Raport Lunar</TabsTrigger>
          <TabsTrigger value="yearly">Raport Anual</TabsTrigger>
        </TabsList>

        {/* Raport Lunar */}
        <TabsContent value="monthly" className="space-y-6">
          {/* Selectoare pentru lună și an */}
          <div className="flex gap-4">
            <div className="w-48">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                Selectează luna
              </label>
              <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {months.map((month) => (
                    <SelectItem key={month.value} value={month.value}>
                      {month.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-32">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                Selectează anul
              </label>
              <Select value={selectedYear} onValueChange={setSelectedYear}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {years.map((year) => (
                    <SelectItem key={year} value={year}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Statistici lunare - carduri */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Total Comenzi</CardTitle>
                <Package className="h-4 w-4 text-gray-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{monthlyStats.totalOrders}</div>
                <p className="text-xs text-gray-500 mt-1">
                  {monthlyStats.deliveredOrders} livrate
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Venit Total</CardTitle>
                <DollarSign className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {monthlyStats.totalRevenue.toLocaleString('ro-RO')} RON
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Medie: {monthlyStats.averageOrderValue.toLocaleString('ro-RO', { maximumFractionDigits: 0 })} RON/comandă
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Cantitate Totală</CardTitle>
                <TrendingUp className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {monthlyStats.totalQuantity.toLocaleString('ro-RO')} L
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Gaz livrat în total
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Rata Livrare</CardTitle>
                <BarChart3 className="h-4 w-4 text-purple-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {monthlyStats.totalOrders > 0
                    ? ((monthlyStats.deliveredOrders / monthlyStats.totalOrders) * 100).toFixed(1)
                    : 0}%
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Comenzi finalizate
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Statistici pe tip de gaz */}
          <Card>
            <CardHeader>
              <CardTitle>Distribuție pe Tip de Gaz</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(monthlyStats.gasTypeStats).map(([gasType, stats]) => (
                  <div key={gasType} className="flex items-center justify-between pb-3 border-b last:border-0">
                    <div className="space-y-1">
                      <p className="text-sm font-medium">{gasType}</p>
                      <p className="text-xs text-gray-500">
                        {stats.count} comenzi • {stats.quantity.toLocaleString('ro-RO')} L
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold">
                        {stats.revenue.toLocaleString('ro-RO')} RON
                      </p>
                      <p className="text-xs text-gray-500">
                        {monthlyStats.totalRevenue > 0
                          ? ((stats.revenue / monthlyStats.totalRevenue) * 100).toFixed(1)
                          : 0}% din total
                      </p>
                    </div>
                  </div>
                ))}
                {Object.keys(monthlyStats.gasTypeStats).length === 0 && (
                  <p className="text-sm text-gray-500 text-center py-4">
                    Nu există date pentru luna selectată
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Raport Anual */}
        <TabsContent value="yearly" className="space-y-6">
          {/* Selector pentru an */}
          <div className="w-32">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
              Selectează anul
            </label>
            <Select value={selectedYear} onValueChange={setSelectedYear}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {years.map((year) => (
                  <SelectItem key={year} value={year}>
                    {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Statistici anuale - carduri */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Total Comenzi</CardTitle>
                <Package className="h-4 w-4 text-gray-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{yearlyStats.totalOrders}</div>
                <p className="text-xs text-gray-500 mt-1">
                  {yearlyStats.deliveredOrders} livrate
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Venit Total</CardTitle>
                <DollarSign className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {yearlyStats.totalRevenue.toLocaleString('ro-RO')} RON
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Medie: {yearlyStats.averageOrderValue.toLocaleString('ro-RO', { maximumFractionDigits: 0 })} RON/comandă
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Cantitate Totală</CardTitle>
                <TrendingUp className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {yearlyStats.totalQuantity.toLocaleString('ro-RO')} L
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Gaz livrat în total
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Rata Livrare</CardTitle>
                <BarChart3 className="h-4 w-4 text-purple-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {yearlyStats.totalOrders > 0
                    ? ((yearlyStats.deliveredOrders / yearlyStats.totalOrders) * 100).toFixed(1)
                    : 0}%
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Comenzi finalizate
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Evoluție lunară */}
          <Card>
            <CardHeader>
              <CardTitle>Evoluție Lunară {selectedYear}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {yearlyStats.monthlyBreakdown.map((month) => (
                  <div key={month.month} className="flex items-center gap-4">
                    <div className="w-24 text-sm font-medium">{month.month}</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-4">
                        <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full"
                            style={{
                              width: `${yearlyStats.totalRevenue > 0 ? (month.revenue / yearlyStats.totalRevenue) * 100 : 0}%`,
                            }}
                          />
                        </div>
                        <div className="w-32 text-sm text-right">
                          {month.revenue.toLocaleString('ro-RO')} RON
                        </div>
                        <div className="w-24 text-sm text-gray-500 text-right">
                          {month.orders} comenzi
                        </div>
                        <div className="w-24 text-sm text-gray-500 text-right">
                          {month.quantity.toLocaleString('ro-RO')} L
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Statistici pe tip de gaz */}
          <Card>
            <CardHeader>
              <CardTitle>Distribuție pe Tip de Gaz - Anual</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(yearlyStats.gasTypeStats).map(([gasType, stats]) => (
                  <div key={gasType} className="flex items-center justify-between pb-3 border-b last:border-0">
                    <div className="space-y-1">
                      <p className="text-sm font-medium">{gasType}</p>
                      <p className="text-xs text-gray-500">
                        {stats.count} comenzi • {stats.quantity.toLocaleString('ro-RO')} L
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold">
                        {stats.revenue.toLocaleString('ro-RO')} RON
                      </p>
                      <p className="text-xs text-gray-500">
                        {yearlyStats.totalRevenue > 0
                          ? ((stats.revenue / yearlyStats.totalRevenue) * 100).toFixed(1)
                          : 0}% din total
                      </p>
                    </div>
                  </div>
                ))}
                {Object.keys(yearlyStats.gasTypeStats).length === 0 && (
                  <p className="text-sm text-gray-500 text-center py-4">
                    Nu există date pentru anul selectat
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
}
