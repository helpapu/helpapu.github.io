/* The only file you need to edit.
   Put text between the quote marks. Anything left empty stays hidden on the
   public site. On your own computer it shows as a dashed "goes here" box. */
window.APU = {
  gofundme: "https://www.gofundme.com/f/a-new-hip-for-apu-rescued-street-dog",

  /* Total raised so far in US dollars, all methods together. Numbers only, e.g. 1250 */
  raised: "",
  raisedDate: "",            /* e.g. "4 January 2027" */
  goal: 9000,

  /* name is optional: whose account or wallet it is */
  bit:  { link: "https://www.bitpay.co.il/app/share-info?i=8IE4zK1V&j=true", name: "" },
  usdt: { address: "", network: "", name: "" },   /* network e.g. "Tron (TRC-20)" */

  /* Newest first. To show a receipt, put the picture in the img folder and
     add  image: "img/receipt-1.jpg", alt: "what the receipt shows"  */
  updates: [
    {
      date: "30 December 2026",
      text: "The GoFundMe is open. The first receipt here will be for the US$1,500 implant payment, due by 25 January."
    }
  ]
};
