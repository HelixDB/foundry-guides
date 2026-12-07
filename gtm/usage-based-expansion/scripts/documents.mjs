// Kelpwire's order forms, written by hand in three templates of different
// vintages. build.mjs prints them to PDF. Everything else the guide's documents
// hold is in scripts/corpus/, as people wrote it.

// ---------------------------------------------------------------- Order forms

const BOILERPLATE = {
  metering: `GB Processed means bytes read from a Customer source and delivered to a destination by a Kelpwire pipeline, after compression, counted once per pipeline. Kelpwire's metering records are the system of record for billing; Customer may request a monthly export of them through the product. Replays requested by Customer count towards GB Processed. Redelivery by Kelpwire following a failed delivery does not.`,
  support: `Kelpwire provides the Enterprise support tier: a named customer success manager, 24x7 response to Severity 1 issues within 30 minutes, and Severity 2 issues within 4 business hours. The monthly uptime commitment for the pipeline control plane is 99.9%. Service credits, where due, are Customer's sole remedy for missing that commitment and are applied to the next invoice.`,
  data: `Customer Data is processed in the region named above unless Customer adds another. Kelpwire acts as processor under the Data Processing Addendum. Kelpwire retains delivered data for no longer than the retention period configured on each pipeline, and by default for 72 hours.`,
  precedence: `If this document conflicts with the Master Services Agreement, this document governs as to its commercial terms. Nothing said on a call or in an email amends it: a change needs an amendment signed by both parties.`,
};

const row = (k, v) => `<tr><th style="width:34%">${k}</th><td>${v}</td></tr>`;
const signatures = (f) => `
  <table>
    <tr><th>For ${f.legal}</th><th>For Kelpwire, Inc.</th></tr>
    <tr><td>${f.signer}, ${f.signerTitle}<br>Signed ${f.signed}</td><td>${f.kwSigner}<br>Signed ${f.signed}</td></tr>
  </table>`;

/** 2025's template: a table of commercial terms, then numbered terms. */
function formA(f) {
  return `
  <h1>Order Form</h1>
  <p class="meta">Kelpwire, Inc. &middot; Order Form No. ${f.number} &middot; Under the Master Services Agreement dated ${f.msa}</p>
  <h2>1. Commercial terms</h2>
  <table>
    ${row("Customer", f.legal)}
    ${row("Kelpwire Account ID", f.id)}
    ${row("Order Effective Date", f.effective)}
    ${row("Initial Term", `${f.months} months`)}
    ${row("Renewal Date", f.renewal)}
    ${row("Plan", f.plan)}
    ${row("Committed Volume", `${f.committed} GB per month`)}
    ${row("Unit Rate", `$${f.unit} per GB`)}
    ${row("Overage Rate", `$${f.overage} per GB above the Committed Volume`)}
    ${f.rateLock ? row("Rate Lock", f.rateLock) : ""}
    ${row("Processing region", f.region)}
    ${row("Invoicing", "Monthly in arrears, net 30, by invoice")}
  </table>
  <h2>2. Metering</h2>
  <p>${BOILERPLATE.metering}</p>
  <h2>3. Fees</h2>
  <p>Customer pays the Committed Volume multiplied by the Unit Rate each month, whatever it uses. Unused volume does not roll over. Volume above the Committed Volume in a calendar month is charged at the Overage Rate on the next invoice.</p>
  <h2>4. Changes during the Term</h2>
  <p><strong>4.1 Plan changes.</strong> A move to a different Plan takes effect on the first day of the next calendar month.</p>
  ${f.additional ? `<p><strong>4.2 Additional Volume.</strong> Customer may increase the Committed Volume at any time during the Term, in increments of 5,000 GB per month, by amendment countersigned by Kelpwire. Additional volume is charged at the Unit Rate and co-terminates with this Order Form.</p>` : ""}
  <h2>5. Renewal</h2>
  <p>This Order Form renews automatically for successive periods of 12 months unless either party gives written notice at least ${f.notice} days before the Renewal Date. On renewal the Unit Rate may rise by no more than ${f.uplift}%.</p>
  <h2>6. Support</h2>
  <p>${BOILERPLATE.support}</p>
  <h2>7. Data</h2>
  <p>${BOILERPLATE.data}</p>
  <h2>8. Order of precedence</h2>
  <p>${BOILERPLATE.precedence}</p>
  ${signatures(f)}`;
}

/** 2024's template: numbered paragraphs, with the terms in the prose. */
function formB(f) {
  const ramp = f.ramp
    ? `<p><strong>3.2 Ramp Schedule.</strong> The Committed Volume steps up as follows, and each step is a Ramp Period:</p>
    <table>
      <tr><th>Ramp Period</th><th>From</th><th>To</th><th>Committed Volume</th></tr>
      ${f.ramp.map((r, i) => `<tr><td>Period ${i + 1}</td><td>${r.from}</td><td>${r.to}</td><td>${r.gb} GB per month</td></tr>`).join("")}
    </table>
    <p><strong>3.3 Early ramp.</strong> Customer may bring a later Ramp Period forward to the first day of any calendar month by 15 days' written notice. The later periods keep their dates. The Unit Rate does not change.</p>`
    : `<p><strong>3.2 Committed Volume.</strong> The Committed Volume is ${f.committed} GB per month throughout the Initial Term.</p>`;
  const fees = f.cap
    ? `<p><strong>4.1 Fixed fee.</strong> Customer pays a fixed annual fee in twelve equal monthly instalments. <strong>Annual Fee Cap: $${f.cap}.</strong> That is the most Kelpwire may charge Customer in any contract year of the Initial Term for GB Processed, whatever the volume, up to the fair-use ceiling of ${f.ceiling} GB per month. No Overage Rate applies below that ceiling, and no additional volume is available for purchase during the Initial Term.</p>
    <p><strong>4.2 Rate Lock.</strong> ${f.rateLock}</p>`
    : `<p><strong>4.1 Fees.</strong> Customer pays the Committed Volume at the Unit Rate of $${f.unit} per GB each month, whatever it uses. Volume above the Committed Volume in a calendar month is charged at the Overage Rate of $${f.overage} per GB.</p>`;
  return `
  <h1>Enterprise Subscription Order</h1>
  <p class="meta">No. ${f.number}. Made under the Master Services Agreement dated ${f.msa} between Kelpwire, Inc. and ${f.legal} (Kelpwire Account ID ${f.id}).</p>
  <h2>1. Service</h2>
  <p>Kelpwire will provide its managed change-data-capture and event pipeline service on the ${f.plan} plan in the ${f.region} region.</p>
  <h2>2. Term</h2>
  <p><strong>2.1</strong> This order starts on ${f.effective} and runs for an Initial Term of ${f.months} months. <strong>Renewal Date: ${f.renewal}.</strong></p>
  <p><strong>2.2</strong> It renews for periods of 12 months unless either party gives notice in writing at least ${f.notice} days before the Renewal Date. Renewal pricing is agreed at the time; absent agreement the Unit Rate rises by ${f.uplift}%.</p>
  <h2>3. Volume</h2>
  <p><strong>3.1 Metering.</strong> ${BOILERPLATE.metering}</p>
  ${ramp}
  <h2>4. Fees and payment</h2>
  ${fees}
  <p><strong>${f.cap ? "4.3" : "4.2"} Payment.</strong> Kelpwire invoices monthly in arrears. Invoices are payable within 30 days. Late amounts carry interest at 1% a month, and Kelpwire may suspend the service on 30 days' notice for amounts more than 60 days late.</p>
  <h2>5. Support and service levels</h2>
  <p>${BOILERPLATE.support}</p>
  <h2>6. Data protection</h2>
  <p>${BOILERPLATE.data}</p>
  <h2>7. General</h2>
  <p>${BOILERPLATE.precedence}</p>
  ${signatures(f)}`;
}

/** The short form, from Q4 2025: a one-page schedule. */
function formC(f) {
  return `
  <h1>Schedule 1: Commercial Terms</h1>
  <p class="meta">Order Form ${f.number}, to the Master Services Agreement dated ${f.msa}. Kelpwire, Inc. and ${f.legal}.</p>
  <h2>Commercial terms</h2>
  <table>
    ${row("Account", `${f.legal}, Kelpwire Account ID ${f.id}`)}
    ${row("Term", `${f.effective} for ${f.months} months`)}
    ${row("Renewal Date", `${f.renewal}, then yearly; ${f.notice} days' notice to stop renewal`)}
    ${row("Committed Volume", `${f.committed} GB per month on the ${f.plan} plan`)}
    ${row("Unit Rate", `$${f.unit} per GB`)}
    ${row("Overage Rate", `$${f.overage} per GB`)}
    ${f.rateLock ? row("Rate Lock", f.rateLock) : ""}
    ${f.additional ? row("Additional Volume", "Available at the Unit Rate during the Term, co-terminating with this Order Form, by signed amendment") : ""}
    ${f.regionAddOn ? row("Region add-on", f.regionAddOn) : ""}
    ${row("Region", f.region)}
    ${row("Payment", "Monthly in arrears, net 30")}
  </table>
  <h2>Notes to this schedule</h2>
  ${f.regionAddOnNote ? `<p>Region add-on. ${f.regionAddOnNote}</p>` : ""}
  <p>Metering. ${BOILERPLATE.metering}</p>
  <p>Support. ${BOILERPLATE.support}</p>
  <p>Data. ${BOILERPLATE.data}</p>
  <p>Precedence. ${BOILERPLATE.precedence}</p>
  ${signatures(f)}`;
}

const forms = [
  {
    template: formA,
    file: "Marrowgate Freight order form KW-OF-2025-0148.pdf",
    number: "KW-OF-2025-0148",
    id: "ACC-10427",
    legal: "Marrowgate Freight Ltd",
    msa: "12 March 2023",
    effective: "1 September 2025",
    months: 24,
    renewal: "31 August 2027",
    plan: "Scale 50K",
    committed: "50,000",
    unit: "0.68",
    overage: "0.95",
    rateLock: "The Unit Rate is fixed through the Renewal Date",
    rateLockEnds: "2027-08-31",
    region: "EU (Dublin)",
    additional: true,
    notice: 60,
    uplift: 5,
    signer: "Priya Raman",
    signerTitle: "Head of Data Platform",
    kwSigner: "Theo Lund, VP Sales",
    signed: "19 August 2025",
  },
  {
    template: formA,
    file: "Thornmere Foods order form KW-OF-2025-0188.pdf",
    number: "KW-OF-2025-0188",
    id: "ACC-11308",
    legal: "Thornmere Foods Ltd",
    msa: "3 September 2024",
    effective: "1 September 2025",
    months: 24,
    renewal: "31 August 2027",
    plan: "Scale 10K",
    committed: "10,000",
    unit: "0.95",
    overage: "1.30",
    region: "EU (Dublin)",
    additional: true,
    notice: 60,
    uplift: 5,
    signer: "Dave Olsen",
    signerTitle: "IT Manager",
    kwSigner: "Theo Lund, VP Sales",
    signed: "21 August 2025",
  },
  {
    template: formC,
    file: "Quillhaven Health Data order form KW-OF-2026-0007.pdf",
    number: "KW-OF-2026-0007",
    id: "ACC-11203",
    legal: "Quillhaven Health Data, Inc.",
    msa: "2 February 2024",
    effective: "1 January 2026",
    months: 36,
    renewal: "31 December 2028",
    plan: "Scale 10K",
    committed: "10,000",
    unit: "0.91",
    overage: "1.30",
    rateLock:
      "The Unit Rate is fixed through 31 December 2027. The lock fixes the price and does not limit volume",
    rateLockEnds: "2027-12-31",
    additional: true,
    regionAddOn:
      "EU (Frankfurt) processing region, $2,400 per month, on 30 days' notice",
    regionAddOnNote:
      "Customer may add EU (Frankfurt) as a processing region at any time during the Term, at $2,400 per month, by 30 days' written notice. No new order form is needed: the add-on is billed under this Order Form from the first day of the month after the notice period ends.",
    region: "US East (Virginia)",
    notice: 90,
    uplift: 5,
    signer: "Ngozi Adeyemi",
    signerTitle: "VP Data",
    kwSigner: "Theo Lund, VP Sales",
    signed: "11 December 2025",
  },
  {
    template: formB,
    file: "Tallowbrook Payments order form 2025-0091.pdf",
    number: "2025-0091",
    id: "ACC-10988",
    legal: "Tallowbrook Payments Ltd",
    msa: "14 September 2023",
    effective: "1 July 2025",
    months: 24,
    renewal: "30 June 2027",
    plan: "Scale 25K",
    committed: "25,000",
    unit: "0.78",
    overage: "1.10",
    region: "EU (Dublin)",
    notice: 90,
    uplift: 4,
    ramp: [
      { from: "1 July 2025", to: "31 October 2025", gb: "15,000" },
      { from: "1 November 2025", to: "31 December 2026", gb: "25,000" },
      { from: "1 January 2027", to: "30 June 2027", gb: "35,000" },
    ],
    signer: "Renata Carvalho",
    signerTitle: "Director of Data Engineering",
    kwSigner: "Theo Lund, VP Sales",
    signed: "24 June 2025",
  },
  {
    template: formA,
    file: "Vellacott Retail Systems order form KW-OF-2025-0063.pdf",
    number: "KW-OF-2025-0063",
    id: "ACC-11560",
    legal: "Vellacott Retail Systems, Inc.",
    msa: "6 June 2024",
    effective: "1 May 2025",
    months: 24,
    renewal: "30 April 2027",
    plan: "Scale 25K",
    committed: "25,000",
    unit: "0.79",
    overage: "1.10",
    region: "US East (Virginia)",
    additional: true,
    notice: 60,
    uplift: 5,
    signer: "Graham Tolliver",
    signerTitle: "CTO",
    kwSigner: "Theo Lund, VP Sales",
    signed: "22 April 2025",
  },
  {
    template: formB,
    file: "Harrowmere Energy order form 2025-0022.pdf",
    number: "2025-0022",
    id: "ACC-10211",
    legal: "Harrowmere Energy plc",
    msa: "28 October 2022",
    effective: "1 April 2025",
    months: 36,
    renewal: "31 March 2028",
    plan: "Enterprise 100K",
    committed: "100,000",
    cap: "620,000",
    ceiling: "150,000",
    rateLock: "The fixed annual fee does not change during the Initial Term.",
    rateLockEnds: "2028-03-31",
    region: "EU (Dublin)",
    notice: 90,
    uplift: 5,
    signer: "Siobhan Keane",
    signerTitle: "Head of Data",
    kwSigner: "Theo Lund, VP Sales",
    signed: "25 March 2025",
  },
  {
    template: formA,
    file: "Pellbrook Media order form KW-OF-2025-0201.pdf",
    number: "KW-OF-2025-0201",
    id: "ACC-10754",
    legal: "Pellbrook Media LLC",
    msa: "19 July 2023",
    effective: "1 June 2025",
    months: 24,
    renewal: "31 May 2027",
    plan: "Scale 10K",
    committed: "10,000",
    unit: "0.93",
    overage: "1.30",
    region: "US West (Oregon)",
    additional: true,
    notice: 60,
    uplift: 5,
    signer: "Imogen Hart",
    signerTitle: "VP Engineering",
    kwSigner: "Theo Lund, VP Sales",
    signed: "20 May 2025",
  },
  {
    template: formC,
    file: "Ostlers Cold Chain order form KW-OF-2025-0266.pdf",
    number: "KW-OF-2025-0266",
    id: "ACC-11318",
    legal: "Ostlers Cold Chain B.V.",
    msa: "7 October 2024",
    effective: "1 October 2025",
    months: 24,
    renewal: "30 September 2027",
    plan: "Scale 10K",
    committed: "10,000",
    unit: "0.92",
    overage: "1.30",
    additional: true,
    region: "EU (Dublin)",
    notice: 60,
    uplift: 5,
    signer: "Bram Visser",
    signerTitle: "Head of IT",
    kwSigner: "Theo Lund, VP Sales",
    signed: "23 September 2025",
  },
  {
    template: formB,
    file: "Cadwick Insurance order form 2024-0117.pdf",
    number: "2024-0117",
    id: "ACC-10639",
    legal: "Cadwick Insurance Company",
    msa: "28 November 2023",
    effective: "1 March 2024",
    months: 36,
    renewal: "28 February 2027",
    plan: "Scale 25K",
    committed: "25,000",
    unit: "0.80",
    overage: "1.10",
    region: "US East (Virginia)",
    notice: 60,
    uplift: 5,
    signer: "Holly Renshaw",
    signerTitle: "Director of Data",
    kwSigner: "Theo Lund, VP Sales",
    signed: "20 February 2024",
  },
  {
    template: formA,
    file: "Ekmarsh Robotics order form KW-OF-2025-0102.pdf",
    number: "KW-OF-2025-0102",
    id: "ACC-11092",
    legal: "Ekmarsh Robotics AB",
    msa: "12 January 2024",
    effective: "1 August 2025",
    months: 24,
    renewal: "31 July 2027",
    plan: "Scale 50K",
    committed: "50,000",
    unit: "0.69",
    overage: "0.95",
    region: "EU (Dublin)",
    additional: true,
    notice: 60,
    uplift: 5,
    signer: "Jonas Ek",
    signerTitle: "Director of Fleet Software",
    kwSigner: "Theo Lund, VP Sales",
    signed: "28 July 2025",
  },
  {
    template: formC,
    file: "Sorrel Bay Foods order form KW-OF-2025-0002.pdf",
    number: "KW-OF-2025-0002",
    id: "ACC-10876",
    legal: "Sorrel Bay Foods, Inc.",
    msa: "6 January 2023",
    effective: "1 January 2025",
    months: 24,
    renewal: "31 December 2026",
    plan: "Scale 10K",
    committed: "10,000",
    unit: "0.94",
    overage: "1.30",
    additional: true,
    region: "US West (Oregon)",
    notice: 30,
    uplift: 5,
    signer: "Alice Mbeki",
    signerTitle: "IT Director",
    kwSigner: "Theo Lund, VP Sales",
    signed: "16 December 2024",
  },
  {
    template: formA,
    file: "Alderquay Insurance order form KW-OF-2025-0177.pdf",
    number: "KW-OF-2025-0177",
    id: "ACC-10345",
    legal: "Alderquay Insurance Ltd",
    msa: "15 April 2024",
    effective: "1 July 2025",
    months: 24,
    renewal: "30 June 2027",
    plan: "Growth 5K",
    committed: "5,000",
    unit: "1.18",
    overage: "1.60",
    region: "EU (Dublin)",
    additional: true,
    notice: 60,
    uplift: 5,
    signer: "Ruth Ansah",
    signerTitle: "Head of Data",
    kwSigner: "Theo Lund, VP Sales",
    signed: "17 June 2025",
  },
  {
    template: formC,
    file: "Brackenhurst Payments order form KW-OF-2026-0019.pdf",
    number: "KW-OF-2026-0019",
    id: "ACC-11477",
    legal: "Brackenhurst Payments, Inc.",
    msa: "18 February 2025",
    effective: "1 March 2026",
    months: 12,
    renewal: "28 February 2027",
    plan: "Growth 5K",
    committed: "5,000",
    unit: "1.20",
    overage: "1.60",
    region: "US East (Virginia)",
    notice: 60,
    uplift: 5,
    signer: "Leo Marchetti",
    signerTitle: "CTO",
    kwSigner: "Theo Lund, VP Sales",
    signed: "24 February 2026",
  },
];

export const ORDER_FORMS = forms.map((f) => ({
  file: f.file,
  id: f.id,
  html: f.template(f),
  facts: f,
}));
