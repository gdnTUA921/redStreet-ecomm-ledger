<?php

namespace App\Helpers;

use FPDF;

class ReportPdf extends FPDF
{
    public $filters = [];
    protected $angle = 0;

    // ---------------------------------------------------------
    // Rotation Helper
    // ---------------------------------------------------------
    function Rotate($angle, $x = null, $y = null)
    {
        if ($x === null) $x = $this->x;
        if ($y === null) $y = $this->y;

        if ($this->angle != 0) {
            $this->angle = 0;
            $this->_out('Q');
        }

        $this->angle = $angle;

        if ($angle != 0) {
            $angleRad = $angle * M_PI / 180;
            $c = cos($angleRad);
            $s = sin($angleRad);

            $cx = $x * $this->k;
            $cy = ($this->h - $y) * $this->k;

            $this->_out(sprintf(
                'q %.5F %.5F %.5F %.5F %.5F %.5F cm',
                $c, $s, -$s, $c,
                $cx - $cx * $c + $cy * $s,
                $cy - $cx * $s - $cy * $c
            ));
        }
    }

    function _endpage()
    {
        if ($this->angle != 0) {
            $this->angle = 0;
            $this->_out('Q');
        }
        parent::_endpage();
    }

    // ---------------------------------------------------------
    // HEADER
    // ---------------------------------------------------------
    function Header()
    {
        // Keep header Y stable
        $this->SetY(10);

        // WATERMARK — centered
        $watermark = "RedStreet Sneakers";

        $this->SetFont('Arial', 'B', 40);
        $this->SetTextColor(230, 230, 230);

        $textWidth = $this->GetStringWidth($watermark);
        $cx = $this->w / 2;
        $cy = $this->h / 2;

        $this->Rotate(35, $cx, $cy);
        $this->Text($cx - ($textWidth / 2), $cy, $watermark);
        $this->Rotate(0);

        $this->SetTextColor(0, 0, 0);

        // LOGO
        if (file_exists(public_path('redStreet.png'))) {
            $this->Image(public_path('redStreet.png'), 10, 8, 17);
        }

        // TITLE
        $this->Ln(4);
        $this->SetFont('Arial', 'B', 14);
        $this->Cell(0, 8, 'RedStreet Sneakers Orders Report', 0, 1, 'C');

        // FILTER LINE — Region / From / To / Status
        $this->SetFont('Arial', '', 10);

        $line = [];

        if (!empty($this->filters['region_name'])) {
            $line[] = "Region: " . $this->filters['region_name'];
        }

        if (!empty($this->filters['date_from'])) {
            $line[] = "From: " . $this->filters['date_from'];
        }

        if (!empty($this->filters['date_to'])) {
            $line[] = "To: " . $this->filters['date_to'];
        }

        if (!empty($this->filters['status'])) {
            $line[] = "Status: " . ucfirst($this->filters['status']);
        }

        if (!empty($line)) {
            $this->Cell(0, 6, implode(" | ", $line), 0, 1, 'C');
        }

        $this->Ln(2);

        // TABLE HEADER
        $this->SetFont('Arial', 'B', 10);
        $this->SetFillColor(230,230,230);

        $this->Cell(12, 8, 'ID',       1, 0, 'C', true);
        $this->Cell(40, 8, 'Customer', 1, 0, 'L', true);
        $this->Cell(35, 8, 'Region',   1, 0, 'L', true);
        $this->Cell(42, 8, 'Date',     1, 0, 'C', true);
        $this->Cell(28, 8, 'Status',   1, 0, 'C', true);
        $this->Cell(28, 8, 'Total',    1, 1, 'R', true);
    }

    // ---------------------------------------------------------
    // FOOTER
    // ---------------------------------------------------------
    function Footer()
    {
        $this->SetY(-15);
        $this->SetFont('Arial','',8);

        $this->Cell(0,5,'Generated on ' . date('Y-m-d H:i:s'),0,1,'L');

        $this->SetY(-10);
        $this->Cell(0,5,'Page ' . $this->PageNo() . '/{nb}',0,0,'R');
    }
}
