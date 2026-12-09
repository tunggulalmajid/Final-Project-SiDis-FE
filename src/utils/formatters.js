export function formatDate(value) {
  if (!value) return '-';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).format(d);
}

export function formatDateTime(value) {
  if (!value) return '-';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(d);
}

export function calcAgeMonthsLabel(birthDateStr) {
  if (!birthDateStr) return '-';
  const birth = new Date(birthDateStr);
  const now = new Date();
  let months = (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
  if (now.getDate() < birth.getDate()) months -= 1;
  return `${Math.max(0, months)} Bulan`;
}

export function getInitials(name) {
  if (!name) return 'P';
  const parts = String(name).trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function getStatusVariant(status) {
  const s = String(status || '').toLowerCase();
  if (
    s.includes('normal') ||
    s.includes('gizi baik') ||
    s === 'selesai' ||
    s === 'published' ||
    s === 'berlangsung'
  ) {
    return 'healthy';
  }
  if (
    s === 'dikonfirmasi' ||
    s === 'terjadwal' ||
    s === 'draft'
  ) {
    return 'info';
  }
  return 'attention';
}

export function formatKategoriArtikel(kat) {
  const map = {
    gizi_balita: 'Gizi Balita',
    pencegahan_stunting: 'Pencegahan Stunting',
    imunisasi: 'Imunisasi',
    tumbuh_kembang: 'Tumbuh Kembang',
    kesehatan_ibu: 'Kesehatan Ibu'
  };
  return map[kat] || kat;
}

export function formatRoleLabel(role) {
  const map = {
    admin: 'Admin Sistem',
    puskesmas: 'Petugas Puskesmas',
    kader: 'Kader Posyandu',
    masyarakat: 'Masyarakat'
  };
  return map[role] || role;
}

export function resolveMediaUrl(url) {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  const base = (import.meta.env.VITE_API_GATEWAY_URL || 'http://localhost:8000').replace(/\/$/, '');
  return `${base}${url.startsWith('/') ? url : `/${url}`}`;
}
