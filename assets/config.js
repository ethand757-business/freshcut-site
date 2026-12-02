/* =========================================================
   Fresh Cut: site settings (shared by every page)
   Edit this file to update contact info, towns and photos.
   ========================================================= */
const CONFIG = {
  phone: "(555) 555-0123",            // shown on the site
  phoneDigits: "+15555550123",        // used for tap-to-call / text links
  email: "hello@yourdomain.com",
  region: "Your Town & nearby",
  towns: ["Your Town", "Town Two", "Town Three", "Town Four", "Town Five", "Town Six"],

  // Optional: a form service URL (for example a Formspree endpoint like
  // "https://formspree.io/f/xxxxxxx"). Leave empty to send requests by email instead.
  formEndpoint: "",

  // Real job photos for the "Recent work" section. Put the files in
  // assets/img/work/ and list them here. The section stays hidden while empty.
  // Example: { src: "assets/img/work/oak-street.jpg", caption: "Weekly mowing, Oak St." }
  gallery: []
};
