<?php

namespace App\Console\Commands;

use App\Actions\Cms\ProductCatalog;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use Ramsey\Uuid\Uuid;
use RuntimeException;

#[Signature('cms:import')]
#[Description('Import the original bilingual website into empty CMS pages')]
class ImportCmsContent extends Command
{
    public function handle(ProductCatalog $catalog): int
    {
        $copy = File::json(resource_path('js/i18n/site-copy.json'));

        foreach (config('cms.pages') as $page => $definition) {
            if ($page === 'navigation') {
                continue;
            }

            $imported = Cache::lock("cms-page:{$page}", 30)->block(5, function () use ($catalog, $copy, $page, $definition): bool {
                if (DB::table('cms_page_revisions')->where('page', $page)->exists()) {
                    return false;
                }

                $fields = array_values(array_filter(array_keys($definition['fields']), is_string(...)));
                $content = $this->localizedCopy($copy, $page, $fields);
                if (isset($definition['defaultItems'])) {
                    $content['items'] = $definition['defaultItems'];
                }
                if ($page === 'products') {
                    $content['items'] = $catalog->defaults();
                }
                if ($page === 'industries') {
                    $content['items'] = File::json(resource_path('js/data/industry-defaults.json'));
                }
                if ($page === 'about') {
                    $content['shared'] = $this->facilityPhotos();
                }

                DB::table('cms_page_revisions')->insert([
                    'page' => $page,
                    'content' => json_encode($content, JSON_THROW_ON_ERROR),
                    'published' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                return true;
            });

            $this->line(($imported ? 'Imported ' : 'Skipped ').$definition['title']);
        }

        return self::SUCCESS;
    }

    /**
     * @param  array<string, array<string, mixed>>  $copy
     * @param  list<string>  $fields
     * @return array<string, array<string, string>>
     */
    private function localizedCopy(array $copy, string $page, array $fields): array
    {
        $content = [];
        foreach (['en', 'tr'] as $lang) {
            $content[$lang] = [
                'seoTitle' => $copy[$lang]['meta'][$page]['title'],
                'seoDescription' => $copy[$lang]['meta'][$page]['description'],
            ];
            foreach ($fields as $field) {
                $value = data_get($copy[$lang][$page], str_replace('__', '.', $field));
                if ($value !== null) {
                    $content[$lang][$field] = is_array($value) ? implode("\n\n", $value) : $value;
                }
            }
        }

        return $content;
    }

    /** @return array<string, string> */
    private function facilityPhotos(): array
    {
        $photos = [
            'gallery0' => 'production-hall.jpg',
            'gallery1' => 'warehouse-exterior.jpg',
            'gallery2' => 'warehouse-loading.jpg',
            'gallery3' => 'facility-entrance.jpg',
            'gallery4' => 'office-facade.jpg',
            'gallery5' => 'storage-hall.jpg',
            'gallery6' => 'site-yard.jpg',
        ];
        $assets = [];
        $disk = Storage::disk('local');
        foreach ($photos as $slot => $photo) {
            $contents = File::get(resource_path("js/assets/facility/{$photo}"));
            $name = Uuid::uuid5(Uuid::NAMESPACE_URL, 'duman-kimya/facility/'.$photo.'/'.hash('sha256', $contents)).'.jpg';
            if (! $disk->put("cms/about/{$name}", $contents)) {
                throw new RuntimeException("Unable to import facility photo {$photo}.");
            }
            $assets[$slot] = $name;
        }

        $assets['mainImage'] = $assets['gallery4'];

        return $assets;
    }
}
