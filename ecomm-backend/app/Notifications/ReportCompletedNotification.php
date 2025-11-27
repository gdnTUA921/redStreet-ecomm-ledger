<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ReportCompletedNotification extends Notification implements ShouldQueue
{
    use Queueable;

    protected $format;
    protected $filePath;

    public function __construct($format, $filePath)
    {
        $this->format = $format;
        $this->filePath = $filePath;
    }

    public function via($notifiable)
    {
        return ['mail'];
    }

    public function toMail($notifiable)
    {
        $url = asset('storage/' . str_replace('public/', '', $this->filePath));

        return (new MailMessage)
            ->subject('Your Report is Ready')
            ->greeting('Hello Admin User!')
            ->line("Your " . strtoupper($this->format) . " report has been successfully generated.")
            ->action('Download Report', $url)
            ->line('Thank you for using the E-Commerce Ledger Reporting System!')
            ->salutation('Regards, Laravel');
    }
}

