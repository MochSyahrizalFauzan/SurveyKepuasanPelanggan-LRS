<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ComplaintSubmittedMail extends Mailable
{
    use Queueable, SerializesModels;

    /**
     * @param  array<string, mixed>  $payload
     * @param  array<string, mixed>  $recipient
     */
    public function __construct(
        public readonly string $subjectLine,
        public readonly array $payload,
        public readonly array $recipient
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: $this->subjectLine,
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.kawan.complaint-submitted',
            with: [
                'payload' => $this->payload,
                'recipient' => $this->recipient,
                'brand' => config('kawan_notifications.brand'),
            ],
        );
    }
}
