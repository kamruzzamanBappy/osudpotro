const loader = require('../assets/images/loader.gif')

const isContactNumberInValid = number => {
    const re = /^\d[0-9]{10}$/g;
    return !re.test(number)
}

const isTypeProductCategory = itemType => {
    const types = ['product','products','healthcare-product']
    return types.includes(itemType)
}

const imageLoader=({src, width, quality})=>{
    return `${src}?w=${width}`;
}
function string2slug (str) {
    str = str.replace(/^\s+|\s+$/g, ''); // trim
    str = str.toLowerCase();
  
    // remove accents, swap ñ for n, etc
    var from = "àáäâèéëêìíïîòóöôùúüûñç·/_,:;";
    var to   = "aaaaeeeeiiiioooouuuunc------";
    for (var i=0, l=from.length ; i<l ; i++) {
        str = str.replace(new RegExp(from.charAt(i), 'g'), to.charAt(i));
    }

    str = str.replace(/[^a-z0-9 -]/g, '') // remove invalid chars
        .replace(/\s+/g, '-') // collapse whitespace and replace by -
        .replace(/-+/g, '-'); // collapse dashes

    return str;
}
const shimmer = (w, h) => `
<svg width="${w}" height="${h}" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
  <defs>
    <linearGradient id="g">
      <stop stop-color="#eee" offset="20%" />
      <stop stop-color="#ddd" offset="50%" />
      <stop stop-color="#eee" offset="70%" />
    </linearGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="#eee" />
  <rect id="r" width="${w}" height="${h}" fill="url(#g)" />
  <animate xlink:href="#r" attributeName="x" from="-${w}" to="${w}" dur="1s" repeatCount="indefinite"  />
</svg>`

const oshimmer = (w, h) => `<svg width="${w}" height="${h}" version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" x="0px" y="0px"
viewBox="0 0 1024 683" style="enable-background:new 0 0 1024 683;" xml:space="preserve">
<style type="text/css">
.st0{fill:#FEFEFE;}
</style>
<rect width="${w}" height="${h}" fill="#eee" />
<path className="st0" d="M0,0h1024v683H0V0z"/>
<image style="overflow:visible;" width="200" height="141" xlink:href="${loader}"  transform="matrix(0.4625 0 0 0.4625 327 242.525)">
</image>

<rect id="r" width="${w}" height="${h}" fill="url(#g)" />
<animate xlink:href="#r" attributeName="x" from="-${w}" to="${w}" dur="1s" repeatCount="indefinite"  />
</svg>`

const toBase64 = (str) =>
  typeof window === 'undefined'
    ? Buffer.from(str).toString('base64')
    : window.btoa(str)

export {
  isContactNumberInValid,
  isTypeProductCategory,
  imageLoader,
  string2slug,
  shimmer,
  oshimmer,
  toBase64
};

