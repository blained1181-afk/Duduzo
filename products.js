// ONE place to edit your shoes. Used by the product page, checkout page AND the payment server,
// so the price a customer pays always comes from here (it cannot be changed in the browser).
var SIZES = ['3','4','5','6','7','8','9','10','11','12','13'];          // UK sizes
var PAL = {Tan:'#c9a574',Black:'#2a1f17',Olive:'#6b7a4a',Rust:'#b5532b',Sand:'#e4d2b0',Slate:'#4a5d6b'};
function mk(name, price, blurb, sole, colourNames) {
  var colours = {};
  colourNames.forEach(function (n) { colours[n] = { hex: PAL[n], image: '' }; });
  return { name: name, price: price, blurb: blurb, sole: sole, sizes: SIZES, colours: colours };
}
var PRODUCTS = {
  'classic-tan':    mk('Classic Tan',    899, 'Full-grain leather in the original veldskoen colour.', '#f6efe4', ['Tan','Black','Olive','Rust']),
  'midnight-black': mk('Midnight Black', 949, 'Sharp, versatile and easy to dress up or down.',       '#c9a574', ['Black','Tan','Slate']),
  'rust-heritage':  mk('Rust Heritage',  949, 'Warm terracotta with a dark contrast sole.',            '#2a1f17', ['Rust','Tan','Black']),
  'olive-field':    mk('Olive Field',    929, 'Earthy green made for long days outdoors.',             '#f6efe4', ['Olive','Tan','Black']),
  'sand-lodge':     mk('Sand Lodge',     899, 'Light and breathable, a favourite for lodge teams.',    '#b5532b', ['Sand','Tan','Olive']),
  'slate-blue':     mk('Slate Blue',     979, 'A cool, modern take on a South African classic.',       '#f6efe4', ['Slate','Black','Sand'])
};
// PHOTOS: one line per colour, after you upload the image into the images folder. Example:
// PRODUCTS['classic-tan'].colours.Tan.image = 'images/classic-tan-tan.jpg';
if (typeof module !== 'undefined') module.exports = PRODUCTS;
