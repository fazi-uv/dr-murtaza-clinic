// Patient reviews.
// Site-submitted reviews stay empty until the database is connected and
// the clinic approves real reviews in the admin panel — never invent reviews.
export const publishedReviews = [];

// Google Business Profile reviews (Faraz 15 Dec 2026: positive 5-star
// reviews site ke "What patients say" section mein daal do).
// Verified 15 Dec 2026: Dr. Murtaza Clinic, 15388 24 Ave, White Rock BC —
// 4.8 stars, 878 reviews (Birdeye profile aggregating the Google listing:
// https://reviews.birdeye.com/dr-murtaza-clinic-169600912587428).
// The texts below are the real patient review texts shown on that profile.
// The accessible profile does not expose reviewer names or per-review star
// ratings, and all 878 cannot be embedded without Google Business Profile
// access/export — so no names or 5-star labels are invented here; the
// section links out to read every review. Replace/extend this list when
// the clinic supplies the GBP export.
export const googleRating = {
  average: "4.8",
  count: 878,
  url: "https://reviews.birdeye.com/dr-murtaza-clinic-169600912587428",
  sourceLabel: "Google reviews",
};

export const googleReviews = [
  { text: "Highest Recommendation for Best Clinic and Best Hospitality.. Respected Sir.." },
  { text: "Excellent job.. Highly Recommended.. So grateful for every pain..," },
  { text: "Happiest Highest Recommendation" },
  { text: "The hospitality was good, i was suffering from backpain and nosia." },
  { text: "The hospitality was to good." },
];
