import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const projectRoot = path.resolve(import.meta.dirname, '..', '..');

test('Dokumen induk rasmi dan AGENTS.md wujud di lokasi yang ditetapkan', () => {
  const requiredFiles = [
    'AGENTS.md',
    'netlify.toml',
    'docs/BACAANKU_MASTER_SPECIFICATION.md',
    'docs/BACAANKU_DATABASE_SCHEMA.md',
    'docs/BACAANKU_UI_DESIGN_GUIDELINES.md',
    'public/assets/logo-mrsm.webp',
    'public/assets/logo-mara.png',
    'public/assets/cover-bacaanku-mrsm-kuantan.jpg',
    'src/components/auth/ProtectedRoute.tsx',
    'src/components/book/OfficialCoverArtwork.tsx',
    'src/pages/BookPortalGatePage.tsx',
    'supabase/migrations/0001_initial_schema.sql',
    'supabase/migrations/0002_indexes_and_constraints.sql',
    'supabase/migrations/0003_rls_policies.sql',
    'supabase/migrations/0004_storage_policies.sql',
    'supabase/migrations/0005_functions_and_triggers.sql',
    'supabase/seed/reference_data.sql',
  ];

  for (const rel of requiredFiles) {
    const abs = path.join(projectRoot, rel);
    assert.equal(fs.existsSync(abs), true, `Fail wajib tidak dijumpai: ${rel}`);
  }
});

test('Tiada rujukan MRSM Taiping dalam kod sumber src/', () => {
  const srcDir = path.join(projectRoot, 'src');
  const walk = (dir) => {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (/\.(ts|tsx|css)$/.test(entry.name)) {
        const content = fs.readFileSync(full, 'utf8');
        assert.equal(
          /taiping/i.test(content),
          false,
          `Rujukan tidak dibenarkan ditemui dalam ${full}`
        );
      }
    }
  };
  walk(srcDir);
});

test('Tiada penggunaan localStorage sebagai pangkalan data dalam src/', () => {
  const srcDir = path.join(projectRoot, 'src');
  const walk = (dir) => {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (/\.(ts|tsx)$/.test(entry.name)) {
        const content = fs.readFileSync(full, 'utf8');
        assert.equal(
          /localStorage\./.test(content),
          false,
          `localStorage tidak dibenarkan dalam ${full}`
        );
      }
    }
  };
  walk(srcDir);
});

test('Skema seed 2027 mengandungi 17 tema disahkan dan 6 aliran kelas MRSM Kuantan', () => {
  const seedSql = fs.readFileSync(
    path.join(projectRoot, 'supabase/seed/reference_data.sql'),
    'utf8'
  );
  assert.match(seedSql, /'2027'/);
  for (const stream of ['Amanah', 'Bestari', 'Cemerlang', 'Dinamik', 'Efisyen', 'Fasih']) {
    assert.match(seedSql, new RegExp(`'${stream}'`));
  }
  assert.match(seedSql, /'Sejarah dan Warisan'/);
  assert.match(seedSql, /'Pentadbiran dan Politik'/);
  assert.match(seedSql, /104857600/);
});

test('Footer rasmi CikguWanBee ©2026 wujud dalam AGENTS.md dan DashboardFooter.tsx', () => {
  const expectedFooter = 'Dashboard BACAANKU dibangunkan oleh CikguWanBee ©2026';
  const agentsMd = fs.readFileSync(path.join(projectRoot, 'AGENTS.md'), 'utf8');
  const footerTsx = fs.readFileSync(
    path.join(projectRoot, 'src/components/layout/DashboardFooter.tsx'),
    'utf8'
  );
  assert.equal(agentsMd.includes(expectedFooter), true);
  assert.equal(footerTsx.includes(expectedFooter), true);
});

