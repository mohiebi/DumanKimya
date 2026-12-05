<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('cms:admin {email : Email of an existing account}')]
#[Description('Grant CMS administrator access to an existing account')]
class CreateCmsAdmin extends Command
{
    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $user = User::where('email', strtolower($this->argument('email')))->first();
        if ($user === null) {
            $this->error('Account not found.');

            return self::FAILURE;
        }

        $user->forceFill(['cms_role' => 'admin'])->save();
        $this->info('CMS administrator access granted.');

        return self::SUCCESS;
    }
}
