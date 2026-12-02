import test from "node:test";
import assert from "node:assert/strict";
import {
  masks,
  cardBrand,
  luhn,
  validCPF,
  validExpiry,
  validateCheckout,
  installmentOptions,
} from "../js/services/payment.js";

const now = new Date(2026, 11, 2);
const valid = {
  name: "Ana Teste",
  email: "ana@exemplo.com",
  cpf: "529.982.247-25",
  phone: "(11) 91234-5678",
  cep: "01310-100",
  street: "Avenida Paulista",
  number: "1000",
  district: "Bela Vista",
  city: "São Paulo",
  state: "SP",
  method: "card",
  cardNumber: "4242 4242 4242 4242",
  cardName: "ANA TESTE",
  cardExpiry: "12/30",
  cardCvc: "123",
  installments: "1",
};

test("masks format Brazilian documents and card numbers", () => {
  assert.equal(masks.cpf("52998224725"), "529.982.247-25");
  assert.equal(masks.phone("11912345678"), "(11) 91234-5678");
  assert.equal(masks.phone("1132345678"), "(11) 3234-5678");
  assert.equal(masks.cep("01310100"), "01310-100");
  assert.equal(masks.card("4242424242424242"), "4242 4242 4242 4242");
  assert.equal(masks.card("378282246310005"), "3782 822463 10005");
  assert.equal(masks.expiry("1230"), "12/30");
});

test("detects card brands and checks Luhn", () => {
  assert.equal(cardBrand("4242")?.id, "visa");
  assert.equal(cardBrand("5555 5555")?.id, "mastercard");
  assert.equal(cardBrand("3782")?.id, "amex");
  assert.equal(cardBrand("636368")?.id, "elo");
  assert.equal(cardBrand("9999"), null);
  assert.ok(luhn("4242 4242 4242 4242"));
  assert.ok(!luhn("4242 4242 4242 4241"));
});

test("validates CPF and card expiry", () => {
  assert.ok(validCPF("529.982.247-25"));
  assert.ok(!validCPF("111.111.111-11"));
  assert.ok(!validCPF("529.982.247-24"));
  assert.ok(validExpiry("01/27", now));
  assert.ok(!validExpiry("11/26", now));
  assert.ok(!validExpiry("13/30", now));
});

test("checkout validation reports only the invalid fields", () => {
  assert.deepEqual(validateCheckout(valid, now), {});
  const errors = validateCheckout({ ...valid, cpf: "123", cardCvc: "12", state: "XX" }, now);
  assert.deepEqual(Object.keys(errors).sort(), ["cardCvc", "cpf", "state"]);
  // Pix e boleto não exigem dados de cartão
  assert.deepEqual(validateCheckout({ ...valid, method: "pix", cardNumber: "" }, now), {});
});

test("installments respect the minimum value per installment", () => {
  assert.equal(installmentOptions(38900).length, 6);
  assert.equal(installmentOptions(19900).length, 3);
  assert.deepEqual(installmentOptions(3000), [{ times: 1, each: 3000 }]);
  assert.equal(installmentOptions(10001)[1].each, 5001);
});
