// What Salesforce holds on the accounts the guide's documents talk about: what a
// rep last typed. It is out of date where a person has moved on or a plan has
// changed, as a CRM is. Every name is invented.

export const CRM = {
  "ACC-10427": {
    // Marrowgate Freight: green, in the forecast, on someone who left a month ago.
    health: "Green",
    lastActivity: "2026-09-29",
    nextStep: "Priya taking uplift to finance w/c 5 Oct",
    contactActivity: {
      "priya.raman@marrowgatefreight.example": "2026-09-29",
      "tomasz.wieczorek@marrowgatefreight.example": "",
      "lena.hofmann@marrowgatefreight.example": "2026-06-11",
    },
    opportunities: [
      {
        name: "Marrowgate Freight - Commit uplift to 75K",
        stage: "Proposal",
        amount: 204000,
        close: "2026-11-30",
        forecast: "Commit",
        contact: "priya.raman@marrowgatefreight.example",
        next: "Priya taking uplift to finance w/c 5 Oct",
        modified: "2026-09-29",
      },
    ],
  },
  "ACC-11308": {
    // Thornmere Foods: no CSM, nothing open, and last touched in March.
    health: "Yellow",
    lastActivity: "2026-03-18",
    nextStep: "",
    contactActivity: {
      "dave.olsen@thornmerefoods.example": "2026-03-18",
      "gareth.hollis@thornmerefoods.example": "",
    },
  },
  "ACC-10988": {
    health: "Green",
    lastActivity: "2026-10-16",
    nextStep: "Send 50K proposal to Renata",
    contactActivity: {
      "renata.carvalho@tallowbrookpayments.example": "2026-10-16",
      "dev.mehta@tallowbrookpayments.example": "2026-10-16",
      "yusuf.aydin@tallowbrookpayments.example": "2026-05-07",
    },
    opportunities: [
      {
        name: "Tallowbrook Payments - Commit uplift to 50K",
        stage: "Negotiation",
        amount: 234000,
        close: "2026-12-15",
        forecast: "Commit",
        next: "Send 50K proposal to Renata",
        modified: "2026-10-05",
      },
    ],
  },
  "ACC-11318": {
    health: "Green",
    lastActivity: "2026-10-06",
    nextStep: "Proposal for 25K",
    contactActivity: {
      "bram.visser@ostlerscoldchain.example": "2026-08-20",
      "kavita.rao@ostlerscoldchain.example": "2026-10-06",
    },
    opportunities: [
      {
        name: "Ostlers Cold Chain - Commit uplift to 25K",
        stage: "Qualification",
        amount: 165600,
        close: "2026-12-31",
        forecast: "Best Case",
        next: "Proposal for 25K",
        modified: "2026-10-27",
      },
    ],
  },
  "ACC-11560": {
    health: "Green",
    lastActivity: "2026-10-19",
    nextStep: "Volume conversation with Anneke",
    opportunities: [
      {
        name: "Vellacott Retail Systems - Commit uplift to 50K",
        stage: "Discovery",
        amount: 237000,
        close: "2027-01-29",
        forecast: "Pipeline",
        next: "Volume conversation with Anneke",
        modified: "2026-10-19",
      },
    ],
  },
  "ACC-10211": {
    health: "Green",
    lastActivity: "2026-09-15",
    nextStep: "Raise expansion at next check-in",
    opportunities: [
      {
        name: "Harrowmere Energy - Expansion",
        stage: "Qualification",
        amount: "",
        close: "2027-03-31",
        forecast: "Pipeline",
        next: "Raise expansion at next check-in",
        modified: "2026-09-16",
      },
    ],
  },
  "ACC-10754": {
    health: "Yellow",
    lastActivity: "2026-10-09",
    nextStep: "Follow up on bigger commit",
    opportunities: [
      {
        name: "Pellbrook Media - Commit uplift to 25K",
        stage: "Discovery",
        amount: 167400,
        close: "2026-12-18",
        forecast: "Best Case",
        next: "Follow up on bigger commit",
        modified: "2026-10-09",
      },
    ],
  },
  "ACC-10876": {
    health: "Green",
    lastActivity: "2026-10-12",
    nextStep: "",
    opportunities: [
      {
        name: "Sorrel Bay Foods - Renewal 2027",
        type: "Renewal",
        stage: "Qualification",
        amount: 112800,
        close: "2026-12-31",
        forecast: "Pipeline",
        next: "Cormac to open renewal",
        modified: "2026-10-05",
      },
    ],
  },
  "ACC-11203": {
    health: "Green",
    lastActivity: "2026-10-07",
    nextStep: "",
    contactActivity: {
      "ngozi.adeyemi@quillhavenhealth.example": "2026-10-07",
    },
  },
  "ACC-10639": {
    health: "Green",
    lastActivity: "2026-10-13",
    nextStep: "Seat expansion",
    opportunities: [
      {
        name: "Cadwick Insurance - Seat and volume expansion",
        stage: "Discovery",
        amount: 96000,
        close: "2027-02-26",
        forecast: "Pipeline",
        next: "Seat expansion",
        modified: "2026-10-13",
      },
    ],
  },
};
