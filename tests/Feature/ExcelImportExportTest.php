<?php

namespace Tests\Feature;

use Tests\TestCase;

class ExcelImportExportTest extends TestCase
{
    public function test_admin_dashboard_renders_separate_import_modal_and_combined_export_button(): void
    {
        $response = $this->get('/admin');

        $response->assertStatus(200);
        $response->assertSee('btn-open-excel-import', false);
        $response->assertSee('btn-open-report-overview', false);
        $response->assertSee('btn-open-excel-import-complaints', false);
        $response->assertSee('kawan-excel-import-modal', false);
        $response->assertSee('kawan-import-tab-survey', false);
        $response->assertSee('kawan-import-tab-complaint', false);
        $response->assertSee('kawan-import-dropzone', false);
        $response->assertSee('kawan-import-adjustments', false);
        $response->assertSee('kawan-import-batch-list', false);
        $response->assertSee('Total Baris Sumber');
        $response->assertSee('Import Excel');
    }

    public function test_public_pages_do_not_load_admin_excel_import_or_xlsx_bundle(): void
    {
        foreach (['/', '/survei', '/keluhan'] as $uri) {
            $response = $this->get($uri);

            $response->assertStatus(200);
            $response->assertDontSee('admin-import-export', false);
            $response->assertDontSee('kawan-excel-import-modal', false);
        }
    }
}
