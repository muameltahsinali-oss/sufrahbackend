# sufrahlogic patches — guest order realtime

Apply these files to [sufrahlogic](https://github.com/muameltahsinali-oss/sufrahlogic) and merge the `OrderController` snippets below.

## Files to copy

1. `app/Events/OrderStatusUpdated.php` — unified `order.status_updated` broadcast on `public-orders.{tracking_id}`
2. `app/Support/GuestOrderStatus.php` — guest timeline mapping
3. `database/migrations/2026_06_30_120000_add_status_history_to_orders_table.php`

## Order model

Add to `$fillable`: `'status_history'`

Add to `$casts`: `'status_history' => 'array'`

## OrderController helpers

Add imports:

```php
use App\Events\OrderStatusUpdated;
use App\Support\GuestOrderStatus;
```

Add methods:

```php
private function appendStatusHistory(Order $order, string $status): array
{
    $history = is_array($order->status_history) ? $order->status_history : [];
    $at = now()->toIso8601String();
    $last = $history[count($history) - 1] ?? null;
    if (! is_array($last) || ($last['status'] ?? null) !== $status) {
        $history[] = ['status' => $status, 'at' => $at];
    }
    return $history;
}

private function broadcastGuestStatus(Order $order): void
{
    if (! $order->tracking_id) {
        return;
    }
    $history = is_array($order->status_history) ? $order->status_history : [];
    event(new OrderStatusUpdated(
        (string) $order->tracking_id,
        (string) $order->status,
        optional($order->updated_at)->toIso8601String() ?? now()->toIso8601String(),
        GuestOrderStatus::guestStep((string) $order->status),
        $history,
    ));
}
```

On **order create** (`store`), after `$orderPayload = $this->serializeOrder($order)`:

```php
$order->update(['status_history' => $this->appendStatusHistory($order, 'submitted')]);
$this->broadcastGuestStatus($order->fresh());
```

On **status update** (`updateStatus` / `updateStatusForMenu`), replace direct `OrderStatusUpdated` calls with:

```php
$updates['status_history'] = $this->appendStatusHistory($order, $data['status']);
$order->update($updates);
$this->broadcastGuestStatus($order->fresh());
```

In `serializeOrder()` return array, add:

```php
'status_history' => is_array($order->status_history) ? $order->status_history : $this->appendStatusHistory($order, (string) $order->status),
```

## Deploy

```bash
php artisan migrate
```

Ensure Pusher credentials are set and `BROADCAST_DRIVER=pusher`.
