import { PDFDocument } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';

import {
  PDF_FIELDS,
  DEFAULT_FONT_URL,
  FONT_STORAGE_KEY,
} from '../config/appConfig';

import { drawMyanmarText } from '../utils/myanmarPdfText';


export async function generateSignedPdf({
  templateBytes,
  student,
  signatureDataUrl,
  contractId,
  fieldMap = PDF_FIELDS,
  fontUrl = localStorage.getItem(FONT_STORAGE_KEY) || DEFAULT_FONT_URL,
}) {
  const pdfDoc = await PDFDocument.load(templateBytes);

  pdfDoc.registerFontkit(fontkit);

  const pages = pdfDoc.getPages();

  if (!pages.length) {
    throw new Error('PDF Template မှာ စာမျက်နှာမရှိပါ။');
  }

  // -1 means the last page
  const pageIndex =
    fieldMap.pageIndex === -1
      ? pages.length - 1
      : fieldMap.pageIndex;

  if (
    !Number.isInteger(pageIndex) ||
    pageIndex < 0 ||
    pageIndex >= pages.length
  ) {
    throw new Error(
      `Template မှာ ${pages.length} မျက်နှာရှိပါတယ်။ Mapping page index (${fieldMap.pageIndex}) မမှန်ပါ။`
    );
  }

  const page = pages[pageIndex];

  const { width: pageWidth, height: pageHeight } = page.getSize();

  const checkField = (field, label) => {
    if (
      !field ||
      !Number.isFinite(field.x) ||
      !Number.isFinite(field.y)
    ) {
      throw new Error(
        `${label} field mapping (x/y) မသတ်မှတ်ထားပါ။`
      );
    }

    if (
      field.x < 0 ||
      field.y < 0 ||
      field.x > pageWidth ||
      field.y > pageHeight
    ) {
      throw new Error(
        `${label} mapping က Page ${pageIndex + 1} အပြင်ဘက်ရောက်နေပါတယ်။`
      );
    }
  };

  checkField(fieldMap.signature, 'Signature');
  checkField(fieldMap.name, 'Name');
  checkField(fieldMap.nrc, 'NRC');
  checkField(fieldMap.phone, 'Phone');

  if (fieldMap.contractId) {
    checkField(fieldMap.contractId, 'Contract ID');
  }

  // Load font file (keep existing font settings)
  try {
    const response = await fetch(fontUrl);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const fontBytes = await response.arrayBuffer();

    await pdfDoc.embedFont(fontBytes, {
      subset: true,
    });
  } catch {
    throw new Error(
      'Myanmar font မရှိပါ။ ရွေးထားသော Font file ကို public/fonts ထဲထည့်ပြီး Admin Font Settings မှ path မှန်အောင်ရွေးပါ။'
    );
  }

  // Signature validation
  if (!signatureDataUrl) {
    throw new Error('လက်မှတ်မထိုးရသေးပါ။');
  }

  let signatureImage;

  try {
    const pngBytes = await fetch(signatureDataUrl).then((r) =>
      r.arrayBuffer()
    );

    signatureImage = await pdfDoc.embedPng(pngBytes);
  } catch {
    throw new Error(
      'လက်မှတ်ပုံကို PDF ထဲထည့်၍မရပါ။ ပြန်လည်လက်မှတ်ထိုးပါ။'
    );
  }

  // ================================================
  // SIGNATURE
  // ================================================

  page.drawImage(signatureImage, {
    x: fieldMap.signature.x,
    y: fieldMap.signature.y,
    width: fieldMap.signature.width,
    height: fieldMap.signature.height,
  });


  // ================================================
  // MYANMAR TEXT RENDERING
  // ================================================

  const selectedFontFamily = 'Pyidaungsu';

  // NAME
  await drawMyanmarText(
    page,
    pdfDoc,
    student.fullName,
    {
      x: fieldMap.name.x,
      y: fieldMap.name.y,
      fontSize: fieldMap.name.size || 11,
      fontFamily: selectedFontFamily,
    }
  );

  // NRC
  await drawMyanmarText(
    page,
    pdfDoc,
    student.nrc,
    {
      x: fieldMap.nrc.x,
      y: fieldMap.nrc.y,
      fontSize: fieldMap.nrc.size || 11,
      fontFamily: selectedFontFamily,
    }
  );

  // PHONE
  await drawMyanmarText(
    page,
    pdfDoc,
    student.phone,
    {
      x: fieldMap.phone.x,
      y: fieldMap.phone.y,
      fontSize: fieldMap.phone.size || 11,
      fontFamily: selectedFontFamily,
    }
  );


  // ================================================
  // CONTRACT ID (if configured)
  // ================================================

  if (fieldMap.contractId) {
    await drawMyanmarText(
      page,
      pdfDoc,
      contractId,
      {
        x: fieldMap.contractId.x,
        y: fieldMap.contractId.y,
        fontSize: fieldMap.contractId.size || 10,
        fontFamily: selectedFontFamily,
      }
    );
  }

  return await pdfDoc.save();
}


// ================================================
// DOWNLOAD PDF
// ================================================

export function downloadPdf(bytes, name) {
  const blob = new Blob([bytes], {
    type: 'application/pdf',
  });

  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');

  a.href = url;
  a.download = name;

  a.click();

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1500);
}