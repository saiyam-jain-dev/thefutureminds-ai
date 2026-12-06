"use client";

import {
  AlertCircle,
  Building2,
  CreditCard,
  Lock,
  QrCode,
  ShieldCheck,
  Smartphone,
  X,
} from "lucide-react";
import { useState } from "react";
import type { GatewayProvider, PaymentMethod } from "@/lib/store";

export interface CreatedOrderPayload {
  orderId: string;
  txnToken: string;
  gateway: GatewayProvider;
  keyId: string;
  amountPaise: number;
  amountRupees: number;
  discountRupees?: number;
  couponCode?: string;
  currency: "INR";
  mentorName: string;
  serviceTitle: string;
}

export interface VerifiedGatewayResult {
  orderId: string;
  paymentId: string;
  signature: string;
  gateway: GatewayProvider;
  method: PaymentMethod;
  paymentDetail: string;
}

const BANKS = [
  "HDFC Bank",
  "ICICI Bank",
  "State Bank of India",
  "Axis Bank",
  "Kotak Mahindra Bank",
  "YES Bank",
  "Punjab National Bank",
  "IDFC First Bank",
];

function detectCardBrand(num: string): string {
  const clean = num.replace(/\D/g, "");
  if (clean.startsWith("4")) return "Visa";
  if (/^(5[1-5]|2[2-7])/.test(clean)) return "Mastercard";
  if (/^(60|6521|6522|81|82)/.test(clean)) return "RuPay";
  if (/^3[47]/.test(clean)) return "Amex";
  return "Card";
}

function passesLuhn(num: string): boolean {
  const digits = num.replace(/\D/g, "");
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = digits.charCodeAt(i) - 48;
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0;
}

function formatCardInput(val: string): string {
  return val
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(.{4})/g, "$1 ")
    .trim();
}

export function PaymentGatewayModal({
  order,
  userEmail,
  onClose,
  onSuccess,
}: {
  order: CreatedOrderPayload;
  userEmail: string;
  onClose: () => void;
  onSuccess: (result: VerifiedGatewayResult) => Promise<void>;
}) {
  const [method, setMethod] = useState<PaymentMethod>("UPI");
  const [stage, setStage] = useState<"input" | "upi-wait" | "card-3ds" | "bank-acs" | "processing">("input");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [upiId, setUpiId] = useState("learner@okaxis");
  const [upiApp, setUpiApp] = useState("Paytm UPI");

  const [cardNumber, setCardNumber] = useState("4111 1111 1111 1111");
  const [cardExpiry, setCardExpiry] = useState("12/28");
  const [cardCvv, setCardCvv] = useState("123");
  const [cardHolder, setCardHolder] = useState("ALEX SHARMA");
  const [otp, setOtp] = useState("123456");

  const [selectedBank, setSelectedBank] = useState("HDFC Bank");

  const isPaytm = order.gateway === "paytm";
  const headerBg = isPaytm ? "bg-[#002970]" : "bg-indigo-950";
  const accentBtn = isPaytm
    ? "bg-[#00BAF2] hover:bg-[#009fd1] text-[#002970]"
    : "bg-indigo-600 hover:bg-indigo-700 text-white";

  const cardLuhnOk = passesLuhn(cardNumber);

  const dispatchWebhook = async (
    outcome: "success" | "failed",
    chosenMethod: PaymentMethod,
    detail: string,
    extra?: { vpa?: string; cardNumber?: string }
  ) => {
    setErrorMsg(null);
    setStage("processing");
    try {
      const res = await fetch("/api/payments/webhook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: order.orderId,
          outcome,
          method: chosenMethod,
          paymentDetail: detail,
          ...extra,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || "Payment failed. Try another method.");
        setStage("input");
        return;
      }
      await onSuccess({
        orderId: data.orderId,
        paymentId: data.paymentId,
        signature: data.signature,
        gateway: data.gateway,
        method: data.method,
        paymentDetail: data.paymentDetail,
      });
    } catch {
      setErrorMsg("Network error reaching payment webhook.");
      setStage("input");
    }
  };

  const handleUpiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[a-zA-Z0-9._-]{2,128}@[a-zA-Z0-9]{2,64}$/.test(upiId.trim())) {
      setErrorMsg("Enter a valid UPI ID (e.g. name@okaxis or mobile@paytm).");
      return;
    }
    setErrorMsg(null);
    setStage("upi-wait");
  };

  const handleCardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardLuhnOk) {
      setErrorMsg("Card number failed Luhn Mod-10 checksum verification.");
      return;
    }
    if (!/^\d{2}\/\d{2}$/.test(cardExpiry.trim()) || cardCvv.trim().length < 3) {
      setErrorMsg("Enter valid MM/YY expiry and CVV.");
      return;
    }
    setErrorMsg(null);
    setStage("card-3ds");
  };

  const handleBankProceed = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStage("bank-acs");
  };

  return (
    <div className="fixed inset-0 z-[120] bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200">
        <div className={`${headerBg} text-white px-5 py-4 flex items-center justify-between`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 text-white font-black text-xs flex items-center justify-center">
              TFM
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="font-bold text-sm">TheFutureMinds.ai</p>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-white/15 px-2 py-0.5 rounded">
                  {isPaytm ? "Paytm Checkout" : "Razorpay Checkout"}
                </span>
              </div>
              <p className="text-[11px] text-white/75 truncate max-w-[260px]">
                {order.serviceTitle} · {order.mentorName}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-lg font-black leading-none">₹{order.amountRupees}.00</p>
              {order.discountRupees ? (
                <p className="text-[10px] text-emerald-300 font-semibold">
                  Saved ₹{order.discountRupees} ({order.couponCode})
                </p>
              ) : (
                <p className="text-[10px] text-white/70 font-mono mt-0.5">{order.orderId.slice(0, 14)}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close payment gateway"
              className="p-1.5 rounded-lg hover:bg-white/15 text-white/80 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="bg-slate-50 border-b border-slate-200 px-5 py-2 flex items-center justify-between text-[11px] text-slate-500">
          <span className="flex items-center gap-1.5">
            <Lock className="w-3 h-3 text-emerald-600" />
            256-bit TLS · Key: <span className="font-mono">{order.keyId}</span>
          </span>
          <span className="truncate max-w-[180px]">{userEmail}</span>
        </div>

        <div className="p-5">
          {errorMsg && (
            <div className="mb-4 rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-none" />
              <span>{errorMsg}</span>
            </div>
          )}

          {stage === "processing" && (
            <div className="py-12 text-center space-y-3">
              <div className="w-10 h-10 border-4 border-slate-200 border-t-indigo-600 rounded-full animate-spin mx-auto" />
              <p className="text-sm font-bold text-slate-900">
                Capturing payment &amp; verifying HMAC-SHA256 signature...
              </p>
              <p className="text-xs text-slate-500 font-mono">{order.orderId}</p>
            </div>
          )}

          {stage === "upi-wait" && (
            <div className="py-6 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                <Smartphone className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-950">
                  Approve Collect Request in {upiApp}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Request sent to <span className="font-mono font-bold text-slate-800">{upiId}</span>{" "}
                  for <span className="font-bold">₹{order.amountRupees}.00</span>
                </p>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => dispatchWebhook("failed", "UPI", `${upiApp} (${upiId}) rejected`)}
                  className="flex-1 rounded-xl border border-red-200 text-red-600 font-semibold py-2.5 text-xs hover:bg-red-50"
                >
                  Simulate Decline
                </button>
                <button
                  type="button"
                  onClick={() =>
                    dispatchWebhook("success", "UPI", `${upiApp} (${upiId})`, { vpa: upiId })
                  }
                  className={`flex-1 rounded-xl font-bold py-2.5 text-xs ${accentBtn}`}
                >
                  Approve on UPI App
                </button>
              </div>
            </div>
          )}

          {stage === "card-3ds" && (
            <div className="py-4 space-y-4">
              <div className="rounded-xl bg-blue-50 border border-blue-200 p-3 flex items-center justify-between">
                <span className="text-xs font-bold text-blue-900">
                  3D Secure OTP Verification ({detectCardBrand(cardNumber)})
                </span>
                <span className="text-[11px] font-mono text-blue-700">
                  •••• {cardNumber.replace(/\D/g, "").slice(-4)}
                </span>
              </div>
              <p className="text-xs text-slate-600">
                Enter the 6-digit OTP sent to your bank-registered mobile (Test OTP:{" "}
                <span className="font-mono font-bold">123456</span>):
              </p>
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                maxLength={6}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-center text-base font-mono tracking-[0.4em] outline-none focus:border-blue-600"
              />
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() =>
                    dispatchWebhook(
                      "failed",
                      "CARD",
                      `${detectCardBrand(cardNumber)} •••• ${cardNumber.slice(-4)}`
                    )
                  }
                  className="flex-1 rounded-xl border border-red-200 text-red-600 font-semibold py-2.5 text-xs hover:bg-red-50"
                >
                  Simulate Bank Failure
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (otp.trim() !== "123456") {
                      setErrorMsg("Use test OTP 123456 or simulate failure.");
                      return;
                    }
                    dispatchWebhook(
                      "success",
                      "CARD",
                      `${detectCardBrand(cardNumber)} ending ${cardNumber.replace(/\D/g, "").slice(-4)}`,
                      { cardNumber }
                    );
                  }}
                  className={`flex-1 rounded-xl font-bold py-2.5 text-xs ${accentBtn}`}
                >
                  Submit OTP &amp; Pay ₹{order.amountRupees}
                </button>
              </div>
            </div>
          )}

          {stage === "bank-acs" && (
            <div className="py-4 space-y-4">
              <div className="rounded-xl bg-slate-900 text-white p-4 flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-slate-400">
                    Simulated Bank ACS Page
                  </p>
                  <p className="font-bold text-sm">{selectedBank} NetBanking</p>
                </div>
                <span className="font-black text-base">₹{order.amountRupees}.00</span>
              </div>
              <p className="text-xs text-slate-600">
                Choose simulated bank response for {selectedBank} (Merchant: TheFutureMinds.ai):
              </p>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() =>
                    dispatchWebhook("failed", "NETBANKING", `${selectedBank} (User Cancelled)`)
                  }
                  className="flex-1 rounded-xl border border-red-200 text-red-600 font-semibold py-2.5 text-xs hover:bg-red-50"
                >
                  Failure
                </button>
                <button
                  type="button"
                  onClick={() => dispatchWebhook("success", "NETBANKING", selectedBank)}
                  className="flex-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 text-xs"
                >
                  Success (Authorize)
                </button>
              </div>
            </div>
          )}

          {stage === "input" && (
            <>
              <div className="grid grid-cols-3 gap-2 mb-5">
                {[
                  { id: "UPI" as PaymentMethod, label: "UPI / QR", icon: QrCode },
                  { id: "CARD" as PaymentMethod, label: "Cards", icon: CreditCard },
                  { id: "NETBANKING" as PaymentMethod, label: "NetBanking", icon: Building2 },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = method === tab.id;
                  return (
                    <button
                      type="button"
                      key={tab.id}
                      onClick={() => {
                        setMethod(tab.id);
                        setErrorMsg(null);
                      }}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold transition-all ${
                        active
                          ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {method === "UPI" && (
                <form onSubmit={handleUpiSubmit} className="space-y-4">
                  <div className="rounded-xl border border-slate-200 p-4 flex items-center gap-4 bg-slate-50/70">
                    <div className="w-20 h-20 bg-white border border-slate-200 rounded-xl p-1.5 flex items-center justify-center flex-none">
                      <svg viewBox="0 0 36 36" className="w-full h-full text-slate-900">
                        <rect x="2" y="2" width="10" height="10" fill="currentColor" />
                        <rect x="4" y="4" width="6" height="6" fill="white" />
                        <rect x="5" y="5" width="4" height="4" fill="currentColor" />
                        <rect x="24" y="2" width="10" height="10" fill="currentColor" />
                        <rect x="26" y="4" width="6" height="6" fill="white" />
                        <rect x="27" y="5" width="4" height="4" fill="currentColor" />
                        <rect x="2" y="24" width="10" height="10" fill="currentColor" />
                        <rect x="4" y="26" width="6" height="6" fill="white" />
                        <rect x="5" y="27" width="4" height="4" fill="currentColor" />
                        <rect x="15" y="6" width="4" height="4" fill="currentColor" />
                        <rect x="15" y="15" width="6" height="6" fill="currentColor" />
                        <rect x="24" y="16" width="5" height="4" fill="currentColor" />
                        <rect x="15" y="26" width="5" height="6" fill="currentColor" />
                        <rect x="25" y="25" width="7" height="7" fill="currentColor" />
                      </svg>
                    </div>
                    <div className="text-xs space-y-1">
                      <p className="font-bold text-slate-900">Scan with any UPI App</p>
                      <p className="text-slate-500">
                        Instant confirmation via Paytm, GPay, PhonePe, or BHIM
                      </p>
                      <button
                        type="button"
                        onClick={() => dispatchWebhook("success", "UPI", "UPI QR Scan")}
                        className="text-[11px] font-bold text-indigo-600 hover:underline"
                      >
                        Simulate Instant QR Scan Success →
                      </button>
                    </div>
                  </div>

                  <div>
                    <p className="text-[11px] font-bold text-slate-500 mb-2">Or select UPI app / VPA</p>
                    <div className="grid grid-cols-4 gap-2 mb-3">
                      {["Paytm UPI", "Google Pay", "PhonePe", "BHIM"].map((appName) => (
                        <button
                          type="button"
                          key={appName}
                          onClick={() => setUpiApp(appName)}
                          className={`py-2 px-1 rounded-lg border text-[11px] font-bold ${
                            upiApp === appName
                              ? "border-blue-600 bg-blue-50 text-blue-700"
                              : "border-slate-200 text-slate-700"
                          }`}
                        >
                          {appName.replace(" UPI", "")}
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      required
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="username@okaxis or mobile@paytm"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600"
                    />
                  </div>

                  <button
                    type="submit"
                    className={`w-full rounded-xl font-bold py-3 text-sm transition-colors ${accentBtn}`}
                  >
                    Verify &amp; Pay ₹{order.amountRupees}.00
                  </button>
                </form>
              )}

              {method === "CARD" && (
                <form onSubmit={handleCardSubmit} className="space-y-3">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-slate-500">
                      Network:{" "}
                      <span className="font-bold text-slate-900">{detectCardBrand(cardNumber)}</span>{" "}
                      <span className={cardLuhnOk ? "text-emerald-600 font-bold" : "text-red-500 font-bold"}>
                        ({cardLuhnOk ? "Luhn OK" : "Invalid Luhn"})
                      </span>
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setCardNumber("4111 1111 1111 1111")}
                        className="text-blue-600 font-semibold hover:underline"
                      >
                        Test Visa
                      </button>
                      <button
                        type="button"
                        onClick={() => setCardNumber("6521 5000 1234 5672")}
                        className="text-indigo-600 font-semibold hover:underline"
                      >
                        Test RuPay
                      </button>
                    </div>
                  </div>
                  <input
                    type="text"
                    required
                    value={cardNumber}
                    onChange={(e) => setCardNumber(formatCardInput(e.target.value))}
                    placeholder="Card Number"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-mono outline-none focus:border-blue-600"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      placeholder="MM / YY"
                      maxLength={5}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-mono outline-none focus:border-blue-600"
                    />
                    <input
                      type="password"
                      required
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      placeholder="CVV"
                      maxLength={4}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-mono outline-none focus:border-blue-600"
                    />
                  </div>
                  <input
                    type="text"
                    required
                    value={cardHolder}
                    onChange={(e) => setCardHolder(e.target.value)}
                    placeholder="Cardholder Name"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600"
                  />
                  <button
                    type="submit"
                    className={`w-full rounded-xl font-bold py-3 text-sm transition-colors ${accentBtn}`}
                  >
                    Pay ₹{order.amountRupees}.00
                  </button>
                </form>
              )}

              {method === "NETBANKING" && (
                <form onSubmit={handleBankProceed} className="space-y-4">
                  <div className="grid grid-cols-2 gap-2">
                    {BANKS.slice(0, 6).map((b) => (
                      <button
                        type="button"
                        key={b}
                        onClick={() => setSelectedBank(b)}
                        className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors ${
                          selectedBank === b
                            ? "border-blue-600 bg-blue-50 text-blue-700"
                            : "border-slate-200 text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                  <select
                    value={selectedBank}
                    onChange={(e) => setSelectedBank(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600"
                  >
                    {BANKS.map((b) => (
                      <option key={b}>{b}</option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className={`w-full rounded-xl font-bold py-3 text-sm transition-colors ${accentBtn}`}
                  >
                    Proceed to {selectedBank}
                  </button>
                </form>
              )}

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-center gap-1.5 text-[10px] text-slate-400">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                Secured Payment Gateway · Luhn Mod-10, UPI VPA &amp; HMAC-SHA256 Verified
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
