<?php

namespace App\Exports;

use App\Models\Region;
use Illuminate\Database\Eloquent\Builder as EloquentBuilder;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Collection;

use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithColumnWidths;
use Maatwebsite\Excel\Concerns\WithEvents;

use Maatwebsite\Excel\Events\AfterSheet;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class OrdersExport implements
    FromCollection,
    WithHeadings,
    WithMapping,
    WithColumnWidths,
    WithEvents
{
    /**
     * @var \Illuminate\Support\Collection|\Illuminate\Database\Eloquent\Builder
     */
    protected $source;

    protected $filters = [];
    protected $regionLabel;

    public function __construct($source, array $filters = [])
    {
        $this->source  = $source;
        $this->filters = $filters;

        // Resolve region name for header line
        if (!empty($filters['region_id'])) {
            $region = Region::find($filters['region_id']);
            $this->regionLabel = $region ? $region->name : ('Region #' . $filters['region_id']);
        } else {
            $this->regionLabel = 'All';
        }
    }

    /**
     * Return final collection of orders
     */
    public function collection()
    {
        // If it's a query → get()
        if ($this->source instanceof Builder || $this->source instanceof EloquentBuilder) {
            return $this->source
                ->with(['customer.region'])
                ->orderBy('id', 'asc')
                ->get();
        }

        // If it's a collection → load & sort
        if ($this->source instanceof Collection) {
            return $this->source
                ->loadMissing('customer.region')
                ->sortBy('id')
                ->values();
        }

        return collect();
    }

    /**
     * Table headings
     */
    public function headings(): array
    {
        return [
            'ID',
            'Customer',
            'Region',
            'Date',
            'Status',
            'Total Amount',
        ];
    }

    /**
     * Row mapping
     */
    public function map($order): array
    {
        return [
            $order->id,
            optional($order->customer)->name ?? '',
            optional(optional($order->customer)->region)->name ?? '',
            $order->order_date,
            ucfirst($order->status),
            '₱' . number_format($order->total_amount, 2),
        ];
    }

    /**
     * Column widths for XLSX
     */
    public function columnWidths(): array
    {
        return [
            'A' => 8,   // ID
            'B' => 35,  // Customer
            'C' => 18,  // Region
            'D' => 22,  // Date
            'E' => 14,  // Status
            'F' => 18,  // Total
        ];
    }

    /**
     * Title + Filters + Header styling for XLSX
     */
    public function registerEvents(): array
    {
        return [
            AfterSheet::class => function (AfterSheet $event) {

                /** @var Worksheet $sheet */
                $sheet = $event->sheet->getDelegate();

                // Insert 4 rows so header shifts to row 5
                $sheet->insertNewRowBefore(1, 4);

                // ---------------- Title ----------------
                $sheet->mergeCells('B1:F1');
                $sheet->setCellValue('B1', 'RedStreet Sneakers Orders Report');

                $sheet->getStyle('B1')->getFont()
                    ->setBold(true)
                    ->setSize(18);

                $sheet->getStyle('B1')->getAlignment()
                    ->setHorizontal('center');

                // ---------------- Filters ----------------
                $from   = $this->filters['date_from'] ?? 'All';
                $to     = $this->filters['date_to']   ?? 'All';
                $statusRaw = $this->filters['status'] ?? null;
                $status = $statusRaw ? ucfirst($statusRaw) : 'All';

                $filterText = sprintf(
                    'Region: %s | From: %s | To: %s | Status: %s',
                    $this->regionLabel,
                    $from,
                    $to,
                    $status
                );

                $sheet->mergeCells('B2:F2');
                $sheet->setCellValue('B2', $filterText);

                $sheet->getStyle('B2')->getFont()
                    ->setItalic(true)
                    ->setSize(11);

                $sheet->getStyle('B2')->getAlignment()
                    ->setHorizontal('center');

                // ---------------- Header row (A5:F5) ----------------
                $sheet->getStyle('A5:F5')->getFont()->setBold(true);
                $sheet->getStyle('A5:F5')->getAlignment()->setHorizontal('center');

                $sheet->getStyle('A5:F5')->getFill()
                    ->setFillType(\PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID)
                    ->getStartColor()->setARGB('FFEFEFEF');
            },
        ];
    }
}
