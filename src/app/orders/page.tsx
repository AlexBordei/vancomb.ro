'use client';

import { useState, useEffect } from 'react';
import { mockOrders } from '@/data/mockData';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Pagination } from '@/components/ui/pagination';
import { Plus, Search, Filter, MoreVertical, Eye, Edit, Trash2, Check, X, Clock, Truck, FileDown } from 'lucide-react';
import type { OrderStatus, Priority, Order } from '@/types';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import { exportFilteredOrders } from '@/lib/excel-export';

export default function OrdersPage() {
  const [orders, setOrders] = useState(mockOrders);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'all'>('all');
  const [isLoading, setIsLoading] = useState(false);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(25);

  // Dialog states
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Edit form state
  const [editForm, setEditForm] = useState<Partial<Order>>({});

  // Load orders from API (optional - can switch between mock and API)
  useEffect(() => {
    const loadOrders = async () => {
      setIsLoading(true);
      try {
        // Uncomment to use real API instead of mock data
        // const response = await fetch('/api/orders');
        // if (response.ok) {
        //   const data = await response.json();
        //   setOrders(data);
        // }

        // Using mock data for now
        setOrders(mockOrders);
      } catch (error) {
        console.error('Failed to load orders:', error);
        setOrders(mockOrders);
      } finally {
        setIsLoading(false);
      }
    };

    loadOrders();
  }, []);

  // Handler functions
  const handleViewOrder = (order: Order) => {
    setSelectedOrder(order);
    setViewDialogOpen(true);
  };

  const handleEditOrder = (order: Order) => {
    setSelectedOrder(order);
    setEditForm(order);
    setEditDialogOpen(true);
  };

  const handleDeleteOrder = (order: Order) => {
    setSelectedOrder(order);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (selectedOrder) {
      setOrders(orders.filter(o => o.id !== selectedOrder.id));
      setDeleteDialogOpen(false);
      setSelectedOrder(null);
    }
  };

  const handleSaveEdit = () => {
    if (selectedOrder && editForm) {
      setOrders(orders.map(o =>
        o.id === selectedOrder.id ? { ...o, ...editForm } : o
      ));
      setEditDialogOpen(false);
      setSelectedOrder(null);
      setEditForm({});
    }
  };

  const handleStatusChange = (orderId: string, newStatus: OrderStatus) => {
    setOrders(orders.map(o =>
      o.id === orderId ? { ...o, status: newStatus } : o
    ));
  };

  // Filter orders
  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.city.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || order.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  // Calculate pagination
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedOrders = filteredOrders.slice(startIndex, endIndex);

  // Handle page change
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Handle items per page change
  const handleItemsPerPageChange = (newItemsPerPage: number) => {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1); // Reset to first page
  };

  // Handle Excel export
  const handleExportExcel = () => {
    const filterDesc = [];
    if (statusFilter !== 'all') filterDesc.push(statusFilter);
    if (priorityFilter !== 'all') filterDesc.push(priorityFilter);
    if (searchTerm) filterDesc.push('cautare');

    const description = filterDesc.length > 0 ? filterDesc.join('_') : undefined;
    exportFilteredOrders(filteredOrders, description);
  };

  const getStatusBadgeVariant = (status: OrderStatus) => {
    switch (status) {
      case 'delivered':
        return 'default';
      case 'in_transit':
        return 'secondary';
      case 'assigned':
        return 'outline';
      case 'pending':
        return 'outline';
      case 'cancelled':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const getStatusLabel = (status: OrderStatus) => {
    switch (status) {
      case 'delivered':
        return 'Livrat';
      case 'in_transit':
        return 'În livrare';
      case 'assigned':
        return 'Asignat';
      case 'pending':
        return 'În așteptare';
      case 'cancelled':
        return 'Anulat';
      default:
        return status;
    }
  };

  const getPriorityBadgeColor = (priority: Priority) => {
    switch (priority) {
      case 'urgent':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'high':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'low':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      default:
        return 'bg-gray-100 text-gray-800';
    }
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
            Comenzi
          </h1>
          <p className="text-gray-500 mt-1">
            Gestionează toate comenzile de livrare gaz
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="gap-2"
            onClick={handleExportExcel}
            disabled={filteredOrders.length === 0}
          >
            <FileDown className="h-4 w-4" />
            Export Excel
          </Button>
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Comandă Nouă
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Filter className="h-4 w-4" />
            Filtre
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="Caută după nume, ID, oraș..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select
              value={statusFilter}
              onValueChange={(value) => setStatusFilter(value as OrderStatus | 'all')}
            >
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toate statusurile</SelectItem>
                <SelectItem value="pending">În așteptare</SelectItem>
                <SelectItem value="assigned">Asignat</SelectItem>
                <SelectItem value="in_transit">În livrare</SelectItem>
                <SelectItem value="delivered">Livrat</SelectItem>
                <SelectItem value="cancelled">Anulat</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={priorityFilter}
              onValueChange={(value) => setPriorityFilter(value as Priority | 'all')}
            >
              <SelectTrigger>
                <SelectValue placeholder="Prioritate" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toate prioritățile</SelectItem>
                <SelectItem value="urgent">Urgent</SelectItem>
                <SelectItem value="high">Ridicat</SelectItem>
                <SelectItem value="medium">Mediu</SelectItem>
                <SelectItem value="low">Scăzut</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Orders table */}
      <Card>
        <CardHeader>
          <CardTitle>
            {filteredOrders.length} Comenzi
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <p className="text-gray-500">Se încarcă comenzile...</p>
            </div>
          ) : paginatedOrders.length === 0 ? (
            <div className="flex items-center justify-center py-8">
              <p className="text-gray-500">Nu există comenzi care să corespundă criteriilor de filtrare.</p>
            </div>
          ) : (
            <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Adresă</TableHead>
                <TableHead>Tip Gaz</TableHead>
                <TableHead>Cantitate</TableHead>
                <TableHead>Prioritate</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Preț</TableHead>
                <TableHead>Acțiuni</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedOrders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-mono text-sm">{order.id}</TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{order.customerName}</p>
                      <p className="text-xs text-gray-500">{order.customerPhone}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="max-w-[200px]">
                      <p className="text-sm truncate">{order.address}</p>
                      <p className="text-xs text-gray-500">{order.city}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{order.gasType}</Badge>
                  </TableCell>
                  <TableCell>{order.quantity}L</TableCell>
                  <TableCell>
                    <Badge className={getPriorityBadgeColor(order.priority)}>
                      {order.priority.toUpperCase()}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getStatusBadgeVariant(order.status)}>
                      {getStatusLabel(order.status)}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium">
                    {order.totalPrice.toLocaleString('ro-RO')} RON
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleViewOrder(order)}
                        title="Vizualizează detalii"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEditOrder(order)}
                        title="Editează comanda"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" title="Mai multe acțiuni">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Acțiuni</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => handleStatusChange(order.id, 'assigned')}>
                            <Clock className="mr-2 h-4 w-4" />
                            Marchează ca asignat
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleStatusChange(order.id, 'in_transit')}>
                            <Truck className="mr-2 h-4 w-4" />
                            Marchează în livrare
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleStatusChange(order.id, 'delivered')}>
                            <Check className="mr-2 h-4 w-4" />
                            Marchează ca livrat
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => handleDeleteOrder(order)}
                            className="text-red-600"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Șterge comanda
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {/* Pagination */}
          {totalPages > 1 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredOrders.length}
              itemsPerPage={itemsPerPage}
              onPageChange={handlePageChange}
              onItemsPerPageChange={handleItemsPerPageChange}
            />
          )}
            </>
          )}
        </CardContent>
      </Card>

      {/* View Order Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Detalii Comandă</DialogTitle>
            <DialogDescription>
              Informații complete despre comanda selectată
            </DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">ID Comandă</label>
                  <p className="text-base font-mono">{selectedOrder.id}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Status</label>
                  <div className="mt-1">
                    <Badge variant={getStatusBadgeVariant(selectedOrder.status)}>
                      {getStatusLabel(selectedOrder.status)}
                    </Badge>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Client</label>
                  <p className="text-base">{selectedOrder.customerName}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Telefon</label>
                  <p className="text-base">{selectedOrder.customerPhone}</p>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500">Adresă Livrare</label>
                <p className="text-base">{selectedOrder.address}</p>
                <p className="text-sm text-gray-500">{selectedOrder.city}</p>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Tip Gaz</label>
                  <p className="text-base">{selectedOrder.gasType}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Cantitate</label>
                  <p className="text-base">{selectedOrder.quantity}L</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Preț Total</label>
                  <p className="text-base font-semibold">
                    {selectedOrder.totalPrice.toLocaleString('ro-RO')} RON
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Data Comandă</label>
                  <p className="text-base">
                    {new Date(selectedOrder.orderDate).toLocaleDateString('ro-RO')}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Prioritate</label>
                  <div className="mt-1">
                    <Badge className={getPriorityBadgeColor(selectedOrder.priority)}>
                      {selectedOrder.priority.toUpperCase()}
                    </Badge>
                  </div>
                </div>
              </div>

              {selectedOrder.deliveryDate && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Data Livrare</label>
                  <p className="text-base">
                    {new Date(selectedOrder.deliveryDate).toLocaleDateString('ro-RO')}
                  </p>
                </div>
              )}

              {selectedOrder.notes && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Note</label>
                  <p className="text-base">{selectedOrder.notes}</p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewDialogOpen(false)}>
              Închide
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Order Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Editează Comandă</DialogTitle>
            <DialogDescription>
              Modifică detaliile comenzii
            </DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Nume Client</label>
                  <Input
                    value={editForm.customerName || ''}
                    onChange={(e) => setEditForm({ ...editForm, customerName: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Telefon</label>
                  <Input
                    value={editForm.customerPhone || ''}
                    onChange={(e) => setEditForm({ ...editForm, customerPhone: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Adresă</label>
                <Input
                  value={editForm.address || ''}
                  onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                />
              </div>

              <div>
                <label className="text-sm font-medium">Oraș</label>
                <Input
                  value={editForm.city || ''}
                  onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Tip Gaz</label>
                  <Select
                    value={editForm.gasType || selectedOrder.gasType}
                    onValueChange={(value) => setEditForm({ ...editForm, gasType: value as import('@/types').GasType })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="LPG">LPG</SelectItem>
                      <SelectItem value="CNG">CNG</SelectItem>
                      <SelectItem value="LNG">LNG</SelectItem>
                      <SelectItem value="Propane">Propane</SelectItem>
                      <SelectItem value="Butane">Butane</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium">Cantitate (L)</label>
                  <Input
                    type="number"
                    value={editForm.quantity || ''}
                    onChange={(e) => setEditForm({ ...editForm, quantity: parseInt(e.target.value) })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Status</label>
                  <Select
                    value={editForm.status || selectedOrder.status}
                    onValueChange={(value) => setEditForm({ ...editForm, status: value as OrderStatus })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">În așteptare</SelectItem>
                      <SelectItem value="assigned">Asignat</SelectItem>
                      <SelectItem value="in_transit">În livrare</SelectItem>
                      <SelectItem value="delivered">Livrat</SelectItem>
                      <SelectItem value="cancelled">Anulat</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium">Prioritate</label>
                  <Select
                    value={editForm.priority || selectedOrder.priority}
                    onValueChange={(value) => setEditForm({ ...editForm, priority: value as Priority })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="urgent">Urgent</SelectItem>
                      <SelectItem value="high">Ridicat</SelectItem>
                      <SelectItem value="medium">Mediu</SelectItem>
                      <SelectItem value="low">Scăzut</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Note</label>
                <Input
                  value={editForm.notes || ''}
                  onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                  placeholder="Adaugă note despre comandă..."
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Anulează
            </Button>
            <Button onClick={handleSaveEdit}>
              Salvează Modificările
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmare Ștergere</DialogTitle>
            <DialogDescription>
              Ești sigur că vrei să ștergi această comandă? Această acțiune nu poate fi anulată.
            </DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="py-4">
              <p className="text-sm">
                <span className="font-medium">Comandă:</span> {selectedOrder.id}
              </p>
              <p className="text-sm">
                <span className="font-medium">Client:</span> {selectedOrder.customerName}
              </p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Anulează
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              <Trash2 className="h-4 w-4 mr-2" />
              Șterge Comanda
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
          </div>
        </main>
      </div>
    </div>
  );
}
