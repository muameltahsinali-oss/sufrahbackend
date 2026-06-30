# Backend: Orders Workflow (sufrahlogic)

Frontend orders rebuild expects the following API and realtime changes in **sufrahlogic**.

## Status vocabulary

Canonical statuses:

| Status | Description |
|--------|-------------|
| `submitted` | New order (initial state on create) |
| `payment_pending` | Awaiting payment |
| `paid` | Payment confirmed |
| `preparing` | In kitchen |
| `ready` | Ready for pickup / handoff |
| `out_for_delivery` | Handed to driver (delivery only) |
| `completed` | Closed |
| `cancelled` | Cancelled |

Legacy values (`pending`, `accepted`, `done`, etc.) should still be accepted on read but new writes should use the canonical set.

## Menu setting: `order_payment_timing`

Merge into `menus.settings` JSON (do not replace entire settings object):

- `before_kitchen` (default) — payment before kitchen starts
- `after_ready` — kitchen first, payment when ready

Example PATCH body fragment:

```json
{
  "settings": {
    "order_payment_timing": "after_ready"
  }
}
```

## List orders: include items

`GET /menus/{menuId}/orders` should return each order with `items[]` (or support `?include=items`).

Minimum item shape:

```json
{
  "id": 1,
  "name": "Burger",
  "quantity": 2,
  "line_total": 12000,
  "option_selections": [{ "group_name": "Size", "name": "Large" }]
}
```

Frontend also accepts aliases: `line_items`, `order_items`.

## Status update validation

`PUT /menus/{menuId}/orders/{orderId}` (or equivalent) should validate transitions per fulfillment type and `order_payment_timing`. See `lib/orders/workflow.js` in sufrahFrontend for the reference state machine.

Delivery orders must allow `ready → out_for_delivery → completed`.

## Realtime (Pusher)

### Restaurant (private)

Channel: `private-orders.{menuId}`

Broadcast on status change (in addition to existing `order.created`):

- Event names (bind any): `order.updated`, `OrderUpdated`, `order.status_updated`, `OrderStatusUpdated`

### Guest (public)

Channel: `public-orders.{tracking_id}`

Broadcast on order create and every status change:

- Event: `order.status_updated`
- Payload: `{ tracking_id, status, updated_at, guest_timeline_step, status_history, order }`

`GET /public/orders/{tracking_id}` should include `status_history[]` with `{ status, at }` entries.

## Initial status on create

Guest checkout should create orders with `status: submitted` (not `pending` / `new`).

## Migration notes

Existing orders with legacy statuses can remain; frontend `normalizeOrder.js` maps them at display time. Optional one-off migration in backend is recommended for reporting consistency.
