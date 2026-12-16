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

// 16 Dec 2026: Faraz shared the Google reviews tab; these good
// five-star reviews were collected from it with reviewer names, stars
// and dates exactly as shown (10 first, then 9 more the same day,
// newest first). NOTE discrepancy: that panel showed
// 4.6 from 442 reviews, while the aggregate above (Birdeye) says
// 4.8 / 878 — aggregate left unchanged pending Faraz confirmation.
export const googleReviews = [
  {
    "name": "Manjuraalam",
    "stars": 5,
    "date": "20 hours ago",
    "text": "Feeling much better with his medical treatment of homeopathy for kidney stone.. other multiple health issues Dr Saab Treated.. Recommend Strongly to All"
  },
  {
    "name": "Amit Duggal",
    "stars": 5,
    "date": "21 hours ago",
    "text": "Nice Polite Dealing..Coprative staff..Overall Good Experience"
  },
  {
    "name": "Deepak Sharma",
    "stars": 5,
    "date": "21 hours ago",
    "text": "Very Fruitful Experience..Must Visit this Wonderful Doctor treats any health issue..my gut health improved a lot..His Health Talks highly informative with great msgs to enlighten people..Highly Recommended.."
  },
  {
    "name": "Arvind Kumar",
    "stars": 5,
    "date": "a day ago",
    "text": "Very Good Experience..Always gave patient listening..gave clarity to the health issues i asked..my daughter is improving a lot from thyroid ..Highly Recommend"
  },
  {
    "name": "Ivanka Gelingerova",
    "stars": 5,
    "date": "a month ago",
    "text": "I had a wonderful experience with Dr. Murtaza. I really appreciated the time Dr. Murtaza took to listen to my concerns and answer my questions. I felt comfortable throughout the appointment and left feeling heard and supported. I'd happily recommend Dr. Murtaza to anyone looking for a kind and attentive homeopathic practitioner."
  },
  {
    "name": "Sahil Randhawa",
    "stars": 5,
    "date": "a month ago",
    "text": "Highly Recomended for Best Homeopathic Treatment"
  },
  {
    "name": "Mohit Rurka",
    "stars": 5,
    "date": "8 months ago",
    "text": "Excellent experience.. coperative.. helping Dr Sb to all his patients"
  },
  {
    "name": "Anveer Singh",
    "stars": 5,
    "date": "8 months ago",
    "text": "Very good treatment.. thyroid normal now..5stars"
  },
  {
    "name": "jay dutt",
    "stars": 5,
    "date": "a year ago",
    "text": "Dr Murtaza is very knowledgeable. He knew the answers within seconds to the issues I told him about. Also Very kind and great sense of humor. His helpers were great too. Thanks again sir I already can start to feel a little difference within days. Definitely recommend him."
  },
  {
    "name": "SJ SINGH",
    "stars": 5,
    "date": "a month ago",
    "text": "Murtaza clinic is known for best treatment of all kinds of diseases. I got treatment from this and now I am completely cured."
  },
  {
    "name": "Raj Kumar",
    "stars": 5,
    "date": "7 months ago",
    "text": "My health improved a lot after taking Dr Sb's Homeopathic Treatment..migraine also gone within week.. My wife's thyroid also better.. Suggest for overall Good Health."
  },
  {
    "name": "Rajni Gogna",
    "stars": 5,
    "date": "3 months ago",
    "text": "Very Polite..Treats every patient respectfully..Gives Free Medicine..He has Great Dignity.. Always 5"
  },
  {
    "name": "Sukhninder Dhami",
    "stars": 5,
    "date": "6 months ago",
    "text": "Very good treatment my son is improving a lot after taking medication from him and we appreciate and suggest dr murtaza"
  },
  {
    "name": "Baldeep Kaur",
    "stars": 5,
    "date": "a year ago",
    "text": "The way dr and his staff deals is really commendable. Dr treated my pcos problem along with gut issues, I am really thankful to him. I had been struggling with these issues from last 4-5 years. Just his medication and slight changes in my routine helped me to get rid of the disease."
  },
  {
    "name": "Satveer Sibia",
    "stars": 5,
    "date": "9 months ago",
    "text": "I've been seeing Dr.Murtaza for my son. He's a great listener and very humble. My son saw improvement in the very first month of treatment."
  },
  {
    "name": "anurag Grewal",
    "stars": 5,
    "date": "9 months ago",
    "text": "Dr.Murtaza is the best I've met. We've been his clients for a very long time now. His knowledge and expertise are very valuable. I would highly recommend him to everyone."
  },
  {
    "name": "Parmveer Rai",
    "stars": 5,
    "date": "2 years ago",
    "text": "Was dealing with alopecia for years went to many clinics for a cure most were temporary and it came back after few months. Went to Dr. Murtaza and I've been a new person since the confidence came back. Thanks to Dr Murtaza. Strongly Recommended to everyone."
  },
  {
    "name": "Prabhjot Kaur",
    "stars": 5,
    "date": "a year ago",
    "text": "Dr Murtaza is One of the Best Doctors in not only in Canada but Worldwide. Very Humble, Thorough Gentleman and Kind.. He goes out of the way to treat his patients due to his helping nature."
  },
  {
    "name": "Sukhleen Dhami",
    "stars": 5,
    "date": "6 months ago",
    "text": "Very good doctor and medication is working very well we appreciate and recommend dr. Murtaza"
  }
];
