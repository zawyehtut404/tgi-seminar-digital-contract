import { z } from 'zod';
export const normalizeMyanmarDigits = (s) => String(s).replace(/[၀-၉]/g, d => String('၀၁၂၃၄၅၆၇၈၉'.indexOf(d)));
const normalizedPhone = s => normalizeMyanmarDigits(s).replace(/[^0-9]/g, '');
const normalizedNrc = s => normalizeMyanmarDigits(s).replace(/[\s]/g, '');
export const studentSchema = z.object({
  fullName: z.string().trim().min(2, 'အမည်ဖြည့်ပါ။').max(100, 'အမည် အလွန်ရှည်နေပါသည်။'),
  nrc: z.string().trim().min(8, 'မှတ်ပုံတင်နံပါတ်ဖြည့်ပါ။').max(40, 'မှတ်ပုံတင်နံပါတ်ကို ပြန်စစ်ပါ။').refine(v => {
    const x = normalizedNrc(v);
    // Accept Myanmar/English text, digits and punctuation including slash and parentheses.
    return /^[0-9\p{L}\p{M}\p{N}()\/.-]+$/u.test(x) && x.includes('/') && /[0-9]{4,}/.test(x);
  }, 'မြန်မာ/English ဂဏန်း၊ စာလုံး၊ / နှင့် ( ) ပါဝင်သော NRC ကို မှန်ကန်စွာဖြည့်ပါ။'),
  phone: z.string().trim().refine(v => /^09[0-9]{7,9}$/.test(normalizedPhone(v)), '09 ဖြင့်စသော ဖုန်းနံပါတ်ကို မြန်မာ/English ဂဏန်းဖြင့် မှန်ကန်စွာဖြည့်ပါ။')
});
// Keep the user's digit style (Myanmar or English) in the form and PDF; remove only spaces and common separators.
export function formatPhone(v) { return String(v).replace(/[\s-]/g, '').replace(/[^0-9၀-၉]/g, '').slice(0, 11); }
