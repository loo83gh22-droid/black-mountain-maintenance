// =============================================
// SITE CONFIG: the single source of truth for business facts.
// Edit values here, then run `node build.js` to regenerate the pages.
// Credential lines only appear on the site when their flag is true.
// Any link left as "" is hidden, not shown broken.
// =============================================

module.exports = {
  businessName: "Black Mountain Maintenance",
  ownerName: "Rob Thompson",
  phone: "780-972-4848",
  email: "rob@blackmountainmaintenance.ca",
  siteUrl: "https://www.blackmountainmaintenance.ca",
  googleReviewUrl: "https://g.page/r/CY1GS3N-7jVCEBM/review",
  facebookReviewUrl: "https://www.facebook.com/BlackMountainMaintenance/reviews",
  googleProfileUrl: "https://g.page/r/CY1GS3N-7jVCEBQ",
  facebookUrl: "https://www.facebook.com/profile.php?id=61589719342274",

  serviceAreas: [
    "Black Mountain",
    "Kirschner Mountain",
    "Kettle Valley",
    "Rutland",
    "Glenmore",
    "Joe Rich",
  ],

  quoteReplyTime: "within one business day",

  // Published starting prices. These are real floors pulled out of the invoice
  // history, not aspirations. $90 is both the lowest AND the median recurring
  // visit rate across 43 jobs; $260 is the smallest clean-up ever quoted; $875
  // the smallest snow season. Someone will turn up holding you to these, so
  // only change them to numbers you would still take the work at.
  // Exterior Cleaning and Upgrades are deliberately absent: there is not
  // enough history yet to put an honest floor on either.
  startingPrices: [
    {
      service: "Lawn &amp; Garden",
      price: "$90",
      unit: "a visit",
      note: "Weekly or every second week through the season. Mowing, trimming, edging, and the clippings dealt with rather than left on your driveway.",
    },
    {
      service: "Seasonal Clean-Ups",
      price: "$260",
      unit: "a clean-up",
      note: "Spring or fall. Beds cut back and weeded, leaves cleared, hedges trimmed, and a final cut always part of the autumn one.",
    },
    {
      service: "Winter Maintenance",
      price: "$875",
      unit: "for the season",
      note: "Driveways, walks and entries cleared by hand, however often it snows. A season price, not a per visit charge.",
    },
  ],

  // Shown on the Residential page. Change it with the season.
  seasonalNote: {
    title: "Winter driveway clearing is booking now",
    text: "Driveways and sidewalks cleared all winter for one seasonal price, not a charge every time it snows. Cleared by hand, so exposed aggregate and stamped concrete come through the winter unmarked. Spots are limited and they go early.",
  },

  credentials: {
    bcRegistered: true,      // Registered BC business (FM1115509), true as of Aug 2026
    insured: false,          // flip to true once liability insurance is in place
    insuranceDetails: "",    // e.g. "$2M commercial general liability"
    workSafeBC: false,       // flip once registered / clearance letter available
    businessLicence: false,  // City of Kelowna business licence
  },

  capabilityStatementPdf: "", // path to the PDF once created; the download button hides while empty

  // Contact form (Web3Forms). The access key is public by design.
  web3formsKey: "dc515cb0-6e2f-4fb7-90a9-3d7b40827418",
};
