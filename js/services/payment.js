// Regras puras do checkout: máscaras, validações, bandeira e parcelas.
// Nada aqui guarda ou envia dados. Os dados do cartão só existem no formulário até o envio;
// na integração real eles devem ir direto para os campos hospedados/tokenização do provedor.

export const digits = (value = "") => String(value).replace(/\D/g, "");

/** Parcelamento demonstrativo: ajuste aqui quando o provedor e as condições forem definidos. */
export const INSTALLMENTS = { max: 6, minCents: 5000 };

function mask(value, pattern) {
  const d = digits(value);
  let out = "",
    i = 0;
  for (const ch of pattern) {
    if (i >= d.length) break;
    out += ch === "9" ? d[i++] : ch;
  }
  return out;
}
export const masks = {
  cpf: (v) => mask(v, "999.999.999-99"),
  phone: (v) => (digits(v).length > 10 ? mask(v, "(99) 99999-9999") : mask(v, "(99) 9999-9999")),
  cep: (v) => mask(v, "99999-999"),
  expiry: (v) => mask(v, "99/99"),
  cvc: (v) => digits(v).slice(0, 4),
  card(v) {
    const d = digits(v).slice(0, 19);
    // Amex: 4-6-5; demais: grupos de 4
    if (cardBrand(d)?.id === "amex") return mask(d, "9999 999999 99999");
    return d.replace(/(\d{4})(?=\d)/g, "$1 ");
  },
};

const brands = [
  { id: "amex", label: "American Express", test: /^3[47]/, lengths: [15], cvc: 4 },
  { id: "elo", label: "Elo", test: /^(4011(78|79)|43(1274|8935)|45(1416|7393|763(1|2))|50(4175|6699|67[0-7][0-9]|9000)|627780|63(6297|6368)|650(03([^4])|04([0-9])|05(0|1)|4(0[5-9]|3[0-9]|8[5-9]|9[0-9])|5([0-2][0-9]|3[0-8]))|6516(5[2-9]|[6-7][0-9])|6550([0-1][0-9]|2[1-9]|[3-4][0-9]|5[0-8]))/, lengths: [16], cvc: 3 },
  { id: "hipercard", label: "Hipercard", test: /^(606282|3841)/, lengths: [13, 16, 19], cvc: 3 },
  { id: "visa", label: "Visa", test: /^4/, lengths: [13, 16, 19], cvc: 3 },
  { id: "mastercard", label: "Mastercard", test: /^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/, lengths: [16], cvc: 3 },
  { id: "diners", label: "Diners Club", test: /^3(0[0-5]|[68])/, lengths: [14, 16], cvc: 3 },
];
export function cardBrand(value) {
  const d = digits(value);
  return d ? brands.find((b) => b.test.test(d)) || null : null;
}

export function luhn(value) {
  const d = digits(value);
  if (d.length < 12) return false;
  let sum = 0;
  for (let i = 0; i < d.length; i++) {
    let n = Number(d[d.length - 1 - i]);
    if (i % 2) n = n * 2 > 9 ? n * 2 - 9 : n * 2;
    sum += n;
  }
  return sum % 10 === 0;
}

export function validCPF(value) {
  const d = digits(value);
  if (d.length !== 11 || /^(\d)\1+$/.test(d)) return false;
  const check = (len) => {
    let sum = 0;
    for (let i = 0; i < len; i++) sum += Number(d[i]) * (len + 1 - i);
    const r = (sum * 10) % 11;
    return (r === 10 ? 0 : r) === Number(d[len]);
  };
  return check(9) && check(10);
}

export function validExpiry(value, now = new Date()) {
  const [mm, yy] = String(value).split("/");
  const month = Number(mm),
    year = 2000 + Number(yy);
  if (!/^\d{2}\/\d{2}$/.test(value) || month < 1 || month > 12) return false;
  return new Date(year, month, 1) > new Date(now.getFullYear(), now.getMonth(), 1);
}

export const UF = "AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO".split(" ");

/** Valida o formulário inteiro. Retorna { campo: mensagem } apenas com os erros. */
export function validateCheckout(f, now = new Date()) {
  const errors = {};
  const need = (key, message) => {
    if (!String(f[key] ?? "").trim()) errors[key] = message;
  };
  need("name", "Informe seu nome completo.");
  if (!errors.name && String(f.name).trim().split(/\s+/).length < 2) errors.name = "Informe nome e sobrenome.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(f.email || "").trim())) errors.email = "Informe um e-mail válido.";
  if (!validCPF(f.cpf)) errors.cpf = "CPF inválido.";
  if (![10, 11].includes(digits(f.phone).length)) errors.phone = "Telefone com DDD.";
  if (digits(f.cep).length !== 8) errors.cep = "CEP com 8 dígitos.";
  need("street", "Informe o endereço.");
  need("number", "Informe o número.");
  need("district", "Informe o bairro.");
  need("city", "Informe a cidade.");
  if (!UF.includes(f.state)) errors.state = "Selecione o estado.";
  if (!["card", "pix", "boleto"].includes(f.method)) errors.method = "Escolha a forma de pagamento.";
  if (f.method === "card") {
    const brand = cardBrand(f.cardNumber);
    const len = digits(f.cardNumber).length;
    if (!luhn(f.cardNumber) || (brand && !brand.lengths.includes(len))) errors.cardNumber = "Número de cartão inválido.";
    if (String(f.cardName || "").trim().length < 3) errors.cardName = "Nome como está no cartão.";
    if (!validExpiry(f.cardExpiry, now)) errors.cardExpiry = "Validade inválida.";
    if (digits(f.cardCvc).length !== (brand?.cvc || 3)) errors.cardCvc = "Código inválido.";
    if (!Number(f.installments)) errors.installments = "Escolha o parcelamento.";
  }
  return errors;
}

/** Opções de parcelamento sem juros para o total em centavos. */
export function installmentOptions(totalCents, { max, minCents } = INSTALLMENTS) {
  const count = Math.max(1, Math.min(max, Math.floor(totalCents / minCents)));
  return Array.from({ length: count }, (_, i) => ({
    times: i + 1,
    each: Math.ceil(totalCents / (i + 1)),
  }));
}
