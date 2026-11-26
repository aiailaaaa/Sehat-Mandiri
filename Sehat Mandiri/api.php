<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');

require_once __DIR__ . '/includes/seed.php';

const DATA_DIR = __DIR__ . '/data';
const DB_FILE = DATA_DIR . '/clinic_db.json';

function json_response(array $payload, int$statusCode = 200): void
{
    http_response_code($statusCode);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function ensure_storage(): void
{
    if (!is_dir(DATA_DIR)) {
        mkdir(DATA_DIR, 0775, true);
    }
    if (!file_exists(DB_FILE)) {
        $initial = get_initial_clinic_data();
        file_put_contents(DB_FILE, json_encode($initial, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), LOCK_EX);
    }
}

function read_db(): array
{
    ensure_storage();
    $fp = fopen(DB_FILE, 'rb');
    if ($fp === false) {
        json_response(['ok' => false, 'message' => 'Gagal membuka penyimpanan data.'], 500);
    }
    flock($fp, LOCK_SH);
    $raw = stream_get_contents($fp);
    flock($fp, LOCK_UN);
    fclose($fp);

    $decoded = json_decode($raw ?: '', true);
    if (!is_array($decoded)) {$decoded = get_initial_clinic_data();
        write_db($decoded);
    }
    return $decoded;
}

function write_db(array $db): void
{
    ensure_storage();
    $db['meta']['last_updated'] = date('Y-m-d H:i:s');$fp = fopen(DB_FILE, 'c+b');
    if ($fp === false) {
        json_response(['ok' => false, 'message' => 'Gagal menulis penyimpanan data.'], 500);
    }
    flock($fp, LOCK_EX);
    ftruncate($fp, 0);
    rewind($fp);
    fwrite($fp, json_encode($db, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
    fflush($fp);
    flock($fp, LOCK_UN);
    fclose($fp);
}

function next_id(array $items, string$key): int
{
    $max = 0;
    foreach ($items as $item) {$val = (int)($item[$key] ?? 0);
        if ($val >$max) {
            $max =$val;
        }
    }
    return $max + 1;
}

function parse_json_body(): array
{
    $raw = file_get_contents('php://input');
    if (!$raw) {
        return [];
    }
    $data = json_decode($raw, true);
    return is_array($data) ?$data : [];
}

function generate_no_rm(array $patients): string
{
    $year = date('Y');$maxSeq = 0;
    foreach ($patients as$p) {
        if (preg_match('/RM-\d{4}-(\d+)/', (string)($p['no_rm'] ?? ''),$m)) {
            $seq = (int)$m[1];
            if ($seq >$maxSeq) {
                $maxSeq =$seq;
            }
        }
    }
    return sprintf('RM-%s-%04d', $year,$maxSeq + 1);
}

function generate_queue_number(array $queues, array $doctor, string$date): string
{
    $prefix = strtoupper((string)($doctor['kode_antrean'] ?? 'U'));$count = 0;
    foreach ($queues as$q) {
        if ((int)$q['id_dokter'] === (int)$doctor['id_dokter'] &&$q['tanggal_antrean'] === $date) {$count++;
        }
    }
    return sprintf('%s-%03d', $prefix,$count + 1);
}

function generate_no_transaksi(array $transactions, string$date): string
{
    $dateCode = date('Ymd', strtotime($date));$count = 0;
    foreach ($transactions as$t) {
        if (str_contains((string)($t['no_transaksi'] ?? ''), 'TRX-' . $dateCode . '-')) {$count++;
        }
    }
    return sprintf('TRX-%s-%03d', $dateCode,$count + 1);
}

$action =$_GET['action'] ?? '';
$method =$_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET' && $action === 'bootstrap') {$db = read_db();
    $db['meta']['today'] = date('Y-m-d');$db['meta']['today_day'] = clinic_today_indonesian_day();
    json_response(['ok' => true, 'data' => $db]);
}

if ($method !== 'POST') {
    json_response(['ok' => false, 'message' => 'Metode atau aksi tidak valid.'], 400);
}

$body = parse_json_body();$db = read_db();
$today = date('Y-m-d');$todayDay = clinic_today_indonesian_day();

switch ($action) {
    case 'reset_demo':
        $fresh = get_initial_clinic_data();
        write_db($fresh);
        $fresh['meta']['today'] =$today;
        $fresh['meta']['today_day'] =$todayDay;
        json_response(['ok' => true, 'message' => 'Data demo berhasil dikembalikan ke kondisi awal.', 'data' => $fresh]);
        break;

    case 'register_patient':
        $nik = preg_replace('/\D/', '', (string)($body['nik'] ?? ''));
        $nama = trim((string)($body['nama_lengkap'] ?? ''));
        $tglLahir = trim((string)($body['tanggal_lahir'] ?? ''));
        $alamat = trim((string)($body['alamat'] ?? ''));
        $noHp = trim((string)($body['no_hp'] ?? ''));

        if (strlen($nik) !== 16) {
            json_response(['ok' => false, 'message' => 'NIK wajib terdiri dari tepat 16 digit angka.'], 422);
        }
        if ($nama === '' \vert{}\vert{}$tglLahir === '' || $alamat === '' \vert{}\vert{}$noHp === '') {
            json_response(['ok' => false, 'message' => 'Seluruh kolom biodata wajib diisi lengkap.'], 422);
        }
        foreach ($db['patients'] as$existing) {
            if ($existing['nik'] ===$nik) {
                json_response([
                    'ok' => false,
                    'message' => 'NIK sudah terdaftar dengan Nomor Rekam Medis ' . $existing['no_rm'] . '.',
                ], 409);
            }
        }

        $newPatient = [
            'id_pasien' => next_id($db['patients'], 'id_pasien'),
            'no_rm' => generate_no_rm($db['patients']),
            'nik' => $nik,
            'nama_lengkap' => $nama,
            'tanggal_lahir' => $tglLahir,
            'alamat' => $alamat,
            'no_hp' => $noHp,
            'created_at' => date('Y-m-d H:i:s'),
        ];
        $db['patients'][] =$newPatient;
        write_db($db);

        json_response([
            'ok' => true,
            'message' => 'Pendaftaran pasien berhasil. Nomor Rekam Medis: ' . $newPatient['no_rm'],
            'patient' => $newPatient,
            'data' => $db,
        ]);
        break;

    case 'verify_patient':
        $identifier = strtoupper(trim((string)($body['identifier'] ?? '')));
        if ($identifier === '') {
            json_response(['ok' => false, 'message' => 'Masukkan NIK atau Nomor Rekam Medis (No. RM).'], 422);
        }

        $found = null;
        foreach ($db['patients'] as$p) {
            if (strtoupper($p['no_rm']) ===$identifier || $p['nik'] ===$identifier) {
                $found =$p;
                break;
            }
        }

        if ($found === null) {
            json_response(['ok' => false, 'message' => 'Data pasien tidak ditemukan. Periksa kembali NIK atau No. RM Anda.'], 404);
        }

        json_response(['ok' => true, 'patient' => $found]);
        break;

    case 'create_queue':
        $idPasien = (int)($body['id_pasien'] ?? 0);
        $idJadwal = (int)($body['id_jadwal'] ?? 0);
        $sumber = ($body['sumber_daftar'] ?? 'Mandiri') === 'Walk-in' ? 'Walk-in' : 'Mandiri';
        $keluhanAwal = trim((string)($body['keluhan_awal'] ?? ''));

        $patient = null;
        foreach ($db['patients'] as$p) {
            if ((int)$p['id_pasien'] ===$idPasien) {
                $patient =$p;
                break;
            }
        }
        if (!$patient) {
            json_response(['ok' => false, 'message' => 'Data pasien tidak valid.'], 404);
        }

        $schedule = null;
        foreach ($db['schedules'] as$s) {
            if ((int)$s['id_jadwal'] ===$idJadwal) {
                $schedule =$s;
                break;
            }
        }
        if (!$schedule \vert{}\vert{}$schedule['status_jadwal'] !== 'Tersedia') {
            json_response(['ok' => false, 'message' => 'Jadwal praktik dokter tidak tersedia.'], 422);
        }

        $doctor = null;
        foreach ($db['doctors'] as$d) {
            if ((int)$d['id_dokter'] === (int)$schedule['id_dokter']) {
                $doctor =$d;
                break;
            }
        }
        if (!$doctor \vert{}\vert{} !$doctor['status_aktif']) {
            json_response(['ok' => false, 'message' => 'Dokter sedang tidak aktif praktik.'], 422);
        }

        $todayCountForDoctor = 0;
        foreach ($db['queues'] as$q) {
            if ($q['tanggal_antrean'] ===$today && (int)$q['id_dokter'] === (int)$doctor['id_dokter']) {
                if ($q['status'] !== 'Dibatalkan') {$todayCountForDoctor++;
                }
                if ((int)$q['id_pasien'] === $idPasien && in_array($q['status'], ['Menunggu', 'Diperiksa'], true)) {
                    json_response([
                        'ok' => false,
                        'message' => 'Pasien sudah memiliki antrean aktif (' . $q['nomor_antrean'] . ') pada ' .$doctor['poli'] . ' hari ini.',
                    ], 409);
                }
            }
        }

        if ($todayCountForDoctor >= (int)$schedule['kuota_harian']) {
            json_response(['ok' => false, 'message' => 'Kuota antrean dokter untuk hari ini sudah penuh.'], 422);
        }

        $nomorAntrean = generate_queue_number($db['queues'],$doctor, $today);$newQueue = [
            'id_antrean' => next_id($db['queues'], 'id_antrean'),
            'id_pasien' => $idPasien,
            'id_dokter' => (int)$doctor['id_dokter'],
            'id_jadwal' => $idJadwal,
            'nomor_antrean' => $nomorAntrean,
            'tanggal_antrean' => $today,
            'sumber_daftar' => $sumber,
            'keluhan_awal' => $keluhanAwal !== '' ?$keluhanAwal : 'Pemeriksaan umum',
            'status' => 'Menunggu',
            'created_at' => date('Y-m-d H:i:s'),
        ];

        $db['queues'][] =$newQueue;
        write_db($db);

        json_response([
            'ok' => true,
            'message' => 'Nomor antrean ' . $nomorAntrean . ' berhasil diterbitkan untuk ' .$doctor['nama_dokter'] . '.',
            'queue' => $newQueue,
            'data' => $db,
        ]);
        break;

    case 'update_queue_status':
        $idAntrean = (int)($body['id_antrean'] ?? 0);$newStatus = (string)($body['status'] ?? '');$allowed = ['Menunggu', 'Diperiksa', 'Selesai', 'Dibatalkan'];
        if (!in_array($newStatus,$allowed, true)) {
            json_response(['ok' => false, 'message' => 'Status antrean tidak valid.'], 422);
        }

        $updated = false;
        foreach ($db['queues'] as &$q) {
            if ((int)$q['id_antrean'] ===$idAntrean) {
                $q['status'] =$newStatus;
                $updated = true;
                break;
            }
        }
        unset($q);

        if (!$updated) {
            json_response(['ok' => false, 'message' => 'Antrean tidak ditemukan.'], 404);
        }

        write_db($db);
        json_response(['ok' => true, 'message' => 'Status antrean diperbarui menjadi ' . $newStatus . '.', 'data' =>$db]);
        break;

    case 'save_schedule':
        $idJadwal = (int)($body['id_jadwal'] ?? 0);
        $idDokter = (int)($body['id_dokter'] ?? 0);
        $hari = trim((string)($body['hari_praktik'] ?? ''));
        $jamMulai = trim((string)($body['jam_mulai'] ?? ''));
        $jamSelesai = trim((string)($body['jam_selesai'] ?? ''));
        $kuota = max(1, (int)($body['kuota_harian'] ?? 20));
        $statusJadwal = (string)($body['status_jadwal'] ?? 'Tersedia');
        if (!in_array($statusJadwal, ['Tersedia', 'Penuh', 'Libur'], true)) {$statusJadwal = 'Tersedia';
        }

        if ($idDokter <= 0 \vert{}\vert{}$hari === '' || $jamMulai === '' \vert{}\vert{}$jamSelesai === '') {
            json_response(['ok' => false, 'message' => 'Data jadwal dokter wajib diisi lengkap.'], 422);
        }

        if ($idJadwal > 0) {$found = false;
            foreach ($db['schedules'] as &$s) {
                if ((int)$s['id_jadwal'] ===$idJadwal) {
                    $s['id_dokter'] =$idDokter;
                    $s['hari_praktik'] =$hari;
                    $s['jam_mulai'] =$jamMulai;
                    $s['jam_selesai'] =$jamSelesai;
                    $s['kuota_harian'] =$kuota;
                    $s['status_jadwal'] =$statusJadwal;
                    $found = true;
                    break;
                }
            }
            unset($s);
            if (!$found) { json_response(['ok' => false, 'message' => 'Jadwal tidak ditemukan.'], 404); }$msg = 'Jadwal praktik dokter berhasil diperbarui.';
        } else {
            $db['schedules'][] = [
                'id_jadwal' => next_id($db['schedules'], 'id_jadwal'),
                'id_dokter' => $idDokter,
                'hari_praktik' => $hari,
                'jam_mulai' => $jamMulai,
                'jam_selesai' => $jamSelesai,
                'kuota_harian' => $kuota,
                'status_jadwal' => $statusJadwal,
            ];
            $msg = 'Jadwal praktik dokter baru berhasil ditambahkan.';
        }

        write_db($db);
        json_response(['ok' => true, 'message' => $msg, 'data' =>$db]);
        break;

    case 'toggle_schedule':
        $idJadwal = (int)($body['id_jadwal'] ?? 0);
        $statusJadwal = (string)($body['status_jadwal'] ?? 'Tersedia');
        if (!in_array($statusJadwal, ['Tersedia', 'Penuh', 'Libur'], true)) {
            json_response(['ok' => false, 'message' => 'Status jadwal tidak valid.'], 422);
        }
        foreach ($db['schedules'] as &$s) {
            if ((int)$s['id_jadwal'] ===$idJadwal) {
                $s['status_jadwal'] =$statusJadwal;
                break;
            }
        }
        unset($s);
        write_db($db);
        json_response(['ok' => true, 'message' => 'Status jadwal berhasil diubah menjadi ' . $statusJadwal . '.', 'data' =>$db]);
        break;

    case 'save_medical_record':
        $idAntrean = (int)($body['id_antrean'] ?? 0);$keluhan = trim((string)($body['keluhan'] ?? ''));$diagnosis = trim((string)($body['diagnosis'] ?? ''));$tindakan = trim((string)($body['tindakan'] ?? ''));$biaya