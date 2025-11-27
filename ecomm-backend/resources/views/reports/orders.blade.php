<!DOCTYPE html>
<html>
<head>
  <title>Order Ledger Report</title>
  <style>
    body { font-family: Arial, sans-serif; font-size: 11px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 15px; }
    th, td { border: 1px solid #ccc; padding: 4px; text-align: left; }
    th { background: #f0f0f0; }
  </style>
</head>
<body>
  <h2>E-Commerce Shoe Order Ledger</h2>
  <table>
    <thead>
      <tr>
        <th>ID</th><th>Customer</th><th>Region</th><th>Date</th>
        <th>Total</th><th>Status</th><th>Payment</th>
      </tr>
    </thead>
    <tbody>
      @foreach($orders as $o)
      <tr>
        <td>{{ $o->id }}</td>
        <td>{{ $o->customer->name }}</td>
        <td>{{ $o->customer->region->name ?? '-' }}</td>
        <td>{{ $o->order_date->format('Y-m-d') }}</td>
        <td>{{ number_format($o->total_amount, 2) }}</td>
        <td>{{ $o->status }}</td>
        <td>{{ $o->payment_method }}</td>
      </tr>
      @endforeach
    </tbody>
  </table>
</body>
</html>
