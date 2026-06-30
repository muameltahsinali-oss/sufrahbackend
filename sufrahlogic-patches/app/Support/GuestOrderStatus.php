<?php

namespace App\Support;

final class GuestOrderStatus
{
    private const MAP = [
        'submitted' => 'sent',
        'payment_pending' => 'payment_pending',
        'paid' => 'accepted',
        'preparing' => 'preparing',
        'ready' => 'ready',
        'out_for_delivery' => 'delivering',
        'completed' => 'done',
        'cancelled' => 'cancelled',
    ];

    public static function guestStep(?string $status): ?string
    {
        if (! $status) {
            return null;
        }

        return self::MAP[strtolower(trim($status))] ?? null;
    }
}
