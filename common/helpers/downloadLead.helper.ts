import {
  DownloadRequestDTO,
  EnumDownloadRequestDTODeviceType,
  EnumDownloadRequestDTOFormat,
} from 'swagger/services';

export type DeviceType = 'mobile' | 'tablet' | 'desktop' | 'unknown';
export type DownloadFormat = 'excel' | 'pdf' | 'price-list';

export const detectDeviceType = (): DeviceType => {
  if (typeof window === 'undefined') return 'unknown';
  const ua = navigator.userAgent.toLowerCase();
  const w = window.innerWidth;

  if (/ipad|tablet|playbook|silk/i.test(ua) || (w >= 768 && w < 1024)) {
    return 'tablet';
  }
  if (
    /mobile|iphone|ipod|android.*mobile|windows phone|blackberry/i.test(ua) ||
    w < 768
  ) {
    return 'mobile';
  }
  if (w >= 1024) return 'desktop';
  return 'unknown';
};

export const normalizePhone = (input: string): string => {
  const digits = input.replace(/[^\d]/g, '');
  if (digits.startsWith('8') && digits.length === 11) {
    return '+7' + digits.slice(1);
  }
  if (digits.startsWith('7') && digits.length === 11) {
    return '+' + digits;
  }
  if (digits.length === 10) {
    return '+7' + digits;
  }
  return '+' + digits;
};

export const formatPhoneForInput = (input: string): string => {
  let d = input.replace(/[^\d]/g, '');
  if (d.startsWith('8')) d = '7' + d.slice(1);
  if (d && !d.startsWith('7')) d = '7' + d;
  d = d.slice(0, 11);

  const parts = [
    '+7',
    d.slice(1, 4) ? ` (${d.slice(1, 4)}` : '',
    d.slice(4, 7) ? `) ${d.slice(4, 7)}` : '',
    d.slice(7, 9) ? `-${d.slice(7, 9)}` : '',
    d.slice(9, 11) ? `-${d.slice(9, 11)}` : '',
  ];
  return parts.join('');
};

const LEAD_STORAGE_KEY = 'nbhoz_download_lead_v1';

export const getStoredLead = (): { phone: string; city: string } | null => {
  try {
    const raw = sessionStorage.getItem(LEAD_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const storeLead = (phone: string, city: string) => {
  try {
    sessionStorage.setItem(LEAD_STORAGE_KEY, JSON.stringify({ phone, city }));
  } catch {
    /* ignore */
  }
};

export const buildDownloadLeadDTO = (args: {
  phone: string;
  city: string;
  format: DownloadFormat;
  sourcePage?: string;
  requestedData: string;
}): DownloadRequestDTO => ({
  phone: normalizePhone(args.phone),
  city: args.city,
  // Enum values at runtime are exactly these string literals — the cast is safe.
  format: args.format as unknown as EnumDownloadRequestDTOFormat,
  sourcePage: args.sourcePage ?? window.location.pathname,
  requestedData: args.requestedData,
  referrer: document.referrer || undefined,
  deviceType: detectDeviceType() as unknown as EnumDownloadRequestDTODeviceType,
});
