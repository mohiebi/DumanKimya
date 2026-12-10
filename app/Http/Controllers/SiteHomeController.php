<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;

class SiteHomeController extends Controller
{
    public function __invoke(Request $request): RedirectResponse
    {
        $route = $this->isTurkishAddress($request->ip()) ? 'site.tr.home' : 'site.en.home';

        return to_route($route, $request->query())->header('Cache-Control', 'private, no-store');
    }

    private function isTurkishAddress(?string $ip): bool
    {
        $packed = $ip !== null ? inet_pton($ip) : false;
        if ($packed === false) {
            return false;
        }

        $address = bin2hex($packed);
        if (str_starts_with($address, '00000000000000000000ffff')) {
            $address = substr($address, 24);
        }

        $family = strlen($address) === 8 ? 'ipv4' : 'ipv6';
        /** @var list<array{string, string}> $ranges */
        $ranges = File::json(resource_path('turkiye-ip-ranges.json'))[$family];

        $first = 0;
        $last = count($ranges) - 1;
        while ($first <= $last) {
            $middle = intdiv($first + $last, 2);
            [$start, $end] = $ranges[$middle];

            if (strcmp($address, $start) < 0) {
                $last = $middle - 1;
            } elseif (strcmp($address, $end) > 0) {
                $first = $middle + 1;
            } else {
                return true;
            }
        }

        return false;
    }
}
