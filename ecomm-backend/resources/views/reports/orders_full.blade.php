<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Orders Report</title>

    <style>
        body {
            font-family: Arial, sans-serif;
            font-size: 12px;
            padding: 10px 20px;
        }

        .logo img {
            width: 55px;
            display: block;
            margin: 0 auto 5px auto;
        }

        .title {
            text-align: center;
            font-size: 20px;
            font-weight: bold;
            margin-top: 0;
            margin-bottom: 4px;
        }

        .filters {
            text-align: center;
            color: #444;
            margin-bottom: 15px;
            font-size: 12px;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 5px;
        }

        th {
            background: #eee;
            padding: 6px;
            border: 1px solid #ccc;
            font-weight: bold;
        }

        td {
            padding: 6px;
            border: 1px solid #ccc;
        }

        tr:nth-child(even) {
            background: #fafafa;
        }

        .watermark {
            position: fixed;
            top: 40%;
            left: 50%;
            transform: translate(-50%, -50%);
            font-size: 80px;
            font-weight: bold;
            color: rgba(200, 200, 200, 0.20);
            z-index: 0;
            pointer-events: none;
            user-select: none;
            white-space: nowrap;
        }
    </style>
</head>

<body>
    <div class="watermark">RedStreet Sneakers</div>

    @if (!empty($logoBase64))
        <div class="logo">
            <img src="{{ $logoBase64 }}" alt="Logo">
        </div>
    @endif

    <div class="title">RedStreet Sneakers Orders Report</div>

    <div class="filters">
        @if(!empty($filters['region_name']))
            Region: {{ $filters['region_name'] }} |
        @endif
        @if(!empty($filters['date_from']))
            From: {{ $filters['date_from'] }} |
        @endif
        @if(!empty($filters['date_to']))
            To: {{ $filters['date_to'] }} |
        @endif
        @if(!empty($filters['status']))
            Status: {{ ucfirst($filters['status']) }}
        @endif
    </div>

    <table>
        <thead>
        <tr>
            <th style="width: 40px;">ID</th>
            <th>Customer</th>
            <th style="width: 120px;">Region</th>
            <th style="width: 120px;">Date</th>
            <th style="width: 100px;">Status</th>
            <th style="width: 120px;">Total</th>
        </tr>
        </thead>

        <tbody>
        @foreach ($orders as $o)
            <tr>
                <td>{{ $o->id }}</td>
                <td>{{ $o->customer->name }}</td>
                <td>{{ $o->customer->region->name }}</td>
                <td>{{ $o->order_date }}</td>
                <td>{{ ucfirst($o->status) }}</td>
                <td>₱{{ number_format($o->total_amount, 2) }}</td>
            </tr>
        @endforeach
        </tbody>
    </table>

</body>
</html>
