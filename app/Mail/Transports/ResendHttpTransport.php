<?php

namespace App\Mail\Transports;

use Illuminate\Support\Facades\Http;
use RuntimeException;
use Symfony\Component\Mailer\SentMessage;
use Symfony\Component\Mailer\Transport\AbstractTransport;
use Symfony\Component\Mime\MessageConverter;

/**
 * Fallback HTTP transport untuk Resend API (POST https://api.resend.com/emails)
 * agar MAIL_MAILER=resend langsung berjalan tanpa bergantung pada package vendor tambahan.
 */
class ResendHttpTransport extends AbstractTransport
{
    public function __construct(
        private readonly string $apiKey,
        private readonly string $endpoint = 'https://api.resend.com/emails',
        private readonly int $timeout = 15
    ) {
        parent::__construct();
    }

    protected function doSend(SentMessage $message): void
    {
        if (trim($this->apiKey) === '') {
            throw new RuntimeException('RESEND_API_KEY belum dikonfigurasi di file .env.');
        }

        $email = MessageConverter::toEmail($message->getOriginalMessage());

        $fromList = $email->getFrom();
        if (count($fromList) > 0) {
            $fromAddr = $fromList[0]->getAddress();
            $fromName = $fromList[0]->getName();
            $fromHeader = $fromName !== '' ? sprintf('%s <%s>', $fromName, $fromAddr) : $fromAddr;
        } else {
            $fromAddr = (string) config('mail.from.address', 'onboarding@resend.dev');
            $fromName = (string) config('mail.from.name', config('kawan_notifications.brand.company_name', 'PT Len Railway Systems'));
            $fromHeader = $fromName !== '' ? sprintf('%s <%s>', $fromName, $fromAddr) : $fromAddr;
        }

        $toAddresses = [];
        foreach ($email->getTo() as $address) {
            $toAddresses[] = $address->getAddress();
        }

        $htmlBody = (string) ($email->getHtmlBody() ?? '');
        $textBody = $email->getTextBody();
        if ($textBody === null || trim((string) $textBody) === '') {
            $textBody = trim(preg_replace('/\s+/', ' ', strip_tags($htmlBody)) ?? '');
        }

        $payload = [
            'from' => $fromHeader,
            'to' => $toAddresses,
            'subject' => (string) ($email->getSubject() ?? ''),
            'html' => $htmlBody,
            'text' => (string) $textBody,
        ];

        // Teruskan attachment & gambar inline CID (seperti logo LRS dari $message->embed())
        $attachments = [];
        foreach ($email->getAttachments() as $part) {
            $item = [
                'filename' => $part->getFilename() ?: 'attachment',
                'content' => base64_encode($part->getBody()),
            ];
            if ($part->hasContentId()) {
                $item['content_id'] = trim($part->getContentId(), '<>');
            }
            $attachments[] = $item;
        }
        if ($attachments !== []) {
            $payload['attachments'] = $attachments;
        }

        $response = Http::withToken($this->apiKey)
            ->acceptJson()
            ->asJson()
            ->timeout($this->timeout)
            ->post($this->endpoint, $payload);

        if ($response->failed()) {
            $body = $response->json();
            $errorDetail = is_array($body)
                ? (string) ($body['message'] ?? $body['error'] ?? $response->body())
                : trim($response->body());
            $errorDetail = $errorDetail !== '' ? $errorDetail : 'Terjadi kesalahan pada Resend API.';

            throw new RuntimeException(
                sprintf('Resend API HTTP %d: %s', $response->status(), $errorDetail)
            );
        }
    }

    public function __toString(): string
    {
        return 'resend';
    }
}
