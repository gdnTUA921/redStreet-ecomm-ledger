@foreach($orders as $o)
<tr>
    <td>{{ $o->id }}</td>
    <td>{{ $o->customer->name ?? 'N/A' }}</td>
    <td>{{ $o->customer->region->name ?? 'N/A' }}</td>
    <td>{{ optional($o->order_date)->format('Y-m-d') }}</td>
    <td>{{ ucfirst($o->status) }}</td>
    <td>
        ₱{{ number_format($o->total_amount ?? 0, 2) }}
    </td>
</tr>
@endforeach
