<?php

declare(strict_types=1);

require __DIR__.'/../backend/vendor/autoload.php';
$app = require __DIR__.'/../backend/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\Plan;
use App\Models\User;
use App\Support\PlanTiers;

PlanTiers::ensureCanonicalPlansExist();
$plan = Plan::query()->where('slug', 'pro')->firstOrFail();
$owner = User::query()->updateOrCreate(
    ['phone' => '+9647709990001'],
    ['name' => 'Sandbox Owner', 'role' => 'owner', 'email' => null, 'password' => null],
);
$admin = User::query()->updateOrCreate(
    ['email' => 'sandbox.admin@safrah.local'],
    ['name' => 'Sandbox Admin', 'role' => 'platform_admin', 'phone' => null, 'password' => bcrypt('sandbox-admin-pass')],
);
$ownerToken = $owner->createToken('sandbox-e2e-owner')->plainTextToken;
$adminToken = $admin->createToken('sandbox-e2e-admin')->plainTextToken;

echo json_encode([
    'owner_id' => $owner->id,
    'admin_id' => $admin->id,
    'plan_id' => $plan->id,
    'owner_token' => $ownerToken,
    'admin_token' => $adminToken,
], JSON_PRETTY_PRINT).PHP_EOL;
