const CNIC_RE = /^[0-9]{5}-[0-9]{7}-[0-9]$/;
const IBAN_RE = /^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$/;

export function formatCnicInput(raw) {
  const digits = String(raw || "")
    .replace(/\D/g, "")
    .slice(0, 13);
  if (digits.length <= 5) return digits;
  if (digits.length <= 12) return `${digits.slice(0, 5)}-${digits.slice(5)}`;
  return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`;
}

export function validateKycIdentityStep(form) {
  const errors = {};
  if (!CNIC_RE.test(String(form.cnicNumber || "").trim())) {
    errors.cnicNumber = "Use exact CNIC format: 42101-1234567-1.";
  }
  const expiry = form.cnicExpiryDate ? new Date(form.cnicExpiryDate) : null;
  if (!expiry || Number.isNaN(expiry.getTime()) || expiry <= new Date()) {
    errors.cnicExpiryDate = "CNIC expiry date must be in the future.";
  }
  if (!form.cnicFrontObjectKey) {
    errors.cnicFrontObjectKey = "Upload front side of your CNIC.";
  }
  if (!form.cnicBackObjectKey) {
    errors.cnicBackObjectKey = "Upload back side of your CNIC.";
  }
  return errors;
}

export function validateKycBankStep(bank) {
  const errors = {};
  if (String(bank.bankName || "").trim().length < 2) {
    errors.bankName = "Enter your bank name (e.g., Meezan Bank).";
  }
  if (String(bank.accountTitle || "").trim().length < 2) {
    errors.accountTitle = "Enter the account holder title.";
  }
  const cleanIban = String(bank.iban || "")
    .replace(/\s+/g, "")
    .toUpperCase();
  if (!IBAN_RE.test(cleanIban)) {
    errors.iban = "Enter a valid IBAN (e.g., PK36MEZN0001234567890102).";
  }
  return errors;
};