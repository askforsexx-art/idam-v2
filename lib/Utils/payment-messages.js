var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var payment_messages_exports = {};
__export(payment_messages_exports, {
  MONEY_OFFSET: () => MONEY_OFFSET,
  ReminderFrequency: () => ReminderFrequency,
  ReminderStatus: () => ReminderStatus,
  SplitPaymentStatus: () => SplitPaymentStatus,
  buildPaymentReminder: () => buildPaymentReminder,
  buildSplitPayment: () => buildSplitPayment,
  buildSplitPaymentUpdate: () => buildSplitPaymentUpdate,
  money: () => money,
  readMoney: () => readMoney,
  readPaymentReminder: () => readPaymentReminder,
  readSplitPayment: () => readSplitPayment
});
module.exports = __toCommonJS(payment_messages_exports);
const SplitPaymentStatus = Object.freeze({ PENDING: 0, PAID: 1 });
const ReminderFrequency = Object.freeze({
  REMINDER_FREQUENCY_UNKNOWN: 0,
  WEEKLY: 1,
  BI_WEEKLY: 2,
  MONTHLY: 3,
  QUARTERLY: 4
});
const ReminderStatus = Object.freeze({
  REMINDER_STATUS_UNKNOWN: 0,
  ACTIVE: 1,
  CANCELLED_BY_CREATOR: 2,
  STOPPED_BY_RECEIVER: 3,
  EXPIRED: 4,
  PAID: 5
});
const MONEY_OFFSET = 1e3;
const drop = (object) => {
  for (const key of Object.keys(object)) {
    if (object[key] === void 0 || object[key] === null) {
      delete object[key];
    }
  }
  return object;
};
const money = (amount, currencyCode, offset = MONEY_OFFSET) => {
  const value = Number(amount);
  if (!Number.isFinite(value) || value < 0) {
    throw new TypeError("money needs a non-negative amount");
  }
  if (typeof currencyCode !== "string" || currencyCode.length !== 3) {
    throw new TypeError("money needs a three letter currency code, like IDR or USD");
  }
  if (!Number.isInteger(offset) || offset <= 0) {
    throw new TypeError("money offset must be a positive integer");
  }
  return { value: Math.round(value * offset), offset, currencyCode: currencyCode.toUpperCase() };
};
const readMoney = (value) => {
  if (!value?.offset) {
    return void 0;
  }
  return {
    amount: Number(value.value) / Number(value.offset),
    currencyCode: value.currencyCode
  };
};
const buildSplitPayment = ({ splitId, total, currency, description, requesterJid, participants = [], createdAt } = {}) => {
  if (!splitId) {
    throw new TypeError("buildSplitPayment needs a splitId, the update message is keyed on it");
  }
  if (!participants.length) {
    throw new TypeError("buildSplitPayment needs at least one participant");
  }
  return drop({
    splitId: String(splitId),
    totalAmount: total === void 0 ? void 0 : money(total, currency),
    description,
    requesterJid,
    participants: participants.map((participant, index) => {
      if (!participant?.jid) {
        throw new TypeError(`participant ${index} needs a jid`);
      }
      return drop({
        jid: participant.jid,
        amount: participant.amount === void 0 ? void 0 : money(participant.amount, participant.currency ?? currency),
        status: participant.status ?? SplitPaymentStatus.PENDING
      });
    }),
    createdAtMs: createdAt === void 0 ? Date.now() : Number(createdAt)
  });
};
const buildSplitPaymentUpdate = ({ splitId, participantJid } = {}) => {
  if (!splitId || !participantJid) {
    throw new TypeError("buildSplitPaymentUpdate needs both splitId and participantJid");
  }
  return { splitId: String(splitId), participantJid };
};
const buildPaymentReminder = ({
  reminderId,
  instanceId,
  description,
  frequency = ReminderFrequency.MONTHLY,
  status = ReminderStatus.ACTIVE,
  amount,
  currency,
  payeeVpa,
  payeeJid,
  payerJid
} = {}) => {
  if (!reminderId) {
    throw new TypeError("buildPaymentReminder needs a reminderId");
  }
  return drop({
    reminderId: String(reminderId),
    instanceId: instanceId === void 0 ? void 0 : String(instanceId),
    description,
    frequency,
    status,
    amount: amount === void 0 ? void 0 : money(amount, currency),
    payeeVpa,
    payeeJid,
    payerJid
  });
};
const readSplitPayment = (msg) => {
  const message = msg?.message ?? msg;
  const split = message?.splitPaymentMessage;
  if (!split) {
    return null;
  }
  return drop({
    splitId: split.splitId,
    total: readMoney(split.totalAmount),
    description: split.description,
    requesterJid: split.requesterJid,
    createdAtMs: split.createdAtMs === void 0 ? void 0 : Number(split.createdAtMs),
    participants: (split.participants ?? []).map((participant) => drop({
      jid: participant.jid,
      amount: readMoney(participant.amount),
      status: participant.status
    }))
  });
};
const readPaymentReminder = (msg) => {
  const message = msg?.message ?? msg;
  const reminder = message?.paymentReminderMessage;
  if (!reminder) {
    return null;
  }
  return drop({
    reminderId: reminder.reminderId,
    instanceId: reminder.instanceId,
    description: reminder.description,
    frequency: reminder.frequency,
    status: reminder.status,
    amount: readMoney(reminder.amount),
    payeeVpa: reminder.payeeVpa,
    payeeJid: reminder.payeeJid,
    payerJid: reminder.payerJid
  });
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  MONEY_OFFSET,
  ReminderFrequency,
  ReminderStatus,
  SplitPaymentStatus,
  buildPaymentReminder,
  buildSplitPayment,
  buildSplitPaymentUpdate,
  money,
  readMoney,
  readPaymentReminder,
  readSplitPayment
});
