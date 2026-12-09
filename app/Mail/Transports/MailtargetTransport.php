<?php

namespace App\Mail\Transports;

use Illuminate\Support\Facades\Http;
use RuntimeException;
use Symfony\Component\Mailer\SentMessage;
use Symfony\Component\Mailer\Transport\AbstractTransport;
use Symfony\Component\Mime\MessageConverter;

class MailtargetTransport extends AbstractTransport
{
    public function __construct(
        private readonly string $apiKey,
        private readonly string $endpoint,
        private readonly int $timeout = 15
    ) {
        parent::__construct();
    }

    protected function doSend(SentMessage $message): void
    {
        if (trim($this->apiKey) === '') {
            throw new RuntimeException('MAILTARGET_API_KEY belum dikonfigurasi di file .env.');
        }

        $email = MessageConverter::toEmail($message->getOriginalMessage());

        $fromList = $email->getFrom();
        $fromAddress = count($fromList) > 0
            ? $fromList[0]->getAddress()
            : (string) config('mail.from.address', 'noreply@lrs.co.id');
        $fromName = count($fromList) > 0 && $fromList[0]->getName() !== ''
            ? $fromList[0]->getName()
            : (string) config('mail.from.name', config('kawan_notifications.brand.company_name', 'PT Len Railway Systems'));

        $recipients = [];
        foreach ($email->getTo() as $address) {
            $item = ['email' => $address->getAddress()];
            if ($address->getName() !== '') {
                $item['name'] = $address->getName();
            }
            $recipients[] = $item;
        }

        $htmlBody = (string) ($email->getHtmlBody() ?? '');
        $textBody = $email->getTextBody();
        if ($textBody === null || trim((string) $textBody) === '') {
            $textBody = trim(preg_replace('/\s+/', ' ', strip_tags($htmlBody)) ?? '');
        }

        $response = Http::withToken($this->apiKey)
            ->acceptJson()
            ->asJson()
            ->timeout($this->timeout)
            ->post($this->resolveEndpoint(), [
                'from' => [
                    'email' => $fromAddress,
                    'name' => $fromName,
                ],
                'subject' => (string) ($email->getSubject() ?? ''),
                'bodyHtml' => $htmlBody,
                'bodyText' => (string) $textBody,
                'to' => $recipients,
            ]);

        if ($response->failed()) {
            $body = $response->json();
            if (is_array($body)) {
                $mainMsg = (string) ($body['message'] ?? $body['error'] ?? '');
                $extra = $body['errors'] ?? $body['data'] ?? null;
                $extraStr = is_array($extra) && $extra !== [] ? ' | '.json_encode($extra, JSON_UNESCAPED_UNICODE) : '';
                $errorDetail = trim($mainMsg.$extraStr);
            } else {
                $errorDetail = trim($response->body());
            }
            $errorDetail = $errorDetail !== '' ? $errorDetail : 'Terjadi kesalahan pada API Mailtarget.';

            throw new RuntimeException(
                sprintf('Mailtarget API HTTP %d: %s', $response->status(), $errorDetail)
            );
        }
    }

    public function __toString(): string
    {
        return 'mailtarget';
    }

    /**
     * Jika .env hanya mengisi base domain (mis. https://transmission.mailtarget.co),
     * otomatis lengkapi path resmi /v1/layang/transmissions agar tidak HTTP 404.
     */
    private function resolveEndpoint(): string
    {
        $raw = trim($this->endpoint);
        if ($raw === '') {
            return 'https://transmission.mailtarget.co/v1/layang/transmissions';
        }

        $path = parse_url($raw, PHP_URL_PATH);
        if ($path === null || $path === '' || $path === '/') {
            return rtrim($raw, '/').'/v1/layang/transmissions';
        }

        return $raw;
    }
}
