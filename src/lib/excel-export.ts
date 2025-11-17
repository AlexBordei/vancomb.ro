import * as XLSX from 'xlsx'
import { Order } from '@/types'
import { format } from 'date-fns'
import { ro } from 'date-fns/locale'

// Map status to Romanian labels
const statusLabels: Record<Order['status'], string> = {
  pending: 'În așteptare',
  assigned: 'Asignată',
  in_transit: 'În tranzit',
  delivered: 'Livrată',
  cancelled: 'Anulată',
}

// Map priority to Romanian labels
const priorityLabels: Record<Order['priority'], string> = {
  low: 'Scăzută',
  medium: 'Medie',
  high: 'Ridicată',
  urgent: 'Urgentă',
}

// Map gas type to Romanian labels
const gasTypeLabels: Record<Order['gasType'], string> = {
  LPG: 'GPL',
  CNG: 'GNC',
  LNG: 'GNL',
  Propane: 'Propan',
  Butane: 'Butan',
}

export interface ExportColumn {
  header: string
  key: keyof Order | string
  format?: (value: any, order: Order) => string | number
}

const defaultColumns: ExportColumn[] = [
  { header: 'ID Comandă', key: 'id' },
  { header: 'Client', key: 'customerName' },
  { header: 'Telefon', key: 'customerPhone' },
  { header: 'Adresă', key: 'address' },
  { header: 'Oraș', key: 'city' },
  {
    header: 'Tip Gaz',
    key: 'gasType',
    format: (value: Order['gasType']) => gasTypeLabels[value] || value
  },
  {
    header: 'Cantitate (L)',
    key: 'quantity',
    format: (value: number) => value.toLocaleString('ro-RO')
  },
  {
    header: 'Prioritate',
    key: 'priority',
    format: (value: Order['priority']) => priorityLabels[value] || value
  },
  {
    header: 'Status',
    key: 'status',
    format: (value: Order['status']) => statusLabels[value] || value
  },
  {
    header: 'Preț (RON)',
    key: 'totalPrice',
    format: (value: number) => value.toLocaleString('ro-RO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  },
  {
    header: 'Data Comandă',
    key: 'orderDate',
    format: (value: string) => {
      try {
        return format(new Date(value), 'dd MMM yyyy, HH:mm', { locale: ro })
      } catch {
        return value
      }
    }
  },
  {
    header: 'Data Livrare Solicitată',
    key: 'requestedDeliveryDate',
    format: (value: string) => {
      try {
        return format(new Date(value), 'dd MMM yyyy', { locale: ro })
      } catch {
        return value
      }
    }
  },
  {
    header: 'Data Livrare Efectivă',
    key: 'deliveryDate',
    format: (value: string | undefined, order: Order) => {
      if (!value) return '-'
      try {
        return format(new Date(value), 'dd MMM yyyy, HH:mm', { locale: ro })
      } catch {
        return value || '-'
      }
    }
  },
  { header: 'Observații', key: 'notes', format: (value: string | undefined) => value || '-' },
]

export interface ExportOptions {
  filename?: string
  columns?: ExportColumn[]
  sheetName?: string
}

/**
 * Export orders to Excel file
 * @param orders - Array of orders to export
 * @param options - Export options (filename, columns, sheetName)
 */
export function exportOrdersToExcel(orders: Order[], options: ExportOptions = {}) {
  const {
    filename = `comenzi_${format(new Date(), 'yyyy-MM-dd_HH-mm')}.xlsx`,
    columns = defaultColumns,
    sheetName = 'Comenzi',
  } = options

  // Prepare data for Excel
  const data = orders.map(order => {
    const row: Record<string, any> = {}
    columns.forEach(col => {
      const value = order[col.key as keyof Order]
      row[col.header] = col.format ? col.format(value, order) : value
    })
    return row
  })

  // Create workbook and worksheet
  const worksheet = XLSX.utils.json_to_sheet(data)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName)

  // Auto-size columns
  const columnWidths = columns.map(col => {
    // Calculate max width based on header and sample data
    const headerLength = col.header.length
    const maxDataLength = Math.max(
      ...data.slice(0, 100).map(row => String(row[col.header] || '').length)
    )
    return { wch: Math.min(Math.max(headerLength, maxDataLength) + 2, 50) }
  })
  worksheet['!cols'] = columnWidths

  // Style the header row (bold)
  const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1')
  for (let col = range.s.c; col <= range.e.c; col++) {
    const cellAddress = XLSX.utils.encode_cell({ r: 0, c: col })
    if (!worksheet[cellAddress]) continue
    worksheet[cellAddress].s = {
      font: { bold: true },
      fill: { fgColor: { rgb: "CCCCCC" } }
    }
  }

  // Generate and download file
  XLSX.writeFile(workbook, filename)
}

/**
 * Export current view/filtered orders
 * Useful for exporting only visible data after applying filters
 */
export function exportFilteredOrders(orders: Order[], filterDescription?: string) {
  const filename = filterDescription
    ? `comenzi_${filterDescription}_${format(new Date(), 'yyyy-MM-dd_HH-mm')}.xlsx`
    : `comenzi_filtrate_${format(new Date(), 'yyyy-MM-dd_HH-mm')}.xlsx`

  exportOrdersToExcel(orders, { filename })
}
