<?php

declare(strict_types=1);

require __DIR__.'/../backend/vendor/autoload.php';
$app = require __DIR__.'/../backend/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\Payment;
use App\Models\Subscription;
use App\Models\User;

$paymentId = (int) ($argv[1] ?? 0);
if ($paymentId <= 0) {
    fwrite(STDERR, "Usage: php scripts/alqaseh-sandbox-verify.php <payment_id>\n");
    exit(1);
}

$payment = Payment::query()->with(['plan', 'user'])->findOrFail($paymentId);
$owner = User::query()->find($payment->user_id);
$sub = Subscription::query()->where('user_id', $payment->user_id)->first();

echo json_encode([
    'payment' => [
        'id' => $payment->id,
        'status' => $payment->status,
        'gateway_payment_id' => $payment->gateway_payment_id,
        'gateway_order_id' => $payment->gateway_order_id,
        'gateway_status' => $payment->gateway_status,
        'billing_applied_at' => $payment->billing_applied_at?->toIso8601String(),
        'source' => $payment->source,
        'amount_cents' => $payment->amount_cents,
    ],
    'subscription' => $sub ? [
        'status' => $sub->status,
        'plan_id' => $sub->plan_id,
        'activation_source' => $sub->activation_source,
        'current_period_end' => $sub->current_period_end?->toIso8601String(),
    ] : null,
    'owner_plan' => $owner?->effectivePlan(),
], JSON_PRETTY_PRINT).PHP_EOL;
