import LeakShieldConsole, { type Audit } from "../components/LeakShieldConsole";

const initialData: Audit = {
  rows: [{ id: "1", item: "Sample: Biscuits 100g", status: "FLAGGED", leak_rs: 240, short_qty: 4, flags: ["Short delivery"], citations: [{ rule_id: "SAMPLE-1", title: "Placeholder citation" }] }],
  summary: { total_leak_rs: 240 },
};

export default function Page() {
  return <LeakShieldConsole initialData={initialData} />;
}
