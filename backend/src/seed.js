'use strict';

/**
 * seed.js — seed CSDL tu data/questions.json + data/vocabulary.json
 * (file seed do data agent quan ly) va tao 2 tai khoan demo.
 *
 * - Chiu duoc file seed CHUA TON TAI (in canh bao, bo qua, van tao demo user).
 * - Chay lai duoc (idempotent): chi seed cau hoi/tu vung CHUA CO theo id
 *   (bo qua id da ton tai), chi tao demo user khi email chua ton tai.
 *   Ly do: tu khi co backup/khoi phuc, DB ton tai qua cac lan deploy nen
 *   seed dang "bo qua ca bang khi count > 0" se khien bo de MOI day len
 *   sau do khong bao gio duoc seed. Bo de IELTS theo tung Test da lam
 *   dung kieu nay tu truoc (tao test set neu thieu, chi seed khi de chua
 *   co cau nao).
 * - Seed KHONG cap nhat cau hoi/tu vung da co: sua noi dung cau cu trong
 *   file seed van can PUT qua API nhu hien nay (de khong ghi de sua doi
 *   cua admin tren web).
 * - Duoc goi tu src/index.js moi lan khoi dong, va chay doc lap bang
 *   `npm run seed`.
 */

const fs = require('node:fs');
const path = require('node:path');
const bcrypt = require('bcryptjs');
const db = require('./db');

const DATA_DIR = path.resolve(__dirname, '..', '..', 'data');

function readJsonArray(file) {
  const full = path.join(DATA_DIR, file);
  if (!fs.existsSync(full)) {
    console.warn(`[seed] khong tim thay ${full} — bo qua (data agent se tao sau).`);
    return [];
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(full, 'utf8'));
    if (!Array.isArray(parsed)) {
      console.warn(`[seed] ${file} khong phai JSON array — bo qua.`);
      return [];
    }
    return parsed;
  } catch (err) {
    console.warn(`[seed] khong doc duoc ${file}: ${err.message} — bo qua.`);
    return [];
  }
}

function validSeedQuestion(q) {
  // Luat seed rieng (rong hon db.validateImportQuestion o 1 diem):
  // Part 2 chap nhan 3 phuong an (de ETS chuan) HOAC 4 phuong an.
  // Part 1/2 chi-nghe duoc rong noi dung (nhu validateImportQuestion).
  if (!q || typeof q.id !== 'string') return false;
  if (!Number.isInteger(q.part) || q.part < 1 || q.part > 7) return false;
  const listeningOnly = q.part === 1 || q.part === 2;
  if (!listeningOnly && (typeof q.content !== 'string' || !q.content.trim())) return false;
  if (!Array.isArray(q.options)) return false;
  if (q.part === 2) {
    if (q.options.length !== 3 && q.options.length !== 4) return false;
  } else if (q.options.length !== 4) {
    return false;
  }
  const labels = q.options.map((o) => o && o.label);
  if (new Set(labels).size !== labels.length) return false;
  if (!labels.every((l) => ['A', 'B', 'C', 'D'].includes(l))) return false;
  if (
    !listeningOnly &&
    q.options.some((o) => !o || typeof o.content !== 'string' || !o.content.trim())
  ) {
    return false;
  }
  if (typeof q.correct !== 'string' || !['A', 'B', 'C', 'D'].includes(q.correct)) return false;
  return true;
}

function seedQuestions() {
  // Seed tang dan theo id: chi chen cau CHUA CO (id chua ton tai).
  // DB co the da co cau hoi tu lan boot truoc (sau khi khoi phuc tu backup)
  // nhung bo de MOI van phai duoc seed — khong duoc bo qua ca bang.
  const list = readJsonArray('questions.json').filter(validSeedQuestion);
  // ETS 2024 - Test 01 (= De so 01, Bo de 2024): 200 cau trong
  // data/questions.json (testSetId TS-003). Tao truoc khi seed cau hoi de
  // insertQuestion gan dung test_set_id.
  if (!db.getTestSet('TS-003')) {
    db.createTestSet({
      id: 'TS-003',
      title: 'ETS 2024 - Test 01',
      description: 'ETS 2024 Test 01 - LC + RC (200 câu)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2024 Test 01 TS-003.');
  }
  if (!db.getTestSet('TS-004')) {
    db.createTestSet({
      id: 'TS-004',
      title: 'ETS 2024 - Test 02',
      description: 'ETS 2024 Test 02 - LC + RC (200 câu)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2024 Test 02 TS-004.');
  }
  if (!db.getTestSet('TS-005')) {
    db.createTestSet({
      id: 'TS-005',
      title: 'ETS 2024 - Test 03',
      description: 'ETS 2024 Test 03 - LC + RC (200 câu)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2024 Test 03 TS-005.');
  }
  if (!db.getTestSet('TS-006')) {
    db.createTestSet({
      id: 'TS-006',
      title: 'ETS 2024 - Test 05',
      description: 'ETS 2024 Test 05 - LC + RC (200 câu)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2024 Test 05 TS-006.');
  }
  if (!db.getTestSet('TS-007')) {
    db.createTestSet({
      id: 'TS-007',
      title: 'ETS 2024 - Test 04',
      description: 'ETS 2024 Test 04 - LC + RC (200 câu)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2024 Test 04 TS-007.');
  }
  if (!db.getTestSet('TS-009')) {
    db.createTestSet({
      id: 'TS-009',
      title: 'ETS 2024 - Test 06',
      description: 'ETS 2024 Test 06 - LC + RC (200 câu)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2024 Test 06 TS-009.');
  }
  if (!db.getTestSet('TS-010')) {
    db.createTestSet({
      id: 'TS-010',
      title: 'ETS 2024 - Test 07',
      description: 'ETS 2024 Test 07 - LC + RC (200 câu)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2024 Test 07 TS-010.');
  }
  if (!db.getTestSet('TS-011')) {
    db.createTestSet({
      id: 'TS-011',
      title: 'ETS 2024 - Test 08',
      description: 'ETS 2024 Test 08 - LC + RC (200 câu)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2024 Test 08 TS-011.');
  }
  if (!db.getTestSet('TS-012')) {
    db.createTestSet({
      id: 'TS-012',
      title: 'ETS 2024 - Test 09',
      description: 'ETS 2024 Test 09 - LC + RC (200 câu)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2024 Test 09 TS-012.');
  }
  if (!db.getTestSet('TS-013')) {
    db.createTestSet({
      id: 'TS-013',
      title: 'ETS 2024 - Test 10',
      description: 'ETS 2024 Test 10 - LC + RC (200 câu)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2024 Test 10 TS-013.');
  }
  if (!db.getTestSet('TS-014')) {
    db.createTestSet({
      id: 'TS-014',
      title: 'ETS 2026 - Test 01',
      description: 'ETS 2026 Test 01 - LC + RC (200 câu)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2026 Test 01 TS-014.');
  }
  if (!db.getTestSet('TS-015')) {
    db.createTestSet({
      id: 'TS-015',
      title: 'ETS 2026 - Test 02',
      description: 'ETS 2026 Test 02 - LC + RC (200 câu)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2026 Test 02 TS-015.');
  }
  if (!db.getTestSet('TS-016')) {
    db.createTestSet({
      id: 'TS-016',
      title: 'ETS 2026 - Test 03',
      description: 'ETS 2026 Test 03 - LC + RC (200 câu)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2026 Test 03 TS-016.');
  }
  if (!db.getTestSet('TS-017')) {
    db.createTestSet({
      id: 'TS-017',
      title: 'ETS 2026 - Test 04',
      description: 'ETS 2026 Test 04 - LC + RC (200 câu)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2026 Test 04 TS-017.');
  }
  if (!db.getTestSet('TS-018')) {
    db.createTestSet({
      id: 'TS-018',
      title: 'ETS 2026 - Test 05',
      description: 'ETS 2026 Test 05 - LC + RC (200 câu)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2026 Test 05 TS-018.');
  }
  if (!db.getTestSet('TS-019')) {
    db.createTestSet({
      id: 'TS-019',
      title: 'ETS 2026 - Test 06',
      description: 'ETS 2026 Test 06 - LC + RC (200 câu)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2026 Test 06 TS-019.');
  }
  if (!db.getTestSet('TS-020')) {
    db.createTestSet({
      id: 'TS-020',
      title: 'ETS 2026 - Test 07',
      description: 'ETS 2026 Test 07 - LC + RC (200 câu)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2026 Test 07 TS-020.');
  }
  if (!db.getTestSet('TS-021')) {
    db.createTestSet({
      id: 'TS-021',
      title: 'ETS 2026 - Test 08',
      description: 'ETS 2026 Test 08 - LC + RC (200 câu)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2026 Test 08 TS-021.');
  }
  if (!db.getTestSet('TS-022')) {
    db.createTestSet({
      id: 'TS-022',
      title: 'ETS 2026 - Test 09',
      description: 'ETS 2026 Test 09 - LC + RC (200 câu)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2026 Test 09 TS-022.');
  }
  if (!db.getTestSet('TS-023')) {
    db.createTestSet({
      id: 'TS-023',
      title: 'ETS 2026 - Test 10',
      description: 'ETS 2026 Test 10 - LC + RC (200 câu)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2026 Test 10 TS-023.');
  }
  if (!db.getTestSet('TS-025')) {
    db.createTestSet({
      id: 'TS-025',
      title: 'ETS 2025 - Test 01',
      description: 'ETS 2025 (YBM TOEIC 1000 Vol.1) Test 01 - LC + RC (200 câu, chua co audio nghe that)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2025 Test 01 TS-025.');
  }
  if (!db.getTestSet('TS-026')) {
    db.createTestSet({
      id: 'TS-026',
      title: 'ETS 2025 - Test 02',
      description: 'ETS 2025 (YBM TOEIC 1000 Vol.1) Test 02 - LC + RC (200 câu, audio TTS từ transcript)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2025 Test 02 TS-026.');
  }
  if (!db.getTestSet('TS-045')) {
    db.createTestSet({
      id: 'TS-045',
      title: 'ETS 2025 - Test 06',
      description: 'ETS 2025 (YBM TOEIC 1000 Vol.1) Test 06 - LC + RC (200 câu, chua co audio nghe that)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2025 Test 06 TS-045.');
  }
  if (!db.getTestSet('TS-044')) {
    db.createTestSet({
      id: 'TS-044',
      title: 'ETS 2025 - Test 03',
      description: 'ETS 2025 (YBM TOEIC 1000 Vol.1) Test 03 - LC + RC (200 câu, chua co audio nghe that)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2025 Test 03 TS-044.');
  }
  if (!db.getTestSet('TS-043')) {
    db.createTestSet({
      id: 'TS-043',
      title: 'ETS 2025 - Test 04',
      description: 'ETS 2025 (YBM TOEIC 1000 Vol.1) Test 04 - LC + RC (200 câu, chua co audio nghe that)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2025 Test 04 TS-043.');
  }
  if (!db.getTestSet('TS-042')) {
    db.createTestSet({
      id: 'TS-042',
      title: 'ETS 2025 - Test 05',
      description: 'ETS 2025 (YBM TOEIC 1000 Vol.1) Test 05 - LC + RC (200 câu, chua co audio nghe that)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2025 Test 05 TS-042.');
  }
  if (!db.getTestSet('TS-041')) {
    db.createTestSet({
      id: 'TS-041',
      title: 'ETS 2025 - Test 08',
      description: 'ETS 2025 (YBM TOEIC 1000 Vol.1) Test 08 - LC + RC (200 câu, chua co audio nghe that)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2025 Test 08 TS-041.');
  }
  if (!db.getTestSet('TS-040')) {
    db.createTestSet({
      id: 'TS-040',
      title: 'ETS 2025 - Test 09',
      description: 'ETS 2025 (YBM TOEIC 1000 Vol.1) Test 09 - LC + RC (200 câu, chua co audio nghe that)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2025 Test 09 TS-040.');
  }
  if (!db.getTestSet('TS-066')) {
    db.createTestSet({
      id: 'TS-066',
      title: 'ETS 2025 - Test 07',
      description: 'ETS 2025 (YBM TOEIC 1000 Vol.1) Test 07 - LC + RC (200 câu, chua co audio nghe that)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2025 Test 07 TS-066.');
  }
  if (!db.getTestSet('TS-068')) {
    db.createTestSet({
      id: 'TS-068',
      title: 'ETS 2025 - Test 10',
      description: 'ETS 2025 (YBM TOEIC 1000 Vol.1) Test 10 - LC + RC (200 câu, chua co audio nghe that)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2025 Test 10 TS-068.');
  }
  if (!db.getTestSet('TS-074')) {
    db.createTestSet({
      id: 'TS-074',
      title: 'ETS 2023 - Test 01',
      description: 'ETS 2023 (YBM TOEIC 1000) Test 01 - LC + RC (200 câu, chua co audio nghe that)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2023 Test 01 TS-074.');
  }
  if (!db.getTestSet('TS-075')) {
    db.createTestSet({
      id: 'TS-075',
      title: 'ETS 2023 - Test 02',
      description: 'ETS 2023 (YBM TOEIC 1000) Test 02 - LC + RC (200 cau, chua co audio nghe that)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2023 Test 02 TS-075.');
  }
  if (!db.getTestSet('TS-076')) {
    db.createTestSet({
      id: 'TS-076',
      title: 'ETS 2023 - Test 03',
      description: 'ETS 2023 (YBM TOEIC 1000) Test 03 - LC + RC (200 cau, chua co audio nghe that)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2023 Test 03 TS-076.');
  }
  if (!db.getTestSet('TS-118')) {
    db.createTestSet({
      id: 'TS-118',
      title: 'ETS 2023 - Test 04',
      description: 'ETS 2023 (YBM TOEIC 1000) Test 04 - LC + RC (200 cau, chua co audio nghe that)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2023 Test 04 TS-118.');
  }
  if (!db.getTestSet('TS-120')) {
    db.createTestSet({
      id: 'TS-120',
      title: 'ETS 2023 - Test 05',
      description: 'ETS 2023 (YBM TOEIC 1000) Test 05 - LC + RC (200 cau, chua co audio nghe that)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2023 Test 05 TS-120.');
  }
  if (!db.getTestSet('TS-121')) {
    db.createTestSet({
      id: 'TS-121',
      title: 'ETS 2023 - Test 06',
      description: 'ETS 2023 (YBM TOEIC 1000) Test 06 - LC + RC (200 cau, chua co audio nghe that)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2023 Test 06 TS-121.');
  }
  if (!db.getTestSet('TS-122')) {
    db.createTestSet({
      id: 'TS-122',
      title: 'ETS 2023 - Test 07',
      description: 'ETS 2023 (YBM TOEIC 1000) Test 07 - LC + RC (200 cau, chua co audio nghe that)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2023 Test 07 TS-122.');
  }
  if (!db.getTestSet('TS-123')) {
    db.createTestSet({
      id: 'TS-123',
      title: 'ETS 2023 - Test 08',
      description: 'ETS 2023 (YBM TOEIC 1000) Test 08 - LC + RC (200 cau, chua co audio nghe that)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2023 Test 08 TS-123.');
  }
  if (!db.getTestSet('TS-124')) {
    db.createTestSet({
      id: 'TS-124',
      title: 'ETS 2023 - Test 09',
      description: 'ETS 2023 (YBM TOEIC 1000) Test 09 - LC + RC (200 cau, chua co audio nghe that)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2023 Test 09 TS-124.');
  }
  if (!db.getTestSet('TS-125')) {
    db.createTestSet({
      id: 'TS-125',
      title: 'ETS 2023 - Test 10',
      description: 'ETS 2023 (YBM TOEIC 1000) Test 10 - LC + RC (200 cau, chua co audio nghe that)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2023 Test 10 TS-125.');
  }
  if (!db.getTestSet('TS-126')) {
    db.createTestSet({
      id: 'TS-126',
      title: 'ETS 2022 - Test 01',
      description: 'ETS 2022 (YBM TOEIC 1000) Test 01 - LC + RC (200 cau, chua co audio nghe that)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2022 Test 01 TS-126.');
  }
  if (!db.getTestSet('TS-127')) {
    db.createTestSet({
      id: 'TS-127',
      title: 'ETS 2022 - Test 02',
      description: 'ETS 2022 (YBM TOEIC 1000) Test 02 - LC + RC (200 cau, chua co audio nghe that)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2022 Test 02 TS-127.');
  }
  if (!db.getTestSet('TS-128')) {
    db.createTestSet({
      id: 'TS-128',
      title: 'ETS 2022 - Test 03',
      description: 'ETS 2022 (YBM TOEIC 1000) Test 03 - LC + RC (200 cau, chua co audio nghe that)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2022 Test 03 TS-128.');
  }
  if (!db.getTestSet('TS-129')) {
    db.createTestSet({
      id: 'TS-129',
      title: 'ETS 2022 - Test 04',
      description: 'ETS 2022 (YBM TOEIC 1000) Test 04 - LC + RC (200 cau, chua co audio nghe that)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2022 Test 04 TS-129.');
  }
  if (!db.getTestSet('TS-130')) {
    db.createTestSet({
      id: 'TS-130',
      title: 'ETS 2022 - Test 05',
      description: 'ETS 2022 (YBM TOEIC 1000) Test 05 - LC + RC (200 cau, chua co audio nghe that)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2022 Test 05 TS-130.');
  }
  if (!db.getTestSet('TS-131')) {
    db.createTestSet({
      id: 'TS-131',
      title: 'ETS 2022 - Test 06',
      description: 'ETS 2022 (YBM TOEIC 1000) Test 06 - LC + RC (200 cau, chua co audio nghe that)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2022 Test 06 TS-131.');
  }
  if (!db.getTestSet('TS-132')) {
    db.createTestSet({
      id: 'TS-132',
      title: 'ETS 2022 - Test 07',
      description: 'ETS 2022 (YBM TOEIC 1000) Test 07 - LC + RC (200 cau, chua co audio nghe that)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2022 Test 07 TS-132.');
  }
  if (!db.getTestSet('TS-133')) {
    db.createTestSet({
      id: 'TS-133',
      title: 'ETS 2022 - Test 08',
      description: 'ETS 2022 (YBM TOEIC 1000) Test 08 - LC + RC (200 cau, chua co audio nghe that)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2022 Test 08 TS-133.');
  }
  if (!db.getTestSet('TS-134')) {
    db.createTestSet({
      id: 'TS-134',
      title: 'ETS 2022 - Test 09',
      description: 'ETS 2022 (YBM TOEIC 1000) Test 09 - LC + RC (200 cau, chua co audio nghe that)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2022 Test 09 TS-134.');
  }
  if (!db.getTestSet('TS-135')) {
    db.createTestSet({
      id: 'TS-135',
      title: 'ETS 2022 - Test 10',
      description: 'ETS 2022 (YBM TOEIC 1000) Test 10 - LC + RC (200 cau, chua co audio nghe that)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2022 Test 10 TS-135.');
  }
  if (!db.getTestSet('TS-136')) {
    db.createTestSet({
      id: 'TS-136',
      title: 'ETS 2021 - Test 01',
      description: 'ETS 2021 (YBM TOEIC) Test 1 - LC + RC (200 cau, chua co audio nghe that)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2021 Test 01 TS-136.');
  }
  if (!db.getTestSet('TS-137')) {
    db.createTestSet({
      id: 'TS-137',
      title: 'ETS 2021 - Test 02',
      description: 'ETS 2021 (YBM TOEIC) Test 2 - LC + RC (200 cau, chua co audio nghe that)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2021 Test 02 TS-137.');
  }
  if (!db.getTestSet('TS-138')) {
    db.createTestSet({
      id: 'TS-138',
      title: 'ETS 2021 - Test 03',
      description: 'ETS 2021 (YBM TOEIC) Test 3 - LC + RC (200 cau, chua co audio nghe that)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2021 Test 03 TS-138.');
  }
  if (!db.getTestSet('TS-139')) {
    db.createTestSet({
      id: 'TS-139',
      title: 'ETS 2021 - Test 04',
      description: 'ETS 2021 (YBM TOEIC) Test 4 - LC + RC (200 cau, chua co audio nghe that)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2021 Test 04 TS-139.');
  }
  if (!db.getTestSet('TS-140')) {
    db.createTestSet({
      id: 'TS-140',
      title: 'ETS 2021 - Test 05',
      description: 'ETS 2021 (YBM TOEIC) Test 5 - LC + RC (200 cau, chua co audio nghe that)',
      isPublished: 1,
    });
    console.log('[seed] da tao ETS 2021 Test 05 TS-140.');
  }
  let inserted = 0;
  let skipped = 0;
  for (const q of list) {
    if (db.getQuestionRowById(q.id)) {
      skipped += 1;
      continue;
    }
    try {
      db.insertQuestion({ ...q, testSetId: q.testSetId });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau hoi moi (${skipped} cau da co — bo qua).`);
  if (db.getTestSet('TS-003')) db.refreshTestSetTotal('TS-003');
  if (db.getTestSet('TS-004')) db.refreshTestSetTotal('TS-004');
  if (db.getTestSet('TS-005')) db.refreshTestSetTotal('TS-005');
  if (db.getTestSet('TS-006')) db.refreshTestSetTotal('TS-006');
  if (db.getTestSet('TS-007')) db.refreshTestSetTotal('TS-007');
  if (db.getTestSet('TS-009')) db.refreshTestSetTotal('TS-009');
  if (db.getTestSet('TS-010')) db.refreshTestSetTotal('TS-010');
  if (db.getTestSet('TS-011')) db.refreshTestSetTotal('TS-011');
  if (db.getTestSet('TS-012')) db.refreshTestSetTotal('TS-012');
  if (db.getTestSet('TS-013')) db.refreshTestSetTotal('TS-013');
  if (db.getTestSet('TS-014')) db.refreshTestSetTotal('TS-014');
  if (db.getTestSet('TS-015')) db.refreshTestSetTotal('TS-015');
  if (db.getTestSet('TS-016')) db.refreshTestSetTotal('TS-016');
  if (db.getTestSet('TS-017')) db.refreshTestSetTotal('TS-017');
  if (db.getTestSet('TS-018')) db.refreshTestSetTotal('TS-018');
  if (db.getTestSet('TS-019')) db.refreshTestSetTotal('TS-019');
  if (db.getTestSet('TS-020')) db.refreshTestSetTotal('TS-020');
  if (db.getTestSet('TS-021')) db.refreshTestSetTotal('TS-021');
  if (db.getTestSet('TS-022')) db.refreshTestSetTotal('TS-022');
  if (db.getTestSet('TS-023')) db.refreshTestSetTotal('TS-023');
  if (db.getTestSet('TS-025')) db.refreshTestSetTotal('TS-025');
  if (db.getTestSet('TS-026')) db.refreshTestSetTotal('TS-026');
  if (db.getTestSet('TS-045')) db.refreshTestSetTotal('TS-045');
  if (db.getTestSet('TS-044')) db.refreshTestSetTotal('TS-044');
  if (db.getTestSet('TS-043')) db.refreshTestSetTotal('TS-043');
  if (db.getTestSet('TS-042')) db.refreshTestSetTotal('TS-042');
  if (db.getTestSet('TS-041')) db.refreshTestSetTotal('TS-041');
  if (db.getTestSet('TS-040')) db.refreshTestSetTotal('TS-040');
  return inserted;
}

function validSeedIeltsQuestion(q) {
  if (!q || typeof q.id !== 'string' || !q.id.trim()) return false;
  if (q.exam !== undefined && q.exam !== 'ielts') return false;
  return db.validateImportQuestion({ ...q, exam: 'ielts' }, 0) === null;
}

/**
 * Cambridge IELTS 21 Test 01 (TS-028) — de thi that, tro thanh de chan doan
 * (thay TS-024). Mirror seedIeltsSample(): neu file
 * data/ielts-cam21-test1.json chua co thi chi warn, khong tao de rong;
 * chi seed khi TS-028 chua co cau nao.
 */
function seedIeltsCam21Test1() {
  const list = readJsonArray('ielts-cam21-test1.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 21 Test 1 hop le — bo qua TS-028.');
    return 0;
  }
  if (!db.getTestSet('TS-028')) {
    db.createTestSet({
      id: 'TS-028',
      title: 'Cambridge IELTS 21 — Test 01',
      description:
        'Cambridge IELTS 21 Academic, Test 01: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật, dùng làm đề chẩn đoán.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 21 Test 01 TS-028.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-028', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-028 da co ${existing.total} cau — bo qua seed Cam 21 Test 1.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-028' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 21 Test 1 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 21 Test 1 (TS-028).`);
  return inserted;
}

/**
 * Cam 21 Test 2 — TS-029. Mirror seedIeltsCam21Test1(): neu file
 * data/ielts-cam21-test2.json chua co thi chi warn, khong tao de rong;
 * chi seed khi TS-029 chua co cau nao.
 */
function seedIeltsCam21Test2() {
  const list = readJsonArray('ielts-cam21-test2.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 21 Test 2 hop le — bo qua TS-029.');
    return 0;
  }
  if (!db.getTestSet('TS-029')) {
    db.createTestSet({
      id: 'TS-029',
      title: 'Cambridge IELTS 21 — Test 02',
      description:
        'Cambridge IELTS 21 Academic, Test 02: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 21 Test 02 TS-029.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-029', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-029 da co ${existing.total} cau — bo qua seed Cam 21 Test 2.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-029' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 21 Test 2 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 21 Test 2 (TS-029).`);
  return inserted;
}

/**
 * Cam 21 Test 3 — TS-030. Mirror seedIeltsCam21Test2(): neu file
 * data/ielts-cam21-test3.json chua co thi chi warn, khong tao de rong;
 * chi seed khi TS-030 chua co cau nao.
 */
function seedIeltsCam21Test3() {
  const list = readJsonArray('ielts-cam21-test3.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 21 Test 3 hop le — bo qua TS-030.');
    return 0;
  }
  if (!db.getTestSet('TS-030')) {
    db.createTestSet({
      id: 'TS-030',
      title: 'Cambridge IELTS 21 — Test 03',
      description:
        'Cambridge IELTS 21 Academic, Test 03: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 21 Test 03 TS-030.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-030', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-030 da co ${existing.total} cau — bo qua seed Cam 21 Test 3.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-030' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 21 Test 3 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 21 Test 3 (TS-030).`);
  return inserted;
}

/**
 * Cam 21 Test 4 — TS-031. Mirror seedIeltsCam21Test3(): neu file
 * data/ielts-cam21-test4.json chua co thi chi warn, khong tao de rong;
 * chi seed khi TS-031 chua co cau nao.
 */
function seedIeltsCam21Test4() {
  const list = readJsonArray('ielts-cam21-test4.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 21 Test 4 hop le — bo qua TS-031.');
    return 0;
  }
  if (!db.getTestSet('TS-031')) {
    db.createTestSet({
      id: 'TS-031',
      title: 'Cambridge IELTS 21 — Test 04',
      description:
        'Cambridge IELTS 21 Academic, Test 04: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 21 Test 04 TS-031.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-031', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-031 da co ${existing.total} cau — bo qua seed Cam 21 Test 4.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-031' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 21 Test 4 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 21 Test 4 (TS-031).`);
  return inserted;
}

/**
 * Cam 20 Test 1 — TS-032. Mirror seedIeltsCam21Test4(): neu file
 * data/ielts-cam20-test1.json chua co thi chi warn, khong tao de rong;
 * chi seed khi TS-032 chua co cau nao.
 */
function seedIeltsCam20Test1() {
  const list = readJsonArray('ielts-cam20-test1.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 20 Test 1 hop le — bo qua TS-032.');
    return 0;
  }
  if (!db.getTestSet('TS-032')) {
    db.createTestSet({
      id: 'TS-032',
      title: 'Cambridge IELTS 20 — Test 01',
      description:
        'Cambridge IELTS 20 Academic, Test 01: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 20 Test 01 TS-032.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-032', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-032 da co ${existing.total} cau — bo qua seed Cam 20 Test 1.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-032' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 20 Test 1 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 20 Test 1 (TS-032).`);
  return inserted;
}

/**
 * Cam 20 Test 2 — TS-033. Mirror seedIeltsCam20Test1(): neu file
 * data/ielts-cam20-test2.json chua co thi chi warn, khong tao de rong;
 * chi seed khi TS-033 chua co cau nao.
 */
function seedIeltsCam20Test2() {
  const list = readJsonArray('ielts-cam20-test2.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 20 Test 2 hop le — bo qua TS-033.');
    return 0;
  }
  if (!db.getTestSet('TS-033')) {
    db.createTestSet({
      id: 'TS-033',
      title: 'Cambridge IELTS 20 — Test 02',
      description:
        'Cambridge IELTS 20 Academic, Test 02: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 20 Test 02 TS-033.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-033', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-033 da co ${existing.total} cau — bo qua seed Cam 20 Test 2.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-033' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 20 Test 2 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 20 Test 2 (TS-033).`);
  return inserted;
}

/**
 * Cam 20 Test 3 — TS-034. Mirror seedIeltsCam20Test2(): neu file
 * data/ielts-cam20-test3.json chua co thi chi warn, khong tao de rong;
 * chi seed khi TS-034 chua co cau nao.
 */
function seedIeltsCam20Test3() {
  const list = readJsonArray('ielts-cam20-test3.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 20 Test 3 hop le — bo qua TS-034.');
    return 0;
  }
  if (!db.getTestSet('TS-034')) {
    db.createTestSet({
      id: 'TS-034',
      title: 'Cambridge IELTS 20 — Test 03',
      description:
        'Cambridge IELTS 20 Academic, Test 03: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 20 Test 03 TS-034.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-034', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-034 da co ${existing.total} cau — bo qua seed Cam 20 Test 3.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-034' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 20 Test 3 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 20 Test 3 (TS-034).`);
  return inserted;
}

/**
 * Cam 20 Test 4 — TS-035. Mirror seedIeltsCam20Test3(): neu file
 * data/ielts-cam20-test4.json chua co thi chi warn, khong tao de rong;
 * chi seed khi TS-035 chua co cau nao.
 */
function seedIeltsCam20Test4() {
  const list = readJsonArray('ielts-cam20-test4.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 20 Test 4 hop le — bo qua TS-035.');
    return 0;
  }
  if (!db.getTestSet('TS-035')) {
    db.createTestSet({
      id: 'TS-035',
      title: 'Cambridge IELTS 20 — Test 04',
      description:
        'Cambridge IELTS 20 Academic, Test 04: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 20 Test 04 TS-035.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-035', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-035 da co ${existing.total} cau — bo qua seed Cam 20 Test 4.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-035' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 20 Test 4 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 20 Test 4 (TS-035).`);
  return inserted;
}

/**
 * Cam 19 Test 1 — TS-036. Mirror seedIeltsCam20Test4(): neu file
 * data/ielts-cam19-test1.json chua co thi chi warn, khong tao de rong;
 * chi seed khi TS-036 chua co cau nao.
 */
function seedIeltsCam19Test1() {
  const list = readJsonArray('ielts-cam19-test1.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 19 Test 1 hop le — bo qua TS-036.');
    return 0;
  }
  if (!db.getTestSet('TS-036')) {
    db.createTestSet({
      id: 'TS-036',
      title: 'Cambridge IELTS 19 — Test 01',
      description:
        'Cambridge IELTS 19 Academic, Test 01: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 19 Test 01 TS-036.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-036', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-036 da co ${existing.total} cau — bo qua seed Cam 19 Test 1.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-036' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 19 Test 1 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 19 Test 1 (TS-036).`);
  return inserted;
}

/**
 * Cam 19 Test 2 — TS-037. Mirror seedIeltsCam19Test1(): neu file
 * data/ielts-cam19-test2.json chua co thi chi warn, khong tao de rong;
 * chi seed khi TS-037 chua co cau nao.
 */
function seedIeltsCam19Test2() {
  const list = readJsonArray('ielts-cam19-test2.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 19 Test 2 hop le — bo qua TS-037.');
    return 0;
  }
  if (!db.getTestSet('TS-037')) {
    db.createTestSet({
      id: 'TS-037',
      title: 'Cambridge IELTS 19 — Test 02',
      description:
        'Cambridge IELTS 19 Academic, Test 02: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 19 Test 02 TS-037.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-037', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-037 da co ${existing.total} cau — bo qua seed Cam 19 Test 2.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-037' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 19 Test 2 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 19 Test 2 (TS-037).`);
  return inserted;
}

/**
 * Cam 19 Test 3 — TS-038. Mirror seedIeltsCam19Test2(): neu file
 * data/ielts-cam19-test3.json chua co thi chi warn, khong tao de rong;
 * chi seed khi TS-038 chua co cau nao.
 */
function seedIeltsCam19Test3() {
  const list = readJsonArray('ielts-cam19-test3.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 19 Test 3 hop le — bo qua TS-038.');
    return 0;
  }
  if (!db.getTestSet('TS-038')) {
    db.createTestSet({
      id: 'TS-038',
      title: 'Cambridge IELTS 19 — Test 03',
      description:
        'Cambridge IELTS 19 Academic, Test 03: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 19 Test 03 TS-038.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-038', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-038 da co ${existing.total} cau — bo qua seed Cam 19 Test 3.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-038' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 19 Test 3 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 19 Test 3 (TS-038).`);
  return inserted;
}

/**
 * Cam 19 Test 4 — TS-039. Mirror seedIeltsCam19Test3(): neu file
 * data/ielts-cam19-test4.json chua co thi chi warn, khong tao de rong;
 * chi seed khi TS-039 chua co cau nao.
 */
function seedIeltsCam19Test4() {
  const list = readJsonArray('ielts-cam19-test4.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 19 Test 4 hop le — bo qua TS-039.');
    return 0;
  }
  if (!db.getTestSet('TS-039')) {
    db.createTestSet({
      id: 'TS-039',
      title: 'Cambridge IELTS 19 — Test 04',
      description:
        'Cambridge IELTS 19 Academic, Test 04: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 19 Test 04 TS-039.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-039', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-039 da co ${existing.total} cau — bo qua seed Cam 19 Test 4.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-039' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 19 Test 4 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 19 Test 4 (TS-039).`);
  return inserted;
}

/**
 * Cam 18 Test 1 — TS-046. Mirror seedIeltsCam19Test4(): neu file
 * data/ielts-cam18-test1.json chua co thi chi warn, khong tao de rong;
 * chi seed khi TS-046 chua co cau nao.
 */
function seedIeltsCam18Test1() {
  const list = readJsonArray('ielts-cam18-test1.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 18 Test 1 hop le — bo qua TS-046.');
    return 0;
  }
  if (!db.getTestSet('TS-046')) {
    db.createTestSet({
      id: 'TS-046',
      title: 'Cambridge IELTS 18 — Test 01',
      description:
        'Cambridge IELTS 18 Academic, Test 01: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 18 Test 01 TS-046.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-046', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-046 da co ${existing.total} cau — bo qua seed Cam 18 Test 1.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-046' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 18 Test 1 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 18 Test 1 (TS-046).`);
  return inserted;
}

/**
 * Cam 18 Test 2 — TS-047. Mirror seedIeltsCam18Test1(): neu file
 * data/ielts-cam18-test2.json chua co thi chi warn, khong tao de rong;
 * chi seed khi TS-047 chua co cau nao.
 */
function seedIeltsCam18Test2() {
  const list = readJsonArray('ielts-cam18-test2.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 18 Test 2 hop le — bo qua TS-047.');
    return 0;
  }
  if (!db.getTestSet('TS-047')) {
    db.createTestSet({
      id: 'TS-047',
      title: 'Cambridge IELTS 18 — Test 02',
      description:
        'Cambridge IELTS 18 Academic, Test 02: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 18 Test 02 TS-047.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-047', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-047 da co ${existing.total} cau — bo qua seed Cam 18 Test 2.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-047' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 18 Test 2 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 18 Test 2 (TS-047).`);
  return inserted;
}

/**
 * Cam 18 Test 3 — TS-048. Mirror seedIeltsCam18Test2(): neu file
 * data/ielts-cam18-test3.json chua co thi chi warn, khong tao de rong;
 * chi seed khi TS-048 chua co cau nao.
 */
function seedIeltsCam18Test3() {
  const list = readJsonArray('ielts-cam18-test3.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 18 Test 3 hop le — bo qua TS-048.');
    return 0;
  }
  if (!db.getTestSet('TS-048')) {
    db.createTestSet({
      id: 'TS-048',
      title: 'Cambridge IELTS 18 — Test 03',
      description:
        'Cambridge IELTS 18 Academic, Test 03: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 18 Test 03 TS-048.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-048', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-048 da co ${existing.total} cau — bo qua seed Cam 18 Test 3.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-048' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 18 Test 3 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 18 Test 3 (TS-048).`);
  return inserted;
}

/**
 * Cam 18 Test 4 — TS-049. Mirror seedIeltsCam18Test3(): neu file
 * data/ielts-cam18-test4.json chua co thi chi warn, khong tao de rong;
 * chi seed khi TS-049 chua co cau nao.
 */
function seedIeltsCam18Test4() {
  const list = readJsonArray('ielts-cam18-test4.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 18 Test 4 hop le — bo qua TS-049.');
    return 0;
  }
  if (!db.getTestSet('TS-049')) {
    db.createTestSet({
      id: 'TS-049',
      title: 'Cambridge IELTS 18 — Test 04',
      description:
        'Cambridge IELTS 18 Academic, Test 04: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 18 Test 04 TS-049.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-049', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-049 da co ${existing.total} cau — bo qua seed Cam 18 Test 4.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-049' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 18 Test 4 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 18 Test 4 (TS-049).`);
  return inserted;
}

/**
 * Cam 17 Test 1 — TS-050. Mirror seedIeltsCam18Test4(): neu file
 * data/ielts-cam17-test1.json chua co thi chi warn, khong tao de rong;
 * chi seed khi TS-050 chua co cau nao.
 */
function seedIeltsCam17Test1() {
  const list = readJsonArray('ielts-cam17-test1.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 17 Test 1 hop le — bo qua TS-050.');
    return 0;
  }
  if (!db.getTestSet('TS-050')) {
    db.createTestSet({
      id: 'TS-050',
      title: 'Cambridge IELTS 17 — Test 01',
      description:
        'Cambridge IELTS 17 Academic, Test 01: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 17 Test 01 TS-050.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-050', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-050 da co ${existing.total} cau — bo qua seed Cam 17 Test 1.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-050' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 17 Test 1 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 17 Test 1 (TS-050).`);
  return inserted;
}

function seedIeltsCam17Test2() {
  const list = readJsonArray('ielts-cam17-test2.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 17 Test 2 hop le — bo qua TS-051.');
    return 0;
  }
  if (!db.getTestSet('TS-051')) {
    db.createTestSet({
      id: 'TS-051',
      title: 'Cambridge IELTS 17 — Test 02',
      description:
        'Cambridge IELTS 17 Academic, Test 02: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 17 Test 02 TS-051.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-051', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-051 da co ${existing.total} cau — bo qua seed Cam 17 Test 2.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-051' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 17 Test 2 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 17 Test 2 (TS-051).`);
  return inserted;
}

function seedIeltsCam17Test3() {
  const list = readJsonArray('ielts-cam17-test3.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 17 Test 3 hop le — bo qua TS-052.');
    return 0;
  }
  if (!db.getTestSet('TS-052')) {
    db.createTestSet({
      id: 'TS-052',
      title: 'Cambridge IELTS 17 — Test 03',
      description:
        'Cambridge IELTS 17 Academic, Test 03: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 17 Test 03 TS-052.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-052', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-052 da co ${existing.total} cau — bo qua seed Cam 17 Test 3.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-052' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 17 Test 3 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 17 Test 3 (TS-052).`);
  return inserted;
}

/**
 * Cam 17 Test 4 — TS-053. Mirror seedIeltsCam17Test3(): neu file
 * data/ielts-cam17-test4.json chua co thi chi warn, khong tao de rong;
 * chi seed khi TS-053 chua co cau nao.
 */
function seedIeltsCam17Test4() {
  const list = readJsonArray('ielts-cam17-test4.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 17 Test 4 hop le — bo qua TS-053.');
    return 0;
  }
  if (!db.getTestSet('TS-053')) {
    db.createTestSet({
      id: 'TS-053',
      title: 'Cambridge IELTS 17 — Test 04',
      description:
        'Cambridge IELTS 17 Academic, Test 04: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 17 Test 04 TS-053.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-053', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-053 da co ${existing.total} cau — bo qua seed Cam 17 Test 4.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-053' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 17 Test 4 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 17 Test 4 (TS-053).`);
  return inserted;
}

function seedIeltsCam16Test1() {
  const list = readJsonArray('ielts-cam16-test1.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 16 Test 1 hop le — bo qua TS-054.');
    return 0;
  }
  if (!db.getTestSet('TS-054')) {
    db.createTestSet({
      id: 'TS-054',
      title: 'Cambridge IELTS 16 — Test 01',
      description:
        'Cambridge IELTS 16 Academic, Test 01: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 16 Test 01 TS-054.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-054', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-054 da co ${existing.total} cau — bo qua seed Cam 16 Test 1.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-054' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 16 Test 1 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 16 Test 1 (TS-054).`);
  return inserted;
}

function seedIeltsCam16Test2() {
  const list = readJsonArray('ielts-cam16-test2.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 16 Test 2 hop le — bo qua TS-055.');
    return 0;
  }
  if (!db.getTestSet('TS-055')) {
    db.createTestSet({
      id: 'TS-055',
      title: 'Cambridge IELTS 16 — Test 02',
      description:
        'Cambridge IELTS 16 Academic, Test 02: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 16 Test 02 TS-055.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-055', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-055 da co ${existing.total} cau — bo qua seed Cam 16 Test 2.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-055' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 16 Test 2 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 16 Test 2 (TS-055).`);
  return inserted;
}

function seedIeltsCam16Test3() {
  const list = readJsonArray('ielts-cam16-test3.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 16 Test 3 hop le — bo qua TS-056.');
    return 0;
  }
  if (!db.getTestSet('TS-056')) {
    db.createTestSet({
      id: 'TS-056',
      title: 'Cambridge IELTS 16 — Test 03',
      description:
        'Cambridge IELTS 16 Academic, Test 03: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 16 Test 03 TS-056.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-056', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-056 da co ${existing.total} cau — bo qua seed Cam 16 Test 3.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-056' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 16 Test 3 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 16 Test 3 (TS-056).`);
  return inserted;
}

function seedIeltsCam16Test4() {
  const list = readJsonArray('ielts-cam16-test4.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 16 Test 4 hop le — bo qua TS-057.');
    return 0;
  }
  if (!db.getTestSet('TS-057')) {
    db.createTestSet({
      id: 'TS-057',
      title: 'Cambridge IELTS 16 — Test 04',
      description:
        'Cambridge IELTS 16 Academic, Test 04: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 16 Test 04 TS-057.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-057', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-057 da co ${existing.total} cau — bo qua seed Cam 16 Test 4.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-057' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 16 Test 4 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 16 Test 4 (TS-057).`);
  return inserted;
}

function seedIeltsCam15Test1() {
  const list = readJsonArray('ielts-cam15-test1.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 15 Test 1 hop le — bo qua TS-058.');
    return 0;
  }
  if (!db.getTestSet('TS-058')) {
    db.createTestSet({
      id: 'TS-058',
      title: 'Cambridge IELTS 15 — Test 01',
      description:
        'Cambridge IELTS 15 Academic, Test 01: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 15 Test 01 TS-058.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-058', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-058 da co ${existing.total} cau — bo qua seed Cam 15 Test 1.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-058' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 15 Test 1 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 15 Test 1 (TS-058).`);
  return inserted;
}

function seedIeltsCam15Test2() {
  const list = readJsonArray('ielts-cam15-test2.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 15 Test 2 hop le — bo qua TS-059.');
    return 0;
  }
  if (!db.getTestSet('TS-059')) {
    db.createTestSet({
      id: 'TS-059',
      title: 'Cambridge IELTS 15 — Test 02',
      description:
        'Cambridge IELTS 15 Academic, Test 02: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 15 Test 02 TS-059.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-059', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-059 da co ${existing.total} cau — bo qua seed Cam 15 Test 2.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-059' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 15 Test 2 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 15 Test 2 (TS-059).`);
  return inserted;
}

function seedIeltsCam15Test3() {
  const list = readJsonArray('ielts-cam15-test3.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 15 Test 3 hop le — bo qua TS-060.');
    return 0;
  }
  if (!db.getTestSet('TS-060')) {
    db.createTestSet({
      id: 'TS-060',
      title: 'Cambridge IELTS 15 — Test 03',
      description:
        'Cambridge IELTS 15 Academic, Test 03: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 15 Test 03 TS-060.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-060', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-060 da co ${existing.total} cau — bo qua seed Cam 15 Test 3.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-060' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 15 Test 3 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 15 Test 3 (TS-060).`);
  return inserted;
}

function seedIeltsCam15Test4() {
  const list = readJsonArray('ielts-cam15-test4.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 15 Test 4 hop le — bo qua TS-061.');
    return 0;
  }
  if (!db.getTestSet('TS-061')) {
    db.createTestSet({
      id: 'TS-061',
      title: 'Cambridge IELTS 15 — Test 04',
      description:
        'Cambridge IELTS 15 Academic, Test 04: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 15 Test 04 TS-061.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-061', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-061 da co ${existing.total} cau — bo qua seed Cam 15 Test 4.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-061' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 15 Test 4 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 15 Test 4 (TS-061).`);
  return inserted;
}

function seedIeltsCam14Test1() {
  const list = readJsonArray('ielts-cam14-test1.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 14 Test 1 hop le — bo qua TS-062.');
    return 0;
  }
  if (!db.getTestSet('TS-062')) {
    db.createTestSet({
      id: 'TS-062',
      title: 'Cambridge IELTS 14 — Test 01',
      description:
        'Cambridge IELTS 14 Academic, Test 01: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 14 Test 01 TS-062.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-062', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-062 da co ${existing.total} cau — bo qua seed Cam 14 Test 1.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-062' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 14 Test 1 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 14 Test 1 (TS-062).`);
  return inserted;
}

function seedIeltsCam13Test1() {
  const list = readJsonArray('ielts-cam13-test1.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 13 Test 1 hop le — bo qua TS-067.');
    return 0;
  }
  if (!db.getTestSet('TS-067')) {
    db.createTestSet({
      id: 'TS-067',
      title: 'Cambridge IELTS 13 — Test 01',
      description:
        'Cambridge IELTS 13 Academic, Test 01: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 13 Test 01 TS-067.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-067', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-067 da co ${existing.total} cau — bo qua seed Cam 13 Test 1.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-067' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 13 Test 1 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 13 Test 1 (TS-067).`);
  return inserted;
}

function seedIeltsCam13Test2() {
  const list = readJsonArray('ielts-cam13-test2.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 13 Test 2 hop le — bo qua TS-069.');
    return 0;
  }
  if (!db.getTestSet('TS-069')) {
    db.createTestSet({
      id: 'TS-069',
      title: 'Cambridge IELTS 13 — Test 02',
      description:
        'Cambridge IELTS 13 Academic, Test 02: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 13 Test 02 TS-069.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-069', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-069 da co ${existing.total} cau — bo qua seed Cam 13 Test 2.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-069' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 13 Test 2 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 13 Test 2 (TS-069).`);
  return inserted;
}

function seedIeltsCam13Test3() {
  const list = readJsonArray('ielts-cam13-test3.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 13 Test 3 hop le — bo qua TS-070.');
    return 0;
  }
  if (!db.getTestSet('TS-070')) {
    db.createTestSet({
      id: 'TS-070',
      title: 'Cambridge IELTS 13 — Test 03',
      description:
        'Cambridge IELTS 13 Academic, Test 03: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 13 Test 03 TS-070.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-070', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-070 da co ${existing.total} cau — bo qua seed Cam 13 Test 3.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-070' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 13 Test 3 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 13 Test 3 (TS-070).`);
  return inserted;
}

function seedIeltsCam13Test4() {
  const list = readJsonArray('ielts-cam13-test4.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 13 Test 4 hop le — bo qua TS-071.');
    return 0;
  }
  if (!db.getTestSet('TS-071')) {
    db.createTestSet({
      id: 'TS-071',
      title: 'Cambridge IELTS 13 — Test 04',
      description:
        'Cambridge IELTS 13 Academic, Test 04: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 13 Test 04 TS-071.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-071', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-071 da co ${existing.total} cau — bo qua seed Cam 13 Test 4.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-071' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 13 Test 4 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 13 Test 4 (TS-071).`);
  return inserted;
}

function seedIeltsCam12Test1() {
  const list = readJsonArray('ielts-cam12-test1.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 12 Test 1 hop le — bo qua TS-072.');
    return 0;
  }
  if (!db.getTestSet('TS-072')) {
    db.createTestSet({
      id: 'TS-072',
      title: 'Cambridge IELTS 12 — Test 01',
      description:
        'Cambridge IELTS 12 Academic, Test 01: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 12 Test 01 TS-072.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-072', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-072 da co ${existing.total} cau — bo qua seed Cam 12 Test 1.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-072' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 12 Test 1 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 12 Test 1 (TS-072).`);
  return inserted;
}

function seedIeltsCam12Test2() {
  const list = readJsonArray('ielts-cam12-test2.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 12 Test 2 hop le — bo qua TS-073.');
    return 0;
  }
  if (!db.getTestSet('TS-073')) {
    db.createTestSet({
      id: 'TS-073',
      title: 'Cambridge IELTS 12 — Test 02',
      description:
        'Cambridge IELTS 12 Academic, Test 02: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 12 Test 02 TS-073.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-073', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-073 da co ${existing.total} cau — bo qua seed Cam 12 Test 2.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-073' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 12 Test 2 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 12 Test 2 (TS-073).`);
  return inserted;
}

function seedIeltsCam12Test4() {
  const list = readJsonArray('ielts-cam12-test4.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 12 Test 4 hop le — bo qua TS-119.');
    return 0;
  }
  if (!db.getTestSet('TS-119')) {
    db.createTestSet({
      id: 'TS-119',
      title: 'Cambridge IELTS 12 — Test 04',
      description:
        'Cambridge IELTS 12 Academic, Test 04: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 12 Test 04 TS-119.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-119', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-119 da co ${existing.total} cau — bo qua seed Cam 12 Test 4.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-119' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 12 Test 4 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 12 Test 4 (TS-119).`);
  return inserted;
}

function seedIeltsCam12Test3() {
  const list = readJsonArray('ielts-cam12-test3.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 12 Test 3 hop le — bo qua TS-112.');
    return 0;
  }
  if (!db.getTestSet('TS-112')) {
    db.createTestSet({
      id: 'TS-112',
      title: 'Cambridge IELTS 12 — Test 03',
      description:
        'Cambridge IELTS 12 Academic, Test 03: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 12 Test 03 TS-112.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-112', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-112 da co ${existing.total} cau — bo qua seed Cam 12 Test 3.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-112' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 12 Test 3 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 12 Test 3 (TS-112).`);
  return inserted;
}

function seedIeltsCam11Test1() {
  const list = readJsonArray('ielts-cam11-test1.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 11 Test 1 hop le — bo qua TS-077.');
    return 0;
  }
  if (!db.getTestSet('TS-077')) {
    db.createTestSet({
      id: 'TS-077',
      title: 'Cambridge IELTS 11 — Test 01',
      description:
        'Cambridge IELTS 11 Academic, Test 01: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 11 Test 01 TS-077.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-077', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-077 da co ${existing.total} cau — bo qua seed Cam 11 Test 1.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-077' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 11 Test 1 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 11 Test 1 (TS-077).`);
  return inserted;
}

function seedIeltsCam11Test2() {
  const list = readJsonArray('ielts-cam11-test2.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 11 Test 2 hop le — bo qua TS-078.');
    return 0;
  }
  if (!db.getTestSet('TS-078')) {
    db.createTestSet({
      id: 'TS-078',
      title: 'Cambridge IELTS 11 — Test 02',
      description:
        'Cambridge IELTS 11 Academic, Test 02: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 11 Test 02 TS-078.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-078', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-078 da co ${existing.total} cau — bo qua seed Cam 11 Test 2.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-078' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 11 Test 2 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 11 Test 2 (TS-078).`);
  return inserted;
}

function seedIeltsCam11Test3() {
  const list = readJsonArray('ielts-cam11-test3.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 11 Test 3 hop le — bo qua TS-079.');
    return 0;
  }
  if (!db.getTestSet('TS-079')) {
    db.createTestSet({
      id: 'TS-079',
      title: 'Cambridge IELTS 11 — Test 03',
      description:
        'Cambridge IELTS 11 Academic, Test 03: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 11 Test 03 TS-079.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-079', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-079 da co ${existing.total} cau — bo qua seed Cam 11 Test 3.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-079' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 11 Test 3 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 11 Test 3 (TS-079).`);
  return inserted;
}

function seedIeltsCam11Test4() {
  const list = readJsonArray('ielts-cam11-test4.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 11 Test 4 hop le — bo qua TS-080.');
    return 0;
  }
  if (!db.getTestSet('TS-080')) {
    db.createTestSet({
      id: 'TS-080',
      title: 'Cambridge IELTS 11 — Test 04',
      description:
        'Cambridge IELTS 11 Academic, Test 04: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 11 Test 04 TS-080.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-080', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-080 da co ${existing.total} cau — bo qua seed Cam 11 Test 4.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-080' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 11 Test 4 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 11 Test 4 (TS-080).`);
  return inserted;
}

function seedIeltsCam10Test1() {
  const list = readJsonArray('ielts-cam10-test1.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 10 Test 1 hop le — bo qua TS-081.');
    return 0;
  }
  if (!db.getTestSet('TS-081')) {
    db.createTestSet({
      id: 'TS-081',
      title: 'Cambridge IELTS 10 — Test 01',
      description:
        'Cambridge IELTS 10 Academic, Test 01: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 10 Test 01 TS-081.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-081', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-081 da co ${existing.total} cau — bo qua seed Cam 10 Test 1.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-081' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 10 Test 1 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 10 Test 1 (TS-081).`);
  return inserted;
}

function seedIeltsCam10Test2() {
  const list = readJsonArray('ielts-cam10-test2.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 10 Test 2 hop le — bo qua TS-082.');
    return 0;
  }
  if (!db.getTestSet('TS-082')) {
    db.createTestSet({
      id: 'TS-082',
      title: 'Cambridge IELTS 10 — Test 02',
      description:
        'Cambridge IELTS 10 Academic, Test 02: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 10 Test 02 TS-082.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-082', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-082 da co ${existing.total} cau — bo qua seed Cam 10 Test 2.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-082' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 10 Test 2 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 10 Test 2 (TS-082).`);
  return inserted;
}

function seedIeltsCam10Test3() {
  const list = readJsonArray('ielts-cam10-test3.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 10 Test 3 hop le — bo qua TS-083.');
    return 0;
  }
  if (!db.getTestSet('TS-083')) {
    db.createTestSet({
      id: 'TS-083',
      title: 'Cambridge IELTS 10 — Test 03',
      description:
        'Cambridge IELTS 10 Academic, Test 03: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 10 Test 03 TS-083.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-083', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-083 da co ${existing.total} cau — bo qua seed Cam 10 Test 3.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-083' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 10 Test 3 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 10 Test 3 (TS-083).`);
  return inserted;
}

function seedIeltsCam10Test4() {
  const list = readJsonArray('ielts-cam10-test4.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 10 Test 4 hop le — bo qua TS-084.');
    return 0;
  }
  if (!db.getTestSet('TS-084')) {
    db.createTestSet({
      id: 'TS-084',
      title: 'Cambridge IELTS 10 — Test 04',
      description:
        'Cambridge IELTS 10 Academic, Test 04: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 10 Test 04 TS-084.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-084', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-084 da co ${existing.total} cau — bo qua seed Cam 10 Test 4.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-084' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 10 Test 4 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 10 Test 4 (TS-084).`);
  return inserted;
}

function seedIeltsCam9Test1() {
  const list = readJsonArray('ielts-cam9-test1.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 9 Test 1 hop le — bo qua TS-085.');
    return 0;
  }
  if (!db.getTestSet('TS-085')) {
    db.createTestSet({
      id: 'TS-085',
      title: 'Cambridge IELTS 9 — Test 01',
      description:
        'Cambridge IELTS 9 Academic, Test 01: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 9 Test 01 TS-085.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-085', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-085 da co ${existing.total} cau — bo qua seed Cam 9 Test 1.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-085' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 9 Test 1 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 9 Test 1 (TS-085).`);
  return inserted;
}

function seedIeltsCam9Test2() {
  const list = readJsonArray('ielts-cam9-test2.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 9 Test 2 hop le — bo qua TS-086.');
    return 0;
  }
  if (!db.getTestSet('TS-086')) {
    db.createTestSet({
      id: 'TS-086',
      title: 'Cambridge IELTS 9 — Test 02',
      description:
        'Cambridge IELTS 9 Academic, Test 02: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 9 Test 02 TS-086.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-086', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-086 da co ${existing.total} cau — bo qua seed Cam 9 Test 2.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-086' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 9 Test 2 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 9 Test 2 (TS-086).`);
  return inserted;
}

function seedIeltsCam9Test3() {
  const list = readJsonArray('ielts-cam9-test3.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 9 Test 3 hop le — bo qua TS-087.');
    return 0;
  }
  if (!db.getTestSet('TS-087')) {
    db.createTestSet({
      id: 'TS-087',
      title: 'Cambridge IELTS 9 — Test 03',
      description:
        'Cambridge IELTS 9 Academic, Test 03: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 9 Test 03 TS-087.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-087', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-087 da co ${existing.total} cau — bo qua seed Cam 9 Test 3.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-087' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 9 Test 3 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 9 Test 3 (TS-087).`);
  return inserted;
}

function seedIeltsCam9Test4() {
  const list = readJsonArray('ielts-cam9-test4.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 9 Test 4 hop le — bo qua TS-088.');
    return 0;
  }
  if (!db.getTestSet('TS-088')) {
    db.createTestSet({
      id: 'TS-088',
      title: 'Cambridge IELTS 9 — Test 04',
      description:
        'Cambridge IELTS 9 Academic, Test 04: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 9 Test 04 TS-088.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-088', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-088 da co ${existing.total} cau — bo qua seed Cam 9 Test 4.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-088' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 9 Test 4 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 9 Test 4 (TS-088).`);
  return inserted;
}

function seedIeltsCam8Test1() {
  const list = readJsonArray('ielts-cam8-test1.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 8 Test 1 hop le — bo qua TS-089.');
    return 0;
  }
  if (!db.getTestSet('TS-089')) {
    db.createTestSet({
      id: 'TS-089',
      title: 'Cambridge IELTS 8 — Test 01',
      description:
        'Cambridge IELTS 8 Academic, Test 01: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 8 Test 01 TS-089.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-089', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-089 da co ${existing.total} cau — bo qua seed Cam 8 Test 1.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-089' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 8 Test 1 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 8 Test 1 (TS-089).`);
  return inserted;
}

function seedIeltsCam8Test2() {
  const list = readJsonArray('ielts-cam8-test2.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 8 Test 2 hop le — bo qua TS-090.');
    return 0;
  }
  if (!db.getTestSet('TS-090')) {
    db.createTestSet({
      id: 'TS-090',
      title: 'Cambridge IELTS 8 — Test 02',
      description:
        'Cambridge IELTS 8 Academic, Test 02: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 8 Test 02 TS-090.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-090', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-090 da co ${existing.total} cau — bo qua seed Cam 8 Test 2.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-090' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 8 Test 2 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 8 Test 2 (TS-090).`);
  return inserted;
}

function seedIeltsCam8Test3() {
  const list = readJsonArray('ielts-cam8-test3.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 8 Test 3 hop le — bo qua TS-091.');
    return 0;
  }
  if (!db.getTestSet('TS-091')) {
    db.createTestSet({
      id: 'TS-091',
      title: 'Cambridge IELTS 8 — Test 03',
      description:
        'Cambridge IELTS 8 Academic, Test 03: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 8 Test 03 TS-091.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-091', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-091 da co ${existing.total} cau — bo qua seed Cam 8 Test 3.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-091' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 8 Test 3 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 8 Test 3 (TS-091).`);
  return inserted;
}

function seedIeltsCam8Test4() {
  const list = readJsonArray('ielts-cam8-test4.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 8 Test 4 hop le — bo qua TS-092.');
    return 0;
  }
  if (!db.getTestSet('TS-092')) {
    db.createTestSet({
      id: 'TS-092',
      title: 'Cambridge IELTS 8 — Test 04',
      description:
        'Cambridge IELTS 8 Academic, Test 04: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 8 Test 04 TS-092.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-092', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-092 da co ${existing.total} cau — bo qua seed Cam 8 Test 4.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-092' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 8 Test 4 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 8 Test 4 (TS-092).`);
  return inserted;
}

function seedIeltsCam7Test1() {
  const list = readJsonArray('ielts-cam7-test1.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 7 Test 1 hop le — bo qua TS-093.');
    return 0;
  }
  if (!db.getTestSet('TS-093')) {
    db.createTestSet({
      id: 'TS-093',
      title: 'Cambridge IELTS 7 — Test 01',
      description:
        'Cambridge IELTS 7 Academic, Test 01: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 7 Test 01 TS-093.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-093', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-093 da co ${existing.total} cau — bo qua seed Cam 7 Test 1.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-093' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 7 Test 1 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 7 Test 1 (TS-093).`);
  return inserted;
}

function seedIeltsCam7Test2() {
  const list = readJsonArray('ielts-cam7-test2.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 7 Test 2 hop le — bo qua TS-094.');
    return 0;
  }
  if (!db.getTestSet('TS-094')) {
    db.createTestSet({
      id: 'TS-094',
      title: 'Cambridge IELTS 7 — Test 02',
      description:
        'Cambridge IELTS 7 Academic, Test 02: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 7 Test 02 TS-094.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-094', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-094 da co ${existing.total} cau — bo qua seed Cam 7 Test 2.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-094' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 7 Test 2 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 7 Test 2 (TS-094).`);
  return inserted;
}

function seedIeltsCam7Test3() {
  const list = readJsonArray('ielts-cam7-test3.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 7 Test 3 hop le — bo qua TS-095.');
    return 0;
  }
  if (!db.getTestSet('TS-095')) {
    db.createTestSet({
      id: 'TS-095',
      title: 'Cambridge IELTS 7 — Test 03',
      description:
        'Cambridge IELTS 7 Academic, Test 03: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 7 Test 03 TS-095.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-095', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-095 da co ${existing.total} cau — bo qua seed Cam 7 Test 3.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-095' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 7 Test 3 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 7 Test 3 (TS-095).`);
  return inserted;
}

function seedIeltsCam7Test4() {
  const list = readJsonArray('ielts-cam7-test4.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 7 Test 4 hop le — bo qua TS-096.');
    return 0;
  }
  if (!db.getTestSet('TS-096')) {
    db.createTestSet({
      id: 'TS-096',
      title: 'Cambridge IELTS 7 — Test 04',
      description:
        'Cambridge IELTS 7 Academic, Test 04: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 7 Test 04 TS-096.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-096', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-096 da co ${existing.total} cau — bo qua seed Cam 7 Test 4.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-096' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 7 Test 4 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 7 Test 4 (TS-096).`);
  return inserted;
}

function seedIeltsCam6Test1() {
  const list = readJsonArray('ielts-cam6-test1.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 6 Test 1 hop le — bo qua TS-097.');
    return 0;
  }
  if (!db.getTestSet('TS-097')) {
    db.createTestSet({
      id: 'TS-097',
      title: 'Cambridge IELTS 6 — Test 01',
      description:
        'Cambridge IELTS 6 Academic, Test 01: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 6 Test 01 TS-097.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-097', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-097 da co ${existing.total} cau — bo qua seed Cam 6 Test 1.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-097' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 6 Test 1 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 6 Test 1 (TS-097).`);
  return inserted;
}

function seedIeltsCam6Test2() {
  const list = readJsonArray('ielts-cam6-test2.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 6 Test 2 hop le — bo qua TS-098.');
    return 0;
  }
  if (!db.getTestSet('TS-098')) {
    db.createTestSet({
      id: 'TS-098',
      title: 'Cambridge IELTS 6 — Test 02',
      description:
        'Cambridge IELTS 6 Academic, Test 02: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 6 Test 02 TS-098.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-098', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-098 da co ${existing.total} cau — bo qua seed Cam 6 Test 2.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-098' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 6 Test 2 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 6 Test 2 (TS-098).`);
  return inserted;
}

function seedIeltsCam6Test3() {
  const list = readJsonArray('ielts-cam6-test3.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 6 Test 3 hop le — bo qua TS-099.');
    return 0;
  }
  if (!db.getTestSet('TS-099')) {
    db.createTestSet({
      id: 'TS-099',
      title: 'Cambridge IELTS 6 — Test 03',
      description:
        'Cambridge IELTS 6 Academic, Test 03: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 6 Test 03 TS-099.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-099', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-099 da co ${existing.total} cau — bo qua seed Cam 6 Test 3.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-099' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 6 Test 3 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 6 Test 3 (TS-099).`);
  return inserted;
}

function seedIeltsCam6Test4() {
  const list = readJsonArray('ielts-cam6-test4.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 6 Test 4 hop le — bo qua TS-100.');
    return 0;
  }
  if (!db.getTestSet('TS-100')) {
    db.createTestSet({
      id: 'TS-100',
      title: 'Cambridge IELTS 6 — Test 04',
      description:
        'Cambridge IELTS 6 Academic, Test 04: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 6 Test 04 TS-100.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-100', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-100 da co ${existing.total} cau — bo qua seed Cam 6 Test 4.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-100' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 6 Test 4 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 6 Test 4 (TS-100).`);
  return inserted;
}

function seedIeltsCam5Test1() {
  const list = readJsonArray('ielts-cam5-test1.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 5 Test 1 hop le — bo qua TS-101.');
    return 0;
  }
  if (!db.getTestSet('TS-101')) {
    db.createTestSet({
      id: 'TS-101',
      title: 'Cambridge IELTS 5 — Test 01',
      description:
        'Cambridge IELTS 5 Academic, Test 01: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 5 Test 01 TS-101.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-101', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-101 da co ${existing.total} cau — bo qua seed Cam 5 Test 1.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-101' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 5 Test 1 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 5 Test 1 (TS-101).`);
  return inserted;
}

function seedIeltsCam5Test2() {
  const list = readJsonArray('ielts-cam5-test2.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 5 Test 2 hop le — bo qua TS-102.');
    return 0;
  }
  if (!db.getTestSet('TS-102')) {
    db.createTestSet({
      id: 'TS-102',
      title: 'Cambridge IELTS 5 — Test 02',
      description:
        'Cambridge IELTS 5 Academic, Test 02: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 5 Test 02 TS-102.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-102', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-102 da co ${existing.total} cau — bo qua seed Cam 5 Test 2.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-102' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 5 Test 2 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 5 Test 2 (TS-102).`);
  return inserted;
}

function seedIeltsCam5Test3() {
  const list = readJsonArray('ielts-cam5-test3.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 5 Test 3 hop le — bo qua TS-103.');
    return 0;
  }
  if (!db.getTestSet('TS-103')) {
    db.createTestSet({
      id: 'TS-103',
      title: 'Cambridge IELTS 5 — Test 03',
      description:
        'Cambridge IELTS 5 Academic, Test 03: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 5 Test 03 TS-103.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-103', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-103 da co ${existing.total} cau — bo qua seed Cam 5 Test 3.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-103' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 5 Test 3 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 5 Test 3 (TS-103).`);
  return inserted;
}

function seedIeltsCam5Test4() {
  const list = readJsonArray('ielts-cam5-test4.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 5 Test 4 hop le — bo qua TS-104.');
    return 0;
  }
  if (!db.getTestSet('TS-104')) {
    db.createTestSet({
      id: 'TS-104',
      title: 'Cambridge IELTS 5 — Test 04',
      description:
        'Cambridge IELTS 5 Academic, Test 04: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 5 Test 04 TS-104.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-104', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-104 da co ${existing.total} cau — bo qua seed Cam 5 Test 4.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-104' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 5 Test 4 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 5 Test 4 (TS-104).`);
  return inserted;
}

function seedIeltsCam4Test1() {
  const list = readJsonArray('ielts-cam4-test1.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 4 Test 1 hop le — bo qua TS-105.');
    return 0;
  }
  if (!db.getTestSet('TS-105')) {
    db.createTestSet({
      id: 'TS-105',
      title: 'Cambridge IELTS 4 — Test 01',
      description:
        'Cambridge IELTS 4 Academic, Test 01: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 4 Test 01 TS-105.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-105', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-105 da co ${existing.total} cau — bo qua seed Cam 4 Test 1.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-105' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 4 Test 1 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 4 Test 1 (TS-105).`);
  return inserted;
}

function seedIeltsCam4Test2() {
  const list = readJsonArray('ielts-cam4-test2.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 4 Test 2 hop le — bo qua TS-106.');
    return 0;
  }
  if (!db.getTestSet('TS-106')) {
    db.createTestSet({
      id: 'TS-106',
      title: 'Cambridge IELTS 4 — Test 02',
      description:
        'Cambridge IELTS 4 Academic, Test 02: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 4 Test 02 TS-106.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-106', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-106 da co ${existing.total} cau — bo qua seed Cam 4 Test 2.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-106' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 4 Test 2 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 4 Test 2 (TS-106).`);
  return inserted;
}

function seedIeltsCam4Test3() {
  const list = readJsonArray('ielts-cam4-test3.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 4 Test 3 hop le — bo qua TS-107.');
    return 0;
  }
  if (!db.getTestSet('TS-107')) {
    db.createTestSet({
      id: 'TS-107',
      title: 'Cambridge IELTS 4 — Test 03',
      description:
        'Cambridge IELTS 4 Academic, Test 03: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 4 Test 03 TS-107.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-107', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-107 da co ${existing.total} cau — bo qua seed Cam 4 Test 3.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-107' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 4 Test 3 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 4 Test 3 (TS-107).`);
  return inserted;
}

function seedIeltsCam4Test4() {
  const list = readJsonArray('ielts-cam4-test4.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 4 Test 4 hop le — bo qua TS-108.');
    return 0;
  }
  if (!db.getTestSet('TS-108')) {
    db.createTestSet({
      id: 'TS-108',
      title: 'Cambridge IELTS 4 — Test 04',
      description:
        'Cambridge IELTS 4 Academic, Test 04: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 4 Test 04 TS-108.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-108', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-108 da co ${existing.total} cau — bo qua seed Cam 4 Test 4.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-108' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 4 Test 4 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 4 Test 4 (TS-108).`);
  return inserted;
}

function seedIeltsCam3Test1() {
  const list = readJsonArray('ielts-cam3-test1.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 3 Test 1 hop le — bo qua TS-109.');
    return 0;
  }
  if (!db.getTestSet('TS-109')) {
    db.createTestSet({
      id: 'TS-109',
      title: 'Cambridge IELTS 3 — Test 01',
      description:
        'Cambridge IELTS 3 Academic, Test 01: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 3 Test 01 TS-109.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-109', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-109 da co ${existing.total} cau — bo qua seed Cam 3 Test 1.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-109' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 3 Test 1 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 3 Test 1 (TS-109).`);
  return inserted;
}

function seedIeltsCam3Test2() {
  const list = readJsonArray('ielts-cam3-test2.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 3 Test 2 hop le — bo qua TS-110.');
    return 0;
  }
  if (!db.getTestSet('TS-110')) {
    db.createTestSet({
      id: 'TS-110',
      title: 'Cambridge IELTS 3 — Test 02',
      description:
        'Cambridge IELTS 3 Academic, Test 02: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 3 Test 02 TS-110.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-110', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-110 da co ${existing.total} cau — bo qua seed Cam 3 Test 2.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-110' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 3 Test 2 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 3 Test 2 (TS-110).`);
  return inserted;
}

function seedIeltsCam3Test3() {
  const list = readJsonArray('ielts-cam3-test3.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 3 Test 3 hop le — bo qua TS-111.');
    return 0;
  }
  if (!db.getTestSet('TS-111')) {
    db.createTestSet({
      id: 'TS-111',
      title: 'Cambridge IELTS 3 — Test 03',
      description:
        'Cambridge IELTS 3 Academic, Test 03: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 3 Test 03 TS-111.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-111', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-111 da co ${existing.total} cau — bo qua seed Cam 3 Test 3.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-111' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 3 Test 3 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 3 Test 3 (TS-111).`);
  return inserted;
}

function seedIeltsCam3Test4() {
  const list = readJsonArray('ielts-cam3-test4.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 3 Test 4 hop le — bo qua TS-113.');
    return 0;
  }
  if (!db.getTestSet('TS-113')) {
    db.createTestSet({
      id: 'TS-113',
      title: 'Cambridge IELTS 3 — Test 04',
      description:
        'Cambridge IELTS 3 Academic, Test 04: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 3 Test 04 TS-113.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-113', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-113 da co ${existing.total} cau — bo qua seed Cam 3 Test 4.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-113' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 3 Test 4 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 3 Test 4 (TS-113).`);
  return inserted;
}

function seedIeltsCam2Test1() {
  const list = readJsonArray('ielts-cam2-test1.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 2 Test 1 hop le — bo qua TS-114.');
    return 0;
  }
  if (!db.getTestSet('TS-114')) {
    db.createTestSet({
      id: 'TS-114',
      title: 'Cambridge IELTS 2 — Test 01',
      description:
        'Cambridge IELTS 2 Academic, Test 01: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 2 Test 01 TS-114.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-114', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-114 da co ${existing.total} cau — bo qua seed Cam 2 Test 1.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-114' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 2 Test 1 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 2 Test 1 (TS-114).`);
  return inserted;
}

function seedIeltsCam2Test2() {
  const list = readJsonArray('ielts-cam2-test2.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 2 Test 2 hop le — bo qua TS-115.');
    return 0;
  }
  if (!db.getTestSet('TS-115')) {
    db.createTestSet({
      id: 'TS-115',
      title: 'Cambridge IELTS 2 — Test 02',
      description:
        'Cambridge IELTS 2 Academic, Test 02: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 2 Test 02 TS-115.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-115', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-115 da co ${existing.total} cau — bo qua seed Cam 2 Test 2.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-115' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 2 Test 2 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 2 Test 2 (TS-115).`);
  return inserted;
}

function seedIeltsCam2Test3() {
  const list = readJsonArray('ielts-cam2-test3.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 2 Test 3 hop le — bo qua TS-116.');
    return 0;
  }
  if (!db.getTestSet('TS-116')) {
    db.createTestSet({
      id: 'TS-116',
      title: 'Cambridge IELTS 2 — Test 03',
      description:
        'Cambridge IELTS 2 Academic, Test 03: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 2 Test 03 TS-116.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-116', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-116 da co ${existing.total} cau — bo qua seed Cam 2 Test 3.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-116' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 2 Test 3 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 2 Test 3 (TS-116).`);
  return inserted;
}

function seedIeltsCam2Test4() {
  const list = readJsonArray('ielts-cam2-test4.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 2 Test 4 hop le — bo qua TS-117.');
    return 0;
  }
  if (!db.getTestSet('TS-117')) {
    db.createTestSet({
      id: 'TS-117',
      title: 'Cambridge IELTS 2 — Test 04',
      description:
        'Cambridge IELTS 2 Academic, Test 04: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 2 Test 04 TS-117.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-117', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-117 da co ${existing.total} cau — bo qua seed Cam 2 Test 4.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-117' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 2 Test 4 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 2 Test 4 (TS-117).`);
  return inserted;
}

function seedIeltsCam14Test2() {
  const list = readJsonArray('ielts-cam14-test2.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 14 Test 2 hop le — bo qua TS-063.');
    return 0;
  }
  if (!db.getTestSet('TS-063')) {
    db.createTestSet({
      id: 'TS-063',
      title: 'Cambridge IELTS 14 — Test 02',
      description:
        'Cambridge IELTS 14 Academic, Test 02: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 14 Test 02 TS-063.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-063', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-063 da co ${existing.total} cau — bo qua seed Cam 14 Test 2.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-063' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 14 Test 2 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 14 Test 2 (TS-063).`);
  return inserted;
}

function seedIeltsCam14Test3() {
  const list = readJsonArray('ielts-cam14-test3.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 14 Test 3 hop le — bo qua TS-064.');
    return 0;
  }
  if (!db.getTestSet('TS-064')) {
    db.createTestSet({
      id: 'TS-064',
      title: 'Cambridge IELTS 14 — Test 03',
      description:
        'Cambridge IELTS 14 Academic, Test 03: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 14 Test 03 TS-064.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-064', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-064 da co ${existing.total} cau — bo qua seed Cam 14 Test 3.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-064' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 14 Test 3 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 14 Test 3 (TS-064).`);
  return inserted;
}

function seedIeltsCam14Test4() {
  const list = readJsonArray('ielts-cam14-test4.json').filter(validSeedIeltsQuestion);
  if (!list.length) {
    console.log('[seed] khong co cau IELTS Cam 14 Test 4 hop le — bo qua TS-065.');
    return 0;
  }
  if (!db.getTestSet('TS-065')) {
    db.createTestSet({
      id: 'TS-065',
      title: 'Cambridge IELTS 14 — Test 04',
      description:
        'Cambridge IELTS 14 Academic, Test 04: Listening 4 Section + Reading 3 Passage (80 câu). Đề thi thật.',
      isPublished: 1,
      exam: 'ielts',
    });
    console.log('[seed] da tao Cambridge IELTS 14 Test 04 TS-065.');
  }
  const existing = db.listQuestions({ testSetId: 'TS-065', limit: 1, offset: 0 });
  if (existing.total > 0) {
    console.log(`[seed] TS-065 da co ${existing.total} cau — bo qua seed Cam 14 Test 4.`);
    return 0;
  }
  let inserted = 0;
  for (const q of list) {
    try {
      db.insertQuestion({ ...q, exam: 'ielts', testSetId: 'TS-065' });
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua cau Cam 14 Test 4 ${q.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} cau Cam 14 Test 4 (TS-065).`);
  return inserted;
}

function seedVocabulary() {
  // Seed tang dan theo id (nhu seedQuestions): chi chen tu CHUA CO.
  const list = readJsonArray('vocabulary.json').filter(
    (v) => v && typeof v.id === 'string' && typeof v.word === 'string' && typeof v.meaning === 'string'
  );
  let inserted = 0;
  let skipped = 0;
  for (const v of list) {
    if (db.getVocabularyById(v.id)) {
      skipped += 1;
      continue;
    }
    try {
      db.insertVocabulary(v);
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua tu ${v.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} tu vung moi (${skipped} tu da co — bo qua).`);
  return inserted;
}

function seedIeltsWritingTasks() {
  // De mau Writing IELTS (tu soan, chi 2 de). Idempotent: bo qua id da co.
  const list = readJsonArray('ielts-writing-tasks.json').filter(
    (t) => t && typeof t.id === 'string' && typeof t.prompt === 'string'
  );
  let inserted = 0;
  for (const t of list) {
    if (db.getWritingTask(t.id)) {
      // De da co: van cap nhat bai mau tu file data (them/sua bai mau
      // khong can xoa DB live).
      if (t.modelAnswer) db.updateWritingTaskModel(t.id, t.modelAnswer, t.modelNotes || null);
      continue;
    }
    try {
      db.insertWritingTask(t);
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua writing task ${t.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} writing tasks IELTS sample.`);
  return inserted;
}

function seedIeltsSpeakingPrompts() {
  // Prompt mau Speaking IELTS (tu soan). Idempotent: bo qua id da co.
  const list = readJsonArray('ielts-speaking-prompts.json').filter(
    (p) => p && typeof p.id === 'string' && Number.isInteger(p.part) && typeof p.prompt === 'string'
  );
  let inserted = 0;
  for (const p of list) {
    if (db.getSpeakingPrompt(p.id)) continue;
    try {
      db.insertSpeakingPrompt(p);
      inserted += 1;
    } catch (err) {
      console.warn(`[seed] bo qua speaking prompt ${p.id}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${inserted}/${list.length} speaking prompts IELTS sample.`);
  return inserted;
}

function seedDemoUsers() {
  const demos = [
    { email: 'demo@toeic.app', password: 'admin123', name: 'Demo Admin', role: 'admin' },
    { email: 'user@toeic.app', password: 'user123', name: 'Demo User', role: 'user' },
  ];
  for (const d of demos) {
    if (!db.findUserByEmail(d.email)) {
      db.createUser({
        email: d.email,
        passwordHash: bcrypt.hashSync(d.password, 10),
        name: d.name,
        role: d.role,
      });
      console.log(`[seed] da tao demo ${d.email} (${d.role}).`);
    }
  }
}

function seedPartMedia() {
  // Audio ca Part 1-4 cho tung bo de (link Cloudinary). Bang part_media KHONG
  // duoc seed mac dinh nen sau moi lan redeploy (Render free tier xoa DB) thi
  // audio gan qua API se mat — seed tu data/part-media.json de du ben.
  let list = [];
  try {
    list = readJsonArray('part-media.json');
  } catch (err) {
    console.warn(`[seed] khong doc duoc part-media.json: ${err.message}`);
    return 0;
  }
  let seeded = 0;
  for (const m of list) {
    if (!m || typeof m.testSetId !== 'string' || !Number.isInteger(m.part) || typeof m.audioUrl !== 'string') {
      continue;
    }
    if (!db.getTestSet(m.testSetId)) continue;
    try {
      db.setPartMedia(m.testSetId, m.part, m.audioUrl);
      seeded += 1;
    } catch (err) {
      console.warn(`[seed] bo qua part-media ${m.testSetId} P${m.part}: ${err.message}`);
    }
  }
  console.log(`[seed] da seed ${seeded}/${list.length} part-media.`);
  return seeded;
}

function seedUiSettings() {
  // Cai dat giao dien dong (scope C): chi chen mac dinh khi key chua co
  // (INSERT OR IGNORE) — khong bao gio ghi de cai dat admin da sua.
  // Mac dinh nam trong code (backend/src/uiSettings.js) nen Render
  // free-tier reseed van khoi phuc duoc.
  //
  // Migrate 1 lan (2026-11-20, mo hinh styles): khoi styles moi lay theo
  // cai dat chung cu dang co trong DB — pastel.accent lay theo ui.accent
  // (mau co ay da luu), loading moi kieu lay theo ui.loading chung
  // (page=bouncing-dots, text="Bình tĩnh...."); lively.accent mac dinh
  // #58CC02 tu registry. Chi ap khi key styles chua co trong DB.
  const { defaultFlatSettings, STYLE_REGISTRY } = require('./uiSettings');
  const defaults = defaultFlatSettings();
  const legacyAccent = db.getSetting('ui.accent');
  if (
    legacyAccent !== undefined &&
    /^#[0-9a-fA-F]{6}$/.test(legacyAccent) &&
    db.getSetting('ui.styles.pastel.accent') === undefined
  ) {
    defaults['ui.styles.pastel.accent'] = legacyAccent;
  }
  for (const s of STYLE_REGISTRY) {
    for (const f of ['loginButton', 'page', 'table', 'speed', 'text']) {
      const legacy = db.getSetting(`ui.loading.${f}`);
      if (legacy !== undefined && db.getSetting(`ui.styles.${s.id}.loading.${f}`) === undefined) {
        defaults[`ui.styles.${s.id}.loading.${f}`] = legacy;
      }
    }
  }
  let added = 0;
  for (const [key, value] of Object.entries(defaults)) {
    if (db.getSetting(key) === undefined) {
      db.setSetting(key, value);
      added += 1;
    }
  }
  if (added > 0) console.log(`[seed] app_settings: them ${added} gia tri mac dinh.`);
  return added;
}

function seedBrandSettings() {
  // Cai dat thuong hieu: chi chen mac dinh khi key chua co
  // (khong bao gio ghi de cai dat admin da sua). Mac dinh nam trong
  // code (backend/src/brandSettings.js) nen Render free-tier reseed
  // van khoi phuc duoc.
  const { defaultFlatBrand } = require('./brandSettings');
  const defaults = defaultFlatBrand();
  let added = 0;
  for (const [key, value] of Object.entries(defaults)) {
    if (db.getBrandSetting(key) === undefined) {
      db.setBrandSetting(key, value);
      added += 1;
    }
  }
  if (added > 0) console.log(`[seed] brand_settings: them ${added} gia tri mac dinh.`);
  return added;
}

function seedMenuIcons() {
  // Bieu tuong menu: chi chen mac dinh khi key chua co
  // (khong bao gio ghi de icon admin da sua). Mac dinh nam trong
  // code (backend/src/menuIcons.js) nen Render free-tier reseed
  // van khoi phuc duoc.
  const { defaultMenuIcons } = require('./menuIcons');
  const defaults = defaultMenuIcons();
  let added = 0;
  for (const [key, value] of Object.entries(defaults)) {
    if (db.getMenuIcon(key) === undefined) {
      db.setMenuIcon(key, value);
      added += 1;
    }
  }
  if (added > 0) console.log(`[seed] menu_icons: them ${added} gia tri mac dinh.`);
  return added;
}

function seedAll() {
  db.initDb();
  // DB trong (vua bi Render xoa) -> seed tuoi: bat bao tri de app hoc vien
  // khong hien du lieu trong/sai trong luc nap lai; restore-watch tat sau
  // khi khoi phuc xong. Chi bat khi DB trong han — khoi dong binh thuong
  // (DB con du lieu) khong dung toi bao tri. Luu y: lan chay dau tien tren
  // 1 deploy moi cung la "DB trong" nen bao tri se bat va can admin tat
  // tay 1 lan (hoac doi chu ky backup/restore dau tien tat ho).
  const freshDb = db.countQuestions() === 0 && db.countUsers() === 0;
  seedUiSettings();
  seedBrandSettings();
  seedMenuIcons();
  seedQuestions();
  seedIeltsCam21Test1();
  seedIeltsCam21Test2();
  seedIeltsCam21Test3();
  seedIeltsCam21Test4();
  seedIeltsCam20Test1();
  seedIeltsCam20Test2();
  seedIeltsCam20Test3();
  seedIeltsCam20Test4();
  seedIeltsCam19Test1();
  seedIeltsCam19Test2();
  seedIeltsCam19Test3();
  seedIeltsCam19Test4();
  seedIeltsCam18Test1();
  seedIeltsCam18Test2();
  seedIeltsCam18Test3();
  seedIeltsCam18Test4();
  seedIeltsCam17Test1();
  seedIeltsCam17Test2();
  seedIeltsCam17Test3();
  seedIeltsCam17Test4();
  seedIeltsCam16Test1();
  seedIeltsCam16Test2();
  seedIeltsCam16Test3();
  seedIeltsCam16Test4();
  seedIeltsCam15Test1();
  seedIeltsCam15Test2();
  seedIeltsCam15Test3();
  seedIeltsCam15Test4();
  seedIeltsCam14Test1();
  seedIeltsCam14Test2();
  seedIeltsCam14Test3();
  seedIeltsCam14Test4();
  seedIeltsCam13Test1();
  seedIeltsCam13Test2();
  seedIeltsCam13Test3();
  seedIeltsCam13Test4();
  seedIeltsCam12Test1();
  seedIeltsCam12Test2();
  seedIeltsCam12Test3();
  seedIeltsCam12Test4();
  seedIeltsCam11Test1();
  seedIeltsCam11Test2();
  seedIeltsCam11Test3();
  seedIeltsCam11Test4();
  seedIeltsCam10Test1();
  seedIeltsCam10Test2();
  seedIeltsCam10Test3();
  seedIeltsCam10Test4();
  seedIeltsCam9Test1();
  seedIeltsCam9Test2();
  seedIeltsCam9Test3();
  seedIeltsCam9Test4();
  seedIeltsCam8Test1();
  seedIeltsCam8Test2();
  seedIeltsCam8Test3();
  seedIeltsCam8Test4();
  seedIeltsCam7Test1();
  seedIeltsCam7Test2();
  seedIeltsCam7Test3();
  seedIeltsCam7Test4();
  seedIeltsCam6Test1();
  seedIeltsCam6Test2();
  seedIeltsCam6Test3();
  seedIeltsCam6Test4();
  seedIeltsCam5Test1();
  seedIeltsCam5Test2();
  seedIeltsCam5Test3();
  seedIeltsCam5Test4();
  seedIeltsCam4Test1();
  seedIeltsCam4Test2();
  seedIeltsCam4Test3();
  seedIeltsCam4Test4();
  seedIeltsCam3Test1();
  seedIeltsCam3Test2();
  seedIeltsCam3Test3();
  seedIeltsCam3Test4();
  seedIeltsCam2Test1();
  seedIeltsCam2Test2();
  seedIeltsCam2Test3();
  seedIeltsCam2Test4();
  seedPartMedia();
  seedVocabulary();
  seedIeltsWritingTasks();
  seedIeltsSpeakingPrompts();
  seedDemoUsers();
  if (db.getTestSet('TS-028')) db.refreshTestSetTotal('TS-028');
  if (db.getTestSet('TS-029')) db.refreshTestSetTotal('TS-029');
  if (db.getTestSet('TS-030')) db.refreshTestSetTotal('TS-030');
  if (db.getTestSet('TS-031')) db.refreshTestSetTotal('TS-031');
  if (db.getTestSet('TS-032')) db.refreshTestSetTotal('TS-032');
  if (db.getTestSet('TS-033')) db.refreshTestSetTotal('TS-033');
  if (db.getTestSet('TS-034')) db.refreshTestSetTotal('TS-034');
  if (db.getTestSet('TS-035')) db.refreshTestSetTotal('TS-035');
  if (db.getTestSet('TS-036')) db.refreshTestSetTotal('TS-036');
  if (db.getTestSet('TS-037')) db.refreshTestSetTotal('TS-037');
  if (db.getTestSet('TS-038')) db.refreshTestSetTotal('TS-038');
  if (db.getTestSet('TS-039')) db.refreshTestSetTotal('TS-039');
  if (db.getTestSet('TS-046')) db.refreshTestSetTotal('TS-046');
  if (db.getTestSet('TS-047')) db.refreshTestSetTotal('TS-047');
  if (db.getTestSet('TS-048')) db.refreshTestSetTotal('TS-048');
  if (db.getTestSet('TS-049')) db.refreshTestSetTotal('TS-049');
  if (db.getTestSet('TS-050')) db.refreshTestSetTotal('TS-050');
  if (db.getTestSet('TS-051')) db.refreshTestSetTotal('TS-051');
  if (db.getTestSet('TS-052')) db.refreshTestSetTotal('TS-052');
  if (db.getTestSet('TS-053')) db.refreshTestSetTotal('TS-053');
  if (db.getTestSet('TS-054')) db.refreshTestSetTotal('TS-054');
  if (db.getTestSet('TS-055')) db.refreshTestSetTotal('TS-055');
  if (db.getTestSet('TS-056')) db.refreshTestSetTotal('TS-056');
  if (db.getTestSet('TS-057')) db.refreshTestSetTotal('TS-057');
  if (db.getTestSet('TS-058')) db.refreshTestSetTotal('TS-058');
  if (db.getTestSet('TS-059')) db.refreshTestSetTotal('TS-059');
  if (db.getTestSet('TS-060')) db.refreshTestSetTotal('TS-060');
  if (db.getTestSet('TS-061')) db.refreshTestSetTotal('TS-061');
  if (db.getTestSet('TS-062')) db.refreshTestSetTotal('TS-062');
  if (db.getTestSet('TS-063')) db.refreshTestSetTotal('TS-063');
  if (db.getTestSet('TS-064')) db.refreshTestSetTotal('TS-064');
  if (db.getTestSet('TS-065')) db.refreshTestSetTotal('TS-065');
  if (db.getTestSet('TS-067')) db.refreshTestSetTotal('TS-067');
  if (db.getTestSet('TS-066')) db.refreshTestSetTotal('TS-066');
  if (db.getTestSet('TS-068')) db.refreshTestSetTotal('TS-068');
  if (db.getTestSet('TS-069')) db.refreshTestSetTotal('TS-069');
  if (db.getTestSet('TS-070')) db.refreshTestSetTotal('TS-070');
  if (db.getTestSet('TS-071')) db.refreshTestSetTotal('TS-071');
  if (db.getTestSet('TS-072')) db.refreshTestSetTotal('TS-072');
  if (db.getTestSet('TS-073')) db.refreshTestSetTotal('TS-073');
  if (db.getTestSet('TS-074')) db.refreshTestSetTotal('TS-074');
  if (db.getTestSet('TS-075')) db.refreshTestSetTotal('TS-075');
  if (db.getTestSet('TS-076')) db.refreshTestSetTotal('TS-076');
  if (db.getTestSet('TS-118')) db.refreshTestSetTotal('TS-118');
  if (db.getTestSet('TS-120')) db.refreshTestSetTotal('TS-120');
  if (db.getTestSet('TS-121')) db.refreshTestSetTotal('TS-121');
  if (db.getTestSet('TS-122')) db.refreshTestSetTotal('TS-122');
  if (db.getTestSet('TS-123')) db.refreshTestSetTotal('TS-123');
  if (db.getTestSet('TS-124')) db.refreshTestSetTotal('TS-124');
  if (db.getTestSet('TS-125')) db.refreshTestSetTotal('TS-125');
  if (db.getTestSet('TS-126')) db.refreshTestSetTotal('TS-126');
  if (db.getTestSet('TS-127')) db.refreshTestSetTotal('TS-127');
  if (db.getTestSet('TS-128')) db.refreshTestSetTotal('TS-128');
  if (db.getTestSet('TS-129')) db.refreshTestSetTotal('TS-129');
  if (db.getTestSet('TS-130')) db.refreshTestSetTotal('TS-130');
  if (db.getTestSet('TS-131')) db.refreshTestSetTotal('TS-131');
  if (db.getTestSet('TS-132')) db.refreshTestSetTotal('TS-132');
  if (db.getTestSet('TS-133')) db.refreshTestSetTotal('TS-133');
  if (db.getTestSet('TS-134')) db.refreshTestSetTotal('TS-134');
  if (db.getTestSet('TS-135')) db.refreshTestSetTotal('TS-135');
  if (db.getTestSet('TS-136')) db.refreshTestSetTotal('TS-136');
  if (db.getTestSet('TS-137')) db.refreshTestSetTotal('TS-137');
  if (db.getTestSet('TS-138')) db.refreshTestSetTotal('TS-138');
  if (db.getTestSet('TS-139')) db.refreshTestSetTotal('TS-139');
  if (db.getTestSet('TS-140')) db.refreshTestSetTotal('TS-140');
  if (db.getTestSet('TS-077')) db.refreshTestSetTotal('TS-077');
  if (db.getTestSet('TS-078')) db.refreshTestSetTotal('TS-078');
  if (db.getTestSet('TS-079')) db.refreshTestSetTotal('TS-079');
  if (db.getTestSet('TS-080')) db.refreshTestSetTotal('TS-080');
  if (db.getTestSet('TS-081')) db.refreshTestSetTotal('TS-081');
  if (db.getTestSet('TS-082')) db.refreshTestSetTotal('TS-082');
  if (db.getTestSet('TS-083')) db.refreshTestSetTotal('TS-083');
  if (db.getTestSet('TS-084')) db.refreshTestSetTotal('TS-084');
  if (db.getTestSet('TS-085')) db.refreshTestSetTotal('TS-085');
  if (db.getTestSet('TS-086')) db.refreshTestSetTotal('TS-086');
  if (db.getTestSet('TS-087')) db.refreshTestSetTotal('TS-087');
  if (db.getTestSet('TS-088')) db.refreshTestSetTotal('TS-088');
  if (db.getTestSet('TS-089')) db.refreshTestSetTotal('TS-089');
  if (db.getTestSet('TS-090')) db.refreshTestSetTotal('TS-090');
  if (db.getTestSet('TS-091')) db.refreshTestSetTotal('TS-091');
  if (db.getTestSet('TS-092')) db.refreshTestSetTotal('TS-092');
  if (db.getTestSet('TS-093')) db.refreshTestSetTotal('TS-093');
  if (db.getTestSet('TS-094')) db.refreshTestSetTotal('TS-094');
  if (db.getTestSet('TS-095')) db.refreshTestSetTotal('TS-095');
  if (db.getTestSet('TS-096')) db.refreshTestSetTotal('TS-096');
  if (db.getTestSet('TS-097')) db.refreshTestSetTotal('TS-097');
  if (db.getTestSet('TS-098')) db.refreshTestSetTotal('TS-098');
  if (db.getTestSet('TS-099')) db.refreshTestSetTotal('TS-099');
  if (db.getTestSet('TS-100')) db.refreshTestSetTotal('TS-100');
  if (db.getTestSet('TS-101')) db.refreshTestSetTotal('TS-101');
  if (db.getTestSet('TS-102')) db.refreshTestSetTotal('TS-102');
  if (db.getTestSet('TS-103')) db.refreshTestSetTotal('TS-103');
  if (db.getTestSet('TS-104')) db.refreshTestSetTotal('TS-104');
  if (db.getTestSet('TS-105')) db.refreshTestSetTotal('TS-105');
  if (db.getTestSet('TS-106')) db.refreshTestSetTotal('TS-106');
  if (db.getTestSet('TS-107')) db.refreshTestSetTotal('TS-107');
  if (db.getTestSet('TS-108')) db.refreshTestSetTotal('TS-108');
  if (db.getTestSet('TS-109')) db.refreshTestSetTotal('TS-109');
  if (db.getTestSet('TS-110')) db.refreshTestSetTotal('TS-110');
  if (db.getTestSet('TS-111')) db.refreshTestSetTotal('TS-111');
  if (db.getTestSet('TS-112')) db.refreshTestSetTotal('TS-112');
  if (db.getTestSet('TS-113')) db.refreshTestSetTotal('TS-113');
  if (db.getTestSet('TS-114')) db.refreshTestSetTotal('TS-114');
  if (db.getTestSet('TS-115')) db.refreshTestSetTotal('TS-115');
  if (db.getTestSet('TS-116')) db.refreshTestSetTotal('TS-116');
  if (db.getTestSet('TS-117')) db.refreshTestSetTotal('TS-117');
  if (db.getTestSet('TS-119')) db.refreshTestSetTotal('TS-119');
  if (freshDb) {
    db.setSetting('maintenance.enabled', true);
    db.setSetting('maintenance.auto', true);
    console.log('[seed] DB trong -> bat bao tri (maintenance.enabled=true, auto=true).');
  }
  console.log(
    `[seed] xong: ${db.countQuestions()} cau hoi, ${db.countVocabulary()} tu vung, ${db.countUsers()} user.`
  );
}

if (require.main === module) {
  seedAll();
}

module.exports = { seedAll, seedQuestions, seedVocabulary, seedDemoUsers, seedPartMedia, seedUiSettings, seedBrandSettings, seedMenuIcons, seedIeltsCam21Test1, seedIeltsCam21Test2, seedIeltsCam21Test3, seedIeltsCam21Test4, seedIeltsCam20Test1, seedIeltsCam20Test2, seedIeltsCam20Test3, seedIeltsCam20Test4, seedIeltsCam19Test1, seedIeltsCam19Test2, seedIeltsCam19Test3, seedIeltsCam19Test4, seedIeltsCam18Test1, seedIeltsCam18Test2, seedIeltsCam18Test3, seedIeltsCam18Test4, seedIeltsCam17Test1, seedIeltsCam17Test2, seedIeltsCam17Test3, seedIeltsCam17Test4, seedIeltsCam16Test1, seedIeltsCam16Test2, seedIeltsCam16Test3, seedIeltsCam16Test4, seedIeltsCam15Test1, seedIeltsCam15Test2, seedIeltsCam15Test3, seedIeltsCam15Test4, seedIeltsCam4Test1, seedIeltsCam4Test2, seedIeltsCam4Test3, seedIeltsCam4Test4, seedIeltsCam3Test1, seedIeltsCam3Test2, seedIeltsCam3Test3, seedIeltsCam3Test4, seedIeltsCam2Test1, seedIeltsCam2Test2, seedIeltsCam2Test3, seedIeltsCam2Test4, seedIeltsWritingTasks, seedIeltsSpeakingPrompts, validSeedIeltsQuestion };
