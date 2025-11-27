<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Orders Report</title>

    <style>
        body {
            font-family: DejaVu Sans, sans-serif;
            font-size: 12px;
            color: #333;
        }

        .report-title {
            font-size: 20px;
            text-align: center;
            margin-bottom: 20px;
            font-weight: bold;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            page-break-inside: auto;
        }

        th {
            background: #f5f5f5;
            padding: 8px;
            border-bottom: 1px solid #ddd;
            font-weight: bold;
            text-align: left;
        }

        td {
            padding: 7px;
            border-bottom: 1px solid #eee;
        }

        tr {
            page-break-inside: avoid;
        }

        .wrapper {
            width: 100%;
        }
    </style>
</head>
<body>

<div class="report-title">RedStreet Sneakers Orders Report</div>

<table>
    <thead>
        <tr>
            <th style="width: 70px;">ID</th>
            <th style="width: 160px;">Customer</th>
            <th style="width: 120px;">Region</th>
            <th style="width: 120px;">Date</th>
            <th style="width: 100px;">Status</th>
            <th style="width: 120px;">Total</th>
        </tr>
    </thead>

    <tbody>
