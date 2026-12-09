<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class TestNotificationMail extends Mailable
{
    use Queueable, SerializesModels;

    /**
     * @param  array<string, mixed>  $recipient
     */
    public function __construct(
        public readonly string $subjectLine,
        public readonly array $recipient,
        public readonly string $mailerDriver,
        public readonly string $sentAtWib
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
            view: 'emails.kawan.test-notification',
            with: [
                'recipient' => $this->recipient,
                'mailerDriver' => $this->mailerDriver,
                'sentAtWib' => $this->sentAtWib,
                'brand' => config('kawan_notifications.brand'),
            ],
        );
    }
}
