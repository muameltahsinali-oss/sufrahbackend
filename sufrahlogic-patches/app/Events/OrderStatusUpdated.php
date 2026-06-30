<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class OrderStatusUpdated implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public string $trackingId;

    public string $status;

    public string $updatedAt;

    public ?string $guestTimelineStep;

    /** @var array<int, array{status: string, at: string}> */
    public array $statusHistory;

    /**
     * @param  array<int, array{status: string, at: string}>  $statusHistory
     */
    public function __construct(
        string $trackingId,
        string $status,
        string $updatedAt,
        ?string $guestTimelineStep = null,
        array $statusHistory = [],
    ) {
        $this->trackingId = $trackingId;
        $this->status = $status;
        $this->updatedAt = $updatedAt;
        $this->guestTimelineStep = $guestTimelineStep;
        $this->statusHistory = $statusHistory;
    }

    public function broadcastOn(): array
    {
        return [
            new Channel('public-orders.'.$this->trackingId),
        ];
    }

    public function broadcastAs(): string
    {
        return 'order.status_updated';
    }

    public function broadcastWith(): array
    {
        return [
            'tracking_id' => $this->trackingId,
            'status' => $this->status,
            'updated_at' => $this->updatedAt,
            'guest_timeline_step' => $this->guestTimelineStep,
            'status_history' => $this->statusHistory,
            'order' => [
                'tracking_id' => $this->trackingId,
                'status' => $this->status,
                'updated_at' => $this->updatedAt,
                'status_history' => $this->statusHistory,
            ],
        ];
    }
}
