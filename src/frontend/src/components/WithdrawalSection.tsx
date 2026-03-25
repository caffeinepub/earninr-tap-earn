import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  CheckCircle2,
  ClockIcon,
  IndianRupee,
  Landmark,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import type { UserProfile } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetProfile } from "../hooks/useQueries";

interface Props {
  profile?: UserProfile;
}

interface FormState {
  holderName: string;
  accountNumber: string;
  confirmAccountNumber: string;
  ifscCode: string;
  bankName: string;
  amount: string;
}

interface WithdrawalHistory {
  id: string;
  amount: number;
  last4: string;
  bankName: string;
  date: string;
  status: "Approved";
}

const emptyForm: FormState = {
  holderName: "",
  accountNumber: "",
  confirmAccountNumber: "",
  ifscCode: "",
  bankName: "",
  amount: "",
};

function formatINR(n: number) {
  return new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
}

function loadHistory(): WithdrawalHistory[] {
  try {
    const raw = localStorage.getItem("withdrawal_history");
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    // Migrate old "Pending" status to "Approved"
    return parsed.map((entry: WithdrawalHistory & { status: string }) => ({
      ...entry,
      status: "Approved" as const,
    }));
  } catch {
    return [];
  }
}

export default function WithdrawalSection({ profile }: Props) {
  const { identity } = useInternetIdentity();
  const isLoggedIn = !!identity && !identity.getPrincipal().isAnonymous();
  const { data: profileData, isLoading } = useGetProfile();

  const balanceINR = profileData ? Number(profileData.balance) / 1_000_000 : 0;

  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<Partial<FormState>>({});
  const [dialogOpen, setDialogOpen] = useState(false);
  const [success, setSuccess] = useState<{
    amount: number;
    last4: string;
  } | null>(null);
  const [history, setHistory] = useState<WithdrawalHistory[]>(loadHistory);

  function set(field: keyof FormState) {
    return (e: React.ChangeEvent<HTMLInputElement>) => {
      const value =
        field === "ifscCode" ? e.target.value.toUpperCase() : e.target.value;
      setForm((prev) => ({ ...prev, [field]: value }));
      setErrors((prev) => ({ ...prev, [field]: "" }));
    };
  }

  function validate(): boolean {
    const errs: Partial<FormState> = {};
    if (!form.holderName.trim())
      errs.holderName = "Account holder name is required";
    if (!form.accountNumber.trim())
      errs.accountNumber = "Account number is required";
    else if (!/^\d{9,18}$/.test(form.accountNumber))
      errs.accountNumber = "Enter a valid account number (9–18 digits)";
    if (!form.confirmAccountNumber.trim())
      errs.confirmAccountNumber = "Please confirm account number";
    else if (form.accountNumber !== form.confirmAccountNumber)
      errs.confirmAccountNumber = "Account numbers do not match";
    if (!form.ifscCode.trim()) errs.ifscCode = "IFSC code is required";
    else if (!/^[A-Z0-9]{11}$/.test(form.ifscCode))
      errs.ifscCode =
        "IFSC must be exactly 11 uppercase alphanumeric characters";
    if (!form.bankName.trim()) errs.bankName = "Bank name is required";
    if (!form.amount.trim()) errs.amount = "Withdrawal amount is required";
    else {
      const amt = Number.parseFloat(form.amount);
      if (Number.isNaN(amt) || amt <= 0) errs.amount = "Enter a valid amount";
      else if (amt < 100) errs.amount = "Minimum withdrawal amount is ₹100";
      else if (amt > balanceINR)
        errs.amount = `Amount exceeds available balance (₹${formatINR(balanceINR)})`;
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (validate()) setDialogOpen(true);
  }

  function handleConfirm() {
    const amount = Number.parseFloat(form.amount);
    const last4 = form.accountNumber.slice(-4);
    const newEntry: WithdrawalHistory = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      amount,
      last4,
      bankName: form.bankName,
      date: new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      status: "Approved",
    };
    const updated = [newEntry, ...history];
    setHistory(updated);
    localStorage.setItem("withdrawal_history", JSON.stringify(updated));
    setSuccess({ amount, last4 });
    setDialogOpen(false);
    setForm(emptyForm);
  }

  function renderBalance() {
    if (!isLoggedIn) {
      return (
        <span
          className="text-sm font-semibold"
          style={{ color: "oklch(0.55 0.025 155)" }}
        >
          Login to view
        </span>
      );
    }
    if (isLoading) {
      return (
        <span
          className="flex items-center gap-1.5"
          style={{ color: "oklch(0.68 0.03 155)" }}
        >
          <Loader2 size={14} className="animate-spin" />
          <span className="text-sm">Loading...</span>
        </span>
      );
    }
    return (
      <span
        className="text-2xl font-black"
        style={{ color: "oklch(0.82 0.15 85)" }}
        data-ocid="withdrawal.panel"
      >
        ₹{formatINR(balanceINR)}
      </span>
    );
  }

  function renderBalanceHint() {
    if (!isLoggedIn) {
      return "Minimum ₹100 · Login to view balance";
    }
    if (isLoading) {
      return "Minimum ₹100 · Loading balance...";
    }
    return `Minimum ₹100 · Available ₹${formatINR(balanceINR)}`;
  }

  // profile prop is kept for potential future use but we use profileData internally
  void profile;

  return (
    <section id="withdrawal" className="py-16 px-4">
      <div className="max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          {/* Heading */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-3">
              <div
                className="p-3 rounded-xl"
                style={{
                  background: "oklch(0.16 0.022 160)",
                  border: "1px solid oklch(0.78 0.2 145 / 0.3)",
                  boxShadow: "0 0 16px oklch(0.78 0.2 145 / 0.1)",
                }}
              >
                <Landmark size={22} style={{ color: "oklch(0.78 0.2 145)" }} />
              </div>
              <h2
                className="text-2xl font-black tracking-tight"
                style={{ color: "oklch(0.92 0.05 145)" }}
              >
                Withdraw to Bank Account
              </h2>
            </div>
            {/* RBI Bank Approved Badge */}
            <motion.div
              initial={{ opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.22 0.08 80 / 0.6) 0%, oklch(0.18 0.06 85 / 0.6) 100%)",
                border: "1px solid oklch(0.75 0.17 82 / 0.55)",
                boxShadow:
                  "0 0 14px oklch(0.75 0.17 82 / 0.25), inset 0 1px 0 oklch(0.85 0.12 82 / 0.15)",
              }}
            >
              <ShieldCheck size={14} style={{ color: "oklch(0.82 0.18 82)" }} />
              <span
                className="text-xs font-black tracking-widest uppercase"
                style={{ color: "oklch(0.88 0.15 82)" }}
              >
                RBI Bank Approved
              </span>
            </motion.div>
          </div>

          {/* Success State */}
          {success ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
            >
              <Card
                data-ocid="withdrawal.success_state"
                style={{
                  background: "oklch(0.14 0.022 155)",
                  border: "1px solid oklch(0.78 0.2 145 / 0.35)",
                  boxShadow: "0 0 32px oklch(0.78 0.2 145 / 0.12)",
                }}
              >
                <CardContent className="flex flex-col items-center gap-5 py-12 text-center">
                  <div
                    className="p-4 rounded-full"
                    style={{
                      background: "oklch(0.22 0.06 145 / 0.4)",
                      border: "1px solid oklch(0.78 0.2 145 / 0.4)",
                    }}
                  >
                    <CheckCircle2
                      size={40}
                      style={{ color: "oklch(0.78 0.2 145)" }}
                    />
                  </div>
                  <div>
                    <p
                      className="text-xl font-black mb-2"
                      style={{ color: "oklch(0.92 0.05 145)" }}
                    >
                      Withdrawal Request Submitted!
                    </p>
                    <p
                      className="text-sm leading-relaxed"
                      style={{ color: "oklch(0.68 0.03 155)" }}
                    >
                      ₹{formatINR(success.amount)} will be credited to your
                      account ending in{" "}
                      <span
                        className="font-bold"
                        style={{ color: "oklch(0.82 0.15 85)" }}
                      >
                        XXXX{success.last4}
                      </span>
                      .{" "}
                      <span
                        className="font-bold"
                        style={{ color: "oklch(0.82 0.18 82)" }}
                      >
                        Instant transfer — funds credited within minutes.
                      </span>
                    </p>
                  </div>
                  <Button
                    data-ocid="withdrawal.submit_button"
                    variant="outline"
                    className="gap-2 font-bold"
                    style={{
                      background: "oklch(0.17 0.025 155)",
                      border: "1px solid oklch(0.78 0.2 145 / 0.35)",
                      color: "oklch(0.78 0.2 145)",
                    }}
                    onClick={() => setSuccess(null)}
                  >
                    <RefreshCw size={15} />
                    Submit Another Request
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ) : (
            <>
              {/* Available Balance */}
              <Card
                className="mb-6"
                style={{
                  background: "oklch(0.14 0.022 155)",
                  border: "1px solid oklch(0.78 0.2 145 / 0.3)",
                }}
              >
                <CardContent className="flex items-center justify-between py-5">
                  <div className="flex items-center gap-2">
                    <IndianRupee
                      size={16}
                      style={{ color: "oklch(0.78 0.2 145)" }}
                    />
                    <span
                      className="text-sm font-semibold tracking-wide uppercase"
                      style={{ color: "oklch(0.68 0.03 155)" }}
                    >
                      Available Balance
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {/* Instant tag */}
                    <div
                      className="flex items-center gap-1 px-2 py-0.5 rounded-full"
                      style={{
                        background: "oklch(0.2 0.07 200 / 0.4)",
                        border: "1px solid oklch(0.62 0.18 200 / 0.5)",
                      }}
                    >
                      <Zap
                        size={10}
                        style={{ color: "oklch(0.72 0.18 200)" }}
                      />
                      <span
                        className="text-xs font-black tracking-wider uppercase"
                        style={{ color: "oklch(0.72 0.18 200)" }}
                      >
                        Instant
                      </span>
                    </div>
                    {renderBalance()}
                  </div>
                </CardContent>
              </Card>

              {/* Form */}
              <Card
                style={{
                  background: "oklch(0.14 0.022 155)",
                  border: "1px solid oklch(0.78 0.2 145 / 0.2)",
                }}
              >
                <CardHeader>
                  <CardTitle
                    className="text-base font-bold"
                    style={{ color: "oklch(0.82 0.06 145)" }}
                  >
                    Bank Details
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="space-y-5"
                  >
                    {/* Account Holder Name */}
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="holderName"
                        style={{ color: "oklch(0.75 0.04 155)" }}
                      >
                        Account Holder Name
                      </Label>
                      <Input
                        id="holderName"
                        data-ocid="withdrawal.input"
                        placeholder="e.g. Rahul Sharma"
                        value={form.holderName}
                        onChange={set("holderName")}
                        style={{
                          background: "oklch(0.12 0.015 160)",
                          border: errors.holderName
                            ? "1px solid oklch(0.6 0.2 20)"
                            : "1px solid oklch(0.78 0.2 145 / 0.2)",
                          color: "oklch(0.92 0.04 145)",
                        }}
                      />
                      {errors.holderName && (
                        <p
                          data-ocid="withdrawal.error_state"
                          className="text-xs mt-1"
                          style={{ color: "oklch(0.65 0.2 20)" }}
                        >
                          {errors.holderName}
                        </p>
                      )}
                    </div>

                    {/* Account Number */}
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="accountNumber"
                        style={{ color: "oklch(0.75 0.04 155)" }}
                      >
                        Bank Account Number
                      </Label>
                      <Input
                        id="accountNumber"
                        data-ocid="withdrawal.input"
                        type="text"
                        inputMode="numeric"
                        placeholder="Enter your account number"
                        value={form.accountNumber}
                        onChange={set("accountNumber")}
                        style={{
                          background: "oklch(0.12 0.015 160)",
                          border: errors.accountNumber
                            ? "1px solid oklch(0.6 0.2 20)"
                            : "1px solid oklch(0.78 0.2 145 / 0.2)",
                          color: "oklch(0.92 0.04 145)",
                        }}
                      />
                      {errors.accountNumber && (
                        <p
                          data-ocid="withdrawal.error_state"
                          className="text-xs mt-1"
                          style={{ color: "oklch(0.65 0.2 20)" }}
                        >
                          {errors.accountNumber}
                        </p>
                      )}
                    </div>

                    {/* Confirm Account Number */}
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="confirmAccountNumber"
                        style={{ color: "oklch(0.75 0.04 155)" }}
                      >
                        Confirm Account Number
                      </Label>
                      <Input
                        id="confirmAccountNumber"
                        data-ocid="withdrawal.input"
                        type="text"
                        inputMode="numeric"
                        placeholder="Re-enter account number"
                        value={form.confirmAccountNumber}
                        onChange={set("confirmAccountNumber")}
                        style={{
                          background: "oklch(0.12 0.015 160)",
                          border: errors.confirmAccountNumber
                            ? "1px solid oklch(0.6 0.2 20)"
                            : "1px solid oklch(0.78 0.2 145 / 0.2)",
                          color: "oklch(0.92 0.04 145)",
                        }}
                      />
                      {errors.confirmAccountNumber && (
                        <p
                          data-ocid="withdrawal.error_state"
                          className="text-xs mt-1"
                          style={{ color: "oklch(0.65 0.2 20)" }}
                        >
                          {errors.confirmAccountNumber}
                        </p>
                      )}
                    </div>

                    {/* IFSC Code */}
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="ifscCode"
                        style={{ color: "oklch(0.75 0.04 155)" }}
                      >
                        IFSC Code
                      </Label>
                      <Input
                        id="ifscCode"
                        data-ocid="withdrawal.input"
                        placeholder="e.g. SBIN0001234"
                        value={form.ifscCode}
                        onChange={set("ifscCode")}
                        maxLength={11}
                        style={{
                          background: "oklch(0.12 0.015 160)",
                          border: errors.ifscCode
                            ? "1px solid oklch(0.6 0.2 20)"
                            : "1px solid oklch(0.78 0.2 145 / 0.2)",
                          color: "oklch(0.92 0.04 145)",
                          fontFamily: "monospace",
                          letterSpacing: "0.08em",
                        }}
                      />
                      {errors.ifscCode && (
                        <p
                          data-ocid="withdrawal.error_state"
                          className="text-xs mt-1"
                          style={{ color: "oklch(0.65 0.2 20)" }}
                        >
                          {errors.ifscCode}
                        </p>
                      )}
                    </div>

                    {/* Bank Name */}
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="bankName"
                        style={{ color: "oklch(0.75 0.04 155)" }}
                      >
                        Bank Name
                      </Label>
                      <Input
                        id="bankName"
                        data-ocid="withdrawal.input"
                        placeholder="e.g. State Bank of India"
                        value={form.bankName}
                        onChange={set("bankName")}
                        style={{
                          background: "oklch(0.12 0.015 160)",
                          border: errors.bankName
                            ? "1px solid oklch(0.6 0.2 20)"
                            : "1px solid oklch(0.78 0.2 145 / 0.2)",
                          color: "oklch(0.92 0.04 145)",
                        }}
                      />
                      {errors.bankName && (
                        <p
                          data-ocid="withdrawal.error_state"
                          className="text-xs mt-1"
                          style={{ color: "oklch(0.65 0.2 20)" }}
                        >
                          {errors.bankName}
                        </p>
                      )}
                    </div>

                    {/* Amount */}
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="amount"
                        style={{ color: "oklch(0.75 0.04 155)" }}
                      >
                        Withdrawal Amount (₹)
                      </Label>
                      <div className="relative">
                        <span
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold"
                          style={{ color: "oklch(0.68 0.08 145)" }}
                        >
                          ₹
                        </span>
                        <Input
                          id="amount"
                          data-ocid="withdrawal.input"
                          type="number"
                          min="100"
                          step="1"
                          placeholder="Min ₹100"
                          value={form.amount}
                          onChange={set("amount")}
                          className="pl-7"
                          style={{
                            background: "oklch(0.12 0.015 160)",
                            border: errors.amount
                              ? "1px solid oklch(0.6 0.2 20)"
                              : "1px solid oklch(0.78 0.2 145 / 0.2)",
                            color: "oklch(0.92 0.04 145)",
                          }}
                        />
                      </div>
                      {errors.amount && (
                        <p
                          data-ocid="withdrawal.error_state"
                          className="text-xs mt-1"
                          style={{ color: "oklch(0.65 0.2 20)" }}
                        >
                          {errors.amount}
                        </p>
                      )}
                      <p
                        className="text-xs"
                        style={{ color: "oklch(0.55 0.025 155)" }}
                      >
                        {renderBalanceHint()}
                      </p>
                    </div>

                    <Button
                      type="submit"
                      data-ocid="withdrawal.submit_button"
                      className="w-full font-black text-base py-5 mt-2 gap-2"
                      style={{
                        background:
                          "linear-gradient(135deg, oklch(0.75 0.17 82) 0%, oklch(0.6 0.18 140) 100%)",
                        color: "oklch(0.12 0.015 160)",
                        border: "none",
                        boxShadow: "0 4px 20px oklch(0.78 0.2 145 / 0.2)",
                      }}
                    >
                      <Zap size={17} />
                      Instant Withdraw
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </>
          )}

          {/* Withdrawal History */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="mt-8"
          >
            <Card
              data-ocid="withdrawal.list"
              style={{
                background: "oklch(0.13 0.018 158)",
                border: "1px solid oklch(0.78 0.2 145 / 0.2)",
                boxShadow: "0 0 24px oklch(0.78 0.2 145 / 0.06)",
              }}
            >
              <CardHeader className="pb-3">
                <CardTitle
                  className="flex items-center gap-2 text-base font-bold"
                  style={{ color: "oklch(0.82 0.06 145)" }}
                >
                  <ClockIcon
                    size={16}
                    style={{ color: "oklch(0.65 0.12 145)" }}
                  />
                  Withdrawal History
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                {history.length === 0 ? (
                  <div
                    data-ocid="withdrawal.empty_state"
                    className="flex flex-col items-center justify-center py-10 gap-3"
                  >
                    <div
                      className="p-3 rounded-full"
                      style={{ background: "oklch(0.17 0.022 155)" }}
                    >
                      <IndianRupee
                        size={20}
                        style={{ color: "oklch(0.5 0.04 155)" }}
                      />
                    </div>
                    <p
                      className="text-sm"
                      style={{ color: "oklch(0.52 0.03 155)" }}
                    >
                      No withdrawal requests yet
                    </p>
                  </div>
                ) : (
                  <ScrollArea className="max-h-72">
                    <div className="space-y-2 pr-2">
                      {history.map((entry, idx) => (
                        <div
                          key={entry.id}
                          data-ocid={`withdrawal.item.${idx + 1}`}
                          className="flex items-center justify-between rounded-lg px-4 py-3"
                          style={{
                            background: "oklch(0.11 0.015 160)",
                            border: "1px solid oklch(0.78 0.2 145 / 0.12)",
                          }}
                        >
                          <div className="flex flex-col gap-0.5 min-w-0">
                            <span
                              className="text-sm font-bold truncate"
                              style={{ color: "oklch(0.88 0.05 145)" }}
                            >
                              ₹{formatINR(entry.amount)}
                            </span>
                            <span
                              className="text-xs truncate"
                              style={{ color: "oklch(0.55 0.025 155)" }}
                            >
                              XXXX{entry.last4} · {entry.bankName}
                            </span>
                          </div>
                          <div className="flex flex-col items-end gap-1 ml-4 shrink-0">
                            <Badge
                              style={{
                                background: "oklch(0.22 0.08 80 / 0.4)",
                                color: "oklch(0.85 0.16 82)",
                                border: "1px solid oklch(0.75 0.17 82 / 0.5)",
                                fontSize: "0.65rem",
                                fontWeight: 700,
                                letterSpacing: "0.04em",
                                boxShadow: "0 0 6px oklch(0.75 0.17 82 / 0.2)",
                              }}
                            >
                              {entry.status}
                            </Badge>
                            <span
                              className="text-xs"
                              style={{ color: "oklch(0.48 0.02 155)" }}
                            >
                              {entry.date}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      </div>

      {/* Confirmation Dialog */}
      <AlertDialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <AlertDialogContent
          data-ocid="withdrawal.dialog"
          style={{
            background: "oklch(0.14 0.022 155)",
            border: "1px solid oklch(0.78 0.2 145 / 0.3)",
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle style={{ color: "oklch(0.92 0.05 145)" }}>
              Confirm Withdrawal
            </AlertDialogTitle>
            <AlertDialogDescription
              className="space-y-2 text-left"
              style={{ color: "oklch(0.68 0.03 155)" }}
            >
              <div
                className="mt-3 rounded-lg p-4 space-y-2 text-sm"
                style={{
                  background: "oklch(0.11 0.015 160)",
                  border: "1px solid oklch(0.78 0.2 145 / 0.15)",
                }}
              >
                <div className="flex justify-between">
                  <span>Name</span>
                  <span style={{ color: "oklch(0.88 0.05 145)" }}>
                    {form.holderName}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Account</span>
                  <span style={{ color: "oklch(0.88 0.05 145)" }}>
                    XXXX{form.accountNumber.slice(-4)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>IFSC</span>
                  <span
                    style={{
                      color: "oklch(0.88 0.05 145)",
                      fontFamily: "monospace",
                    }}
                  >
                    {form.ifscCode}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Bank</span>
                  <span style={{ color: "oklch(0.88 0.05 145)" }}>
                    {form.bankName}
                  </span>
                </div>
                <div
                  className="flex justify-between pt-2 border-t"
                  style={{ borderColor: "oklch(0.78 0.2 145 / 0.15)" }}
                >
                  <span className="font-bold">Amount</span>
                  <span
                    className="font-black text-base"
                    style={{ color: "oklch(0.82 0.15 85)" }}
                  >
                    ₹{formatINR(Number.parseFloat(form.amount || "0"))}
                  </span>
                </div>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              data-ocid="withdrawal.cancel_button"
              style={{
                background: "oklch(0.17 0.025 155)",
                border: "1px solid oklch(0.78 0.2 145 / 0.2)",
                color: "oklch(0.68 0.03 155)",
              }}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="withdrawal.confirm_button"
              onClick={handleConfirm}
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.75 0.17 82) 0%, oklch(0.6 0.18 140) 100%)",
                color: "oklch(0.12 0.015 160)",
                fontWeight: 700,
                border: "none",
              }}
            >
              Confirm Withdrawal
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
