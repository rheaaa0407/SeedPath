"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import baker from "@/examples/baker.json";
import { SDGS, SECTORS } from "@/lib/constants";
import { dollarsToCents } from "@/lib/money";
import type { VentureInput } from "@/lib/types";
import { fieldErrors, ventureSchema, type FieldErrors } from "@/lib/validation";

const MONEY_FIELDS = [
  "startupCost",
  "price",
  "unitCost",
  "monthlyCosts",
  "funding",
  "householdIncome",
] as const;
const COUNT_FIELDS = ["monthlySales", "repaymentMonths", "jobs"] as const;

/** Turns what was typed into cents and numbers. Anything unreadable fails validation. */
function readForm(form: FormData) {
  const text = (name: string) => String(form.get(name) ?? "");
  // A typed minus sign should say "can't be negative", not "enter an amount".
  const money = (name: string) =>
    text(name).trim().startsWith("-") ? -1 : (dollarsToCents(text(name)) ?? undefined);
  const count = (name: string) =>
    text(name).trim() === "" ? undefined : Number(text(name).replace(/,/g, ""));

  return {
    name: text("name"),
    sector: text("sector"),
    description: text("description"),
    customers: text("customers"),
    demandProof: text("demandProof"),
    benefit: text("benefit"),
    womenLed: form.has("womenLed"),
    underserved: form.has("underserved"),
    sdgs: form.getAll("sdgs").map(Number),
    ...Object.fromEntries(MONEY_FIELDS.map((name) => [name, money(name)])),
    ...Object.fromEntries(COUNT_FIELDS.map((name) => [name, count(name)])),
  };
}

export function ApplyForm() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [example, setExample] = useState<VentureInput | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [problem, setProblem] = useState("");
  const [pending, setPending] = useState(false);

  function showErrors(next: FieldErrors) {
    setErrors(next);
    setProblem("Some answers need fixing. They're marked in red.");
    // Focus the first marked field in page order.
    const fields = [...(formRef.current?.elements ?? [])] as HTMLInputElement[];
    fields.find((field) => field.name in next)?.focus();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProblem("");
    setErrors({});

    const parsed = ventureSchema.safeParse(readForm(new FormData(event.currentTarget)));
    if (!parsed.success) return showErrors(fieldErrors(parsed.error));

    setPending(true);
    try {
      const response = await fetch("/api/ventures", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const result = await response.json();
      if (response.ok) {
        router.push(`/results/${result.id}`);
      } else if (result.fields) {
        showErrors(result.fields);
      } else {
        setProblem(result.error);
      }
    } catch {
      setProblem("Your proposal wasn't saved. Check your connection and try again.");
    }
    // Next.js keeps this page alive after leaving it, so always unlock the form.
    setPending(false);
  }

  /** The props every input shares: its name, starting value and error state. */
  const field = (name: keyof VentureInput) => ({
    id: name,
    name,
    className: "field",
    "aria-invalid": name in errors,
    "aria-describedby": `${name}-note`,
  });
  const textValue = (name: "name" | "sector" | "description" | "customers" | "demandProof" | "benefit") =>
    example?.[name] ?? "";
  const moneyValue = (name: (typeof MONEY_FIELDS)[number]) =>
    example ? String(example[name] / 100) : "";
  const countValue = (name: (typeof COUNT_FIELDS)[number]) =>
    example ? String(example[name]) : "";

  const row = (name: keyof VentureInput, label: string, input: ReactNode, hint?: string) => (
    <div className="grid content-start gap-1.5">
      <label htmlFor={name} className="font-semibold">
        {label}
      </label>
      {input}
      <p id={`${name}-note`} className={`text-sm ${errors[name] ? "text-error" : "text-muted"}`}>
        {errors[name] ?? hint}
      </p>
    </div>
  );
  const moneyRow = (name: (typeof MONEY_FIELDS)[number], label: string, hint?: string) =>
    row(
      name,
      label,
      <div className="relative">
        <span aria-hidden className="absolute top-1/2 left-3 -translate-y-1/2 text-muted">
          $
        </span>
        <input {...field(name)} inputMode="decimal" defaultValue={moneyValue(name)} style={{ paddingLeft: "1.75rem" }} />
      </div>,
      hint,
    );
  const countRow = (name: (typeof COUNT_FIELDS)[number], label: string, hint?: string) =>
    row(name, label, <input {...field(name)} inputMode="numeric" defaultValue={countValue(name)} />, hint);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl font-bold">Tell us about your business</h1>
        <button
          type="button"
          className="button button-quiet"
          disabled={pending}
          onClick={() => {
            setExample(ventureSchema.parse(baker.venture));
            setFormKey(formKey + 1);
            setErrors({});
            setProblem("");
          }}
        >
          Fill in the baker example
        </button>
      </div>
      <p className="mt-3 max-w-xl text-muted">
        Estimates are fine. Your answers are shared with investors on SeedPath.
      </p>

      {/* A new key resets the inputs to the example's values. */}
      <form
        key={formKey}
        ref={formRef}
        onSubmit={submit}
        noValidate
        className="mt-8 grid gap-8"
      >
        <section aria-labelledby="idea" className="grid gap-5 rounded-xl bg-white p-6 sm:p-8">
          <h2 id="idea" className="text-xl font-bold">
            The idea
          </h2>
          <div className="grid gap-5 sm:grid-cols-2">
            {row("name", "Business name", <input {...field("name")} defaultValue={textValue("name")} />)}
            {row(
              "sector",
              "Sector",
              <select {...field("sector")} defaultValue={textValue("sector")}>
                <option value="" disabled>
                  Choose one
                </option>
                {SECTORS.map((sector) => (
                  <option key={sector}>{sector}</option>
                ))}
              </select>,
            )}
          </div>
          {row(
            "description",
            "What do you sell, and how does it work?",
            <textarea {...field("description")} rows={4} defaultValue={textValue("description")} />,
          )}
          {row(
            "customers",
            "Who buys it?",
            <textarea {...field("customers")} rows={2} defaultValue={textValue("customers")} />,
          )}
          {row(
            "demandProof",
            "How do you know people want it? (optional)",
            <textarea {...field("demandProof")} rows={3} defaultValue={textValue("demandProof")} />,
            "Past sales, a waiting list or a survey. Worth 20 points on your funding score.",
          )}
        </section>

        <section aria-labelledby="money" className="grid gap-5 rounded-xl bg-white p-6 sm:p-8">
          <h2 id="money" className="text-xl font-bold">
            The money
          </h2>
          <div className="grid gap-5 sm:grid-cols-2">
            {moneyRow("price", "Price of one sale")}
            {moneyRow("unitCost", "Cost to make one sale", "Ingredients, materials, packaging")}
            {countRow("monthlySales", "Sales in a normal month", "How many, not how much money")}
            {moneyRow("monthlyCosts", "Fixed costs each month", "Rent, phone, transport, wages")}
            {moneyRow("startupCost", "Cost to get started", "Equipment, permits, first stock")}
            {moneyRow("funding", "Funding you're asking for")}
            {countRow("repaymentMonths", "Months to repay it", "We assume equal payments and no interest")}
          </div>
        </section>

        <section aria-labelledby="impact" className="grid gap-5 rounded-xl bg-white p-6 sm:p-8">
          <h2 id="impact" className="text-xl font-bold">
            The impact
          </h2>
          <div className="grid gap-5 sm:grid-cols-2">
            {moneyRow("householdIncome", "Household income each month", "Everyone at home, before this business")}
            {countRow("jobs", "Jobs you'll create", "Include your own if this becomes your work")}
          </div>
          <div className="grid gap-3">
            <label className="flex items-center gap-3">
              <input type="checkbox" name="womenLed" defaultChecked={example?.womenLed} className="size-5 accent-leaf" />
              The business is led by a woman
            </label>
            <label className="flex items-center gap-3">
              <input type="checkbox" name="underserved" defaultChecked={example?.underserved} className="size-5 accent-leaf" />
              The founder is from an underserved community
            </label>
          </div>
          {row(
            "benefit",
            "How does it help your community or the environment? (optional)",
            <textarea {...field("benefit")} rows={3} defaultValue={textValue("benefit")} />,
          )}
          <fieldset>
            <legend className="font-semibold">
              Which UN Sustainable Development Goals does it support? (optional)
            </legend>
            <div className="mt-3 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
              {SDGS.map((goal, index) => (
                <label key={goal} className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    name="sdgs"
                    value={index + 1}
                    defaultChecked={example?.sdgs.includes(index + 1)}
                    className="mt-0.5 size-5 shrink-0 accent-leaf"
                  />
                  <span>
                    {index + 1}. {goal}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </section>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <button className="button" disabled={pending}>
            {pending ? "Creating your proposal…" : "Create my proposal"}
          </button>
          <p aria-live="polite" className={problem ? "text-error" : "text-muted"}>
            {problem || (pending && "Writing your plan. This can take up to a minute.")}
          </p>
        </div>
      </form>
    </>
  );
}
