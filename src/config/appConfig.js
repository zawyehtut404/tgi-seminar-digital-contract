export const APP_NAME = 'TGI Digital Contract';
export const DEFAULT_SEMINAR = { year: '2027', intake: 'July', title: 'July Intake Seminar', date: '' };
// Coordinates approved by the user. PDF-lib origin is bottom-left; pageIndex -1 = final page.
export const PDF_FIELDS = {
  pageIndex: -1,
  signature: { x: 400, y: 166, width: 120, height: 42 },
  name: { x: 400, y: 146, size: 11 },
  nrc: { x: 400, y: 126, size: 11 },
  phone: { x: 400, y: 106, size: 11 },
};
export const TEMPLATE_URL = '/templates/TGI_Original_Contract.pdf';
export const DEFAULT_FONT_URL = '/fonts/NotoSansMyanmar-Regular.ttf';
export const FONT_STORAGE_KEY = 'tgi_pdf_font_url';
export const FONT_OPTIONS = [
  { label: 'Noto Sans Myanmar', value: '/fonts/NotoSansMyanmar-Regular.ttf' },
  { label: 'Pyidaungsu', value: '/fonts/Pyidaungsu-Regular.ttf' },
  { label: 'MMUnicode', value: '/fonts/AJ 02.ttf' },
  { label: 'Myanmar Text', value: '/fonts/MyanmarText.ttf' },
  { label: 'Custom Font (path ကို ကိုယ်တိုင်ထည့်ရန်)', value: 'custom' },
];
export const SEMINAR_STORAGE_KEY = 'tgi_seminar_settings';
