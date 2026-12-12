/* Cubicle Quest · deploy step (runs on GitHub before each deploy to Firebase Hosting)
   Reads index.html (the readable copy in this private repo) and writes
   public/index.html, the copy the world gets:
     - the app's code minified: comments removed, names shortened, one long line
     - HTML and CSS comments removed
     - the copyright line kept
   It also writes the files that make the site an installable app (needed for
   Google Play): manifest.webmanifest (name from index.html's <title>), the icons,
   sw.js (shows offline.html when there's no connection; caches nothing else, so
   updates still arrive straight away) and offline.html. If the repository has an
   assetlinks.json (from Google Play Console), it goes to /.well-known/.
   It stops the deploy (and the live site stays as it was) if:
     - the Firebase config line wasn't pasted in (config: null)
     - the code has a mistake in it
     - assetlinks.json is there but isn't valid                            */
const fs = require("fs");
// The app icons (PNG), so the repository needs no extra files
const ICONS = {
  "icon-192.png": "iVBORw0KGgoAAAANSUhEUgAAAMAAAADACAYAAABS3GwHAAADMUlEQVR4Xu3dMW4TQRiA0QRRIwXlACmocoq4oKLgFj4EkZCFFA6RW6SgShEaGkpqipyAggsEiQPsFCvLu/u9VzuW1+tPI83vjM8vL65fziDqVfS64T8BkCYA0gRAmgBIEwBpAiBNAKQJgDQBkCYA0gRAmgBIEwBpAiBNAKQJgDQBkCYA0gRAmgBIEwBpAiBNAKQJgDQBkCYA0gRAmgBIEwBpAiBNAKQJgDQBkCYA0gRAmgBIEwBpAiDt9dqvfr97XvslrNr909WqX78VgDQBkCYA0gRAmgBIEwBpAiBt8XOAb1//Tt6gh8fp+3d3uJl+wLvP8z4Av7/M+/uFuz18n3yFo/vz4dObRV+hFYA0AZAmANIEQJoASBMAaQIg7eRzgLn7yPvdn+PewI3v8//88WvW+zfa5597f4/NCkCaAEgTAGkCIE0ApAmANAGQdvI5wMltfJ+faVYA0gRAmgBIEwBpAiBNAKQJgLSTzwHmfp98dC4Qx7X07/uPWAFIEwBpAiBNAKQJgDQBkCYA0k4+BxgZzQnOzkbnz0+fbz/8/QAmje/PslkBSBMAaQIgTQCkCYA0AZAmANIWPweY6/7pavAU254TjM7/f3ic/n2F8fu3blYA0gRAmgBIEwBpAiBNAKQJgLTNzwFGxvvcy54T2OefxwpAmgBIEwBpAiBNAKQJgDQBkJafA4ycek5gn/+4rACkCYA0AZAmANIEQJoASBMAaeYAM82dE3x8/3byFdTP7Tk2KwBpAiBNAKQJgDQBkCYA0gRAmgBIEwBpAiBNAKQJgDQBkCYA0gRA2vnlxfVL+h0Y2O+eRw9ZtfH/M2ybFYA0AZAmANIEQJoASBMAaQIgLX8u0Gif/+5ws/EPyPTvIG99TmAFIE0ApAmANAGQJgDSBECaAEjLzwFGbg/T++SsmxWANAGQJgDSBECaAEgTAGkCIM25QKRZAUgTAGkCIE0ApAmANAGQJgDSBECaAEgTAGkCIE0ApAmANAGQJgDSBECaAEgTAGkCIE0ApAmANAGQJgDSBECaAEgTAGkCIE0ApAmANAGQJgDSBECaAEgTAGkCIE0ApAmANAGQJgDS/gH00lpLTyxT7QAAAABJRU5ErkJggg==",
  "icon-512.png": "iVBORw0KGgoAAAANSUhEUgAAAgAAAAIACAYAAAD0eNT6AAAJ60lEQVR4Xu3YMU5jVxhA4SFyjUTEAlykYhWmSEUxu2ARjBRZSGYR3oWLqVzYDQ0lNQUroGADREqTYhRmHsxNHM731Xf+uT+Cp6N7dHpy9vIJAEj5JbUtAPAXAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABA0C+6ccHn+mNgTGG+9m4//T/jXeQEAgCABAABBAgAAggQAAAQJAAAIEgAAECQAACBIAABAkAAAgCABAABBAgAAggQAAAQJAAAIEgAAECQAACBIAABAkAAAgCABAABBAgAAggQAAAQJAAAIEgAAEDQL7nwwvt48D7vLZjts9KfVcjFu+G9/jJs90sP1yOnwXV+W+++eeauR36qLq+O3Xot38gIAAEECAACCBAAABAkAAAgSAAAQJAAAIEgAAECQAACAIAEAAEECAACCBAAABAkAAAgSAAAQJAAAIEgAAECQAACAIAEAAEECAACCBAAABAkAAAgSAAAQJAAAIGgW3HmSrzfPk85PcXF1POX4JJfnT5POJzxcJ9bkcN3d3h/u5V4x8lv1f/3GfgReAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAEzYI7c8gerg/5dgAfhhcAAAgSAAAQJAAAIEgAAECQAACAIAEAAEECAACCBAAABAkAAAgSAAAQJAAAIEgAAECQAACAIAEAAEECAACCBAAABAkAAAgSAAAQJAAAIEgAAECQAACAIAEAAEGz4M6TXFwdTzo/xdeb5ynHJ9lsJx0H+Ecjv1Ujv7G8zgsAAAQJAAAIEgAAECQAACBIAABAkAAAgCABAABBAgAAggQAAAQJAAAIEgAAECQAACBIAABAkAAAgCABAABBAgAAggQAAAQJAAAIEgAAECQAACBIAABAkAAAgKBZcOeDcXF1PPAuI2fvh917tVwMmw28zdhvFf8VLwAAECQAACBIAABAkAAAgCABAABBAgAAggQAAAQJAAAIEgAAECQAACBIAABAkAAAgCABAABBAgAAggQAAAQJAAAIEgAAECQAACBIAABAkAAAgCABAABBAgAAgmbBnXmn9W7+zgmv2Q+bvVouhs3m47i7vR+2zGb7NGz22L9LPiIvAAAQJAAAIEgAAECQAACAIAEAAEECAACCBAAABAkAAAgSAAAQJAAAIEgAAECQAACAIAEAAEECAACCBAAABAkAAAgSAAAQJAAAIEgAAECQAACAIAEAAEECAACCZsGdOWDr3Xzg7fbDZq+Wi2Gz+dbd7f2wH8tm+zRs9tjfb5jGCwAABAkAAAgSAAAQJAAAIEgAAECQAACAIAEAAEECAACCBAAABAkAAAgSAAAQJAAAIEgAAECQAACAIAEAAEECAACCBAAABAkAAAgSAAAQJAAAIEgAAECQAACAoFlwZ6LWu/nAzffDZq+Wi2GzR7q7vR82frN9GjZ77O8JHA4vAAAQJAAAIEgAAECQAACAIAEAAEECAACCBAAABAkAAAgSAAAQJAAAIEgAAECQAACAIAEAAEECAACCBAAABAkAAAgSAAAQJAAAIEgAAECQAACAIAEAAEECAACCZsGd4adb7+Y/febf9sNmf/7912GzN9unYbPH/ryhwQsAAAQJAAAIEgAAECQAACBIAABAkAAAgCABAABBAgAAggQAAAQJAAAIEgAAECQAACBIAABAkAAAgCABAABBAgAAggQAAAQJAAAIEgAAECQAACBIAABAkAAAgCABAABBAgAAggQAAAQJAAAIEgAAECQAACBIAABAkAAAgCABAABBAgAAggQAAAQJAAAIEgAAECQAACBIAABAkAAAgCABAABBAgAAggQAAAQJAAAIEgAAECQAACBIAABA0NHpydlLcG+CLs8fg1tzSNa7+SFdhzgvAAAQJAAAIEgAAECQAACAIAEAAEECAACCBAAABAkAAAgSAAAQJAAAIEgAAECQAACAIAEAAEECAACCBAAABAkAAAgSAAAQJAAAIEgAAECQAACAIAEAAEECAACCZsGdOWCX54/DbrdaLobNhh+z/7Fjb7Dezd/wryjzAgAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgaBbcmagvy310c4BveQEAgCABAABBAgAAggQAAAQJAAAIEgAAECQAACBIAABAkAAAgCABAABBAgAAggQAAAQJAAAIEgAAECQAACBIAABAkAAAgCABAABBAgAAggQAAAQJAAAIEgAAEHR0enL2EtwbANK8AABAkAAAgCABAABBAgAAggQAAAQJAAAIEgAAECQAACBIAABAkAAAgCABAABBAgAAggQAAAQJAAAIEgAAECQAACBIAABAkAAAgCABAABBAgAAggQAAAQJAAAIEgAAECQAACBIAABAkAAAgCABAABBAgAAggQAAAQJAAAIEgAAECQAACBIAABAkAAAgCABAABBAgAAggQAAAQJAAAIEgAAECQAACBIAABAkAAAgCABAABBAgAAggQAAAQJAAAIEgAAECQAACBIAABAkAAAgCABAABBAgAAggQAAAQJAAAIEgAAECQAACBIAABAkAAAgCABAABBAgAAggQAAAQJAAAIEgAAECQAACBIAABAkAAAgCABAABBAgAAggQAAAQJAAAIEgAAECQAACBIAABAkAAAgCABAABBAgAAggQAAAQJAAAIEgAAECQAACBIAABAkAAAgCABAABBAgAAggQAAAQJAAAIEgAAECQAACBIAABAkAAAgCABAABBAgAAggQAAAQJAAAI+hP/WlzLEV/OSQAAAABJRU5ErkJggg==",
  "icon-maskable-512.png": "iVBORw0KGgoAAAANSUhEUgAAAgAAAAIACAYAAAD0eNT6AAAJ4UlEQVR4Xu3YMUqsVxiA4WuYWjC4gClSuYqxSGWRXbgIL4RBGBcxu5jCaoqZxsbS2sIVWLgBAwmkSQjo+W8cfZ+n/z/Ppx54OUenJ2ev3wCAlJ9S2wIAfxIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAEzYI78wEuz58+4KfC57TezT/nwflUvAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgaBbcmTe6vXl54xf/tNkOj/i2Wi7Gh/zy+/iMKTxeTzGFA/R9uR8+1RR37uLqePgcfG1eAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABA0C+6ccnvzMrzvxdXx8IzL8+fhGQfj8fpgjsK07u8eph34TlPcuUO5+xwuLwAAECQAACBIAABAkAAAgCABAABBAgAAggQAAAQJAAAIEgAAECQAACBIAABAkAAAgCABAABBAgAAggQAAAQJAAAImgV3puzxurw9wN+8AABAkAAAgCABAABBAgAAggQAAAQJAAAIEgAAECQAACBIAABAkAAAgCABAABBAgAAggQAAAQJAAAIEgAAECQAACBoFtw55eLqeHjf25uX4Rmb7fAIyJjizk1x9/navAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgaBbcmTe6uDp+4xf/ZooZ++FzrJaL4Rnwo01z5+C/eQEAgCABAABBAgAAggQAAAQJAAAIEgAAECQAACBIAABAkAAAgCABAABBAgAAggQAAAQJAAAIEgAAECQAACBIAABA0Cy4M5/Uejef4OT74Rmr5WJ4BtO7v3sYHrrZPg/PmOb/FH48LwAAECQAACBIAABAkAAAgCABAABBAgAAggQAAAQJAAAIEgAAECQAACBIAABAkAAAgCABAABBAgAAggQAAAQJAAAImgV3Jmy9m0+w/X54xmq5GJ7xldzfPQyvs9k+D8+Y5v8DPgcvAAAQJAAAIEgAAECQAACAIAEAAEECAACCBAAABAkAAAgSAAAQJAAAIEgAAECQAACAIAEAAEECAACCBAAABAkAAAiaBXeGIevdfOj7v+yHZ6yWi+EZU7i/exges9k+D8+Y5u8CHV4AACBIAABAkAAAgCABAABBAgAAggQAAAQJAAAIEgAAECQAACBIAABAkAAAgCABAABBAgAAggQAAAQJAAAIEgAAEDQL7gwfbr2bT3CG/fCM3379eXjGZvs8PGOa3wfwFl4AACBIAABAkAAAgCABAABBAgAAggQAAAQJAAAIEgAAECQAACBIAABAkAAAgCABAABBAgAAggQAAAQJAAAIEgAAECQAACBIAABAkAAAgCABAABBAgAAggQAAAQJAAAIEgAAECQAACBIAABAkAAAgCABAABBAgAAggQAAAQJAAAIEgAAECQAACDo6PTk7DW4N7zb5fnTu7/lsK1388M+IEzICwAABAkAAAgSAAAQJAAAIEgAAECQAACAIAEAAEECAACCBAAABAkAAAgSAAAQJAAAIEgAAECQAACAIAEAAEECAACCZsGdCbs8fxrefrVcDM/gUO2HD7bezYdnwP/BCwAABAkAAAgSAAAQJAAAIEgAAECQAACAIAEAAEECAACCBAAABAkAAAgSAAAQJAAAIEgAAECQAACAIAEAAEECAACCZsGdYcj35X7oe4BD4AUAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQUenJ2evwb0BIM0LAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIIEAAAECQAACBIAABAkAAAgSAAAQJAAAIAgAQAAQQIAAIL+AK3fXMtnmXW5AAAAAElFTkSuQmCC",
  "apple-touch-icon.png": "iVBORw0KGgoAAAANSUhEUgAAALQAAAC0CAYAAAA9zQYyAAADD0lEQVR4Xu3dMU4UYRiA4cVYm2A4AIUVp2ALKwtvwSEkMRsTPAS3oLCiwMbG0tqCE1h4AUy0NJmfMLDMvvs8NQs7M2++4svk5+Do8ORuBREvItcBfwmaFEGTImhSBE2KoEkRNCmCJkXQpAiaFEGTImhSBE2KoEkRNCmCJkXQpAiaFEGTImhSBE2KoEkRNCmCJkXQpAiaFEGTImhSBE2KoEkRNCmCJkXQpLzclas5W9/uyldNurw53onrMqFJETQpgiZF0KQImhRBkyJoUhazh/7y+ffkjb26nr7vF5vT6R9483Heg/v5ad7nF+5883XyG46ez7sPrxZxhSY0KYImRdCkCJoUQZMiaFIETcrW9tBz95hn619Pe+Pje+bv337Mun+jPfPc5/tYTGhSBE2KoEkRNCmCJkXQpAialK3toZ9dfM/MPyY0KYImRdCkCJoUQZMiaFIETcrW9tBz36cdncvB01rK+84jJjQpgiZF0KQImhRBkyJoUgRNytb20COjPfVqNTp/ePp84+H50UwaP59lMKFJETQpgiZF0KQImhRBkyJoUhazh57r8uZ48Cvae+rR+c9X19Pna4/v324woUkRNCmCJkXQpAiaFEGTImhSMnvokfGeddl7anvm+zGhSRE0KYImRdCkCJoUQZMiaFL2Zg898tx7anvmx2FCkyJoUgRNiqBJETQpgiZF0KTYQ9/T3D31+7evJ//Svpyb8dRMaFIETYqgSRE0KYImRdCkCJoUQZMiaFIETYqgSRE0KYImRdCkCJqUg6PDk7vUFT3Q2fr2gZ/cDeP3uRtMaFIETYqgSRE0KYImRdCkCJqUvTmXY7Rnvticph7s/6b/D2NlT21CkyJoUgRNiqBJETQpgiZF0KTszR565HwzvadlN5jQpAiaFEGTImhSBE2KoEkRNCnO5SDFhCZF0KQImhRBkyJoUgRNiqBJETQpgiZF0KQImhRBkyJoUgRNiqBJETQpgiZF0KQImhRBkyJoUgRNiqBJETQpgiZF0KQImhRBkyJoUgRNiqBJETQpgiblD0ucWjOi0k/6AAAAAElFTkSuQmCC",
};
const { execSync } = require("child_process");

let terser;
try {
  terser = require("terser");
} catch (e) {
  execSync("npm install --no-save --no-audit --no-fund --loglevel=error terser@5.36.0", { stdio: "inherit" });
  terser = require("terser");
}

(async () => {
  const src = fs.readFileSync("index.html", "utf8").replace(/\r\n/g, "\n");
  const i = src.lastIndexOf("<script>"),
    j = src.indexOf("</script>", i);
  if (i < 0 || j < 0 || src.indexOf("</script>", j + 1) >= 0) throw new Error("couldn't find the app's script in index.html");
  const js = src.slice(i + 8, j);
  if (/config:\s*null\s*,/.test(js)) throw new Error("index.html still says config: null. Paste your Firebase config line in, then upload again.");

  const out = await terser.minify(js, {
    ecma: 2020,
    compress: { passes: 2 },
    mangle: true,
    format: { comments: /^!/ }, // keeps /*! … */ (the copyright line)
  });
  if (!out.code) throw new Error("minify failed");

  const tidy = (html) =>
    html
      .replace(/<!--[\s\S]*?-->/g, "") // HTML comments
      .replace(/<style>([\s\S]*?)<\/style>/g, (m, css) => "<style>" + css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\n\s+/g, "\n").replace(/\n{2,}/g, "\n").trim() + "</style>")
      .replace(/\n\s*\n+/g, "\n");
  const html = tidy(src.slice(0, i)).trimStart() + "<script>" + out.code + "</script>" + tidy(src.slice(j + 9));

  fs.mkdirSync("public", { recursive: true });
  fs.writeFileSync("public/index.html", html);
  console.log(`public/index.html: ${(src.length / 1024).toFixed(0)} KB → ${(html.length / 1024).toFixed(0)} KB`);

  // ---- installable app: manifest, icons, service worker, offline page ----
  const title = ((/<title>([^<]*)<\/title>/.exec(src) || [])[1] || "Cubicle Quest").trim(),
    short = title.length <= 12 ? title : title.split(/\s+/)[0],
    BG = "#14112a";
  fs.mkdirSync("public/icons", { recursive: true });
  Object.entries(ICONS).forEach(([f, b64]) => fs.writeFileSync("public/icons/" + f, Buffer.from(b64, "base64")));
  fs.writeFileSync(
    "public/manifest.webmanifest",
    JSON.stringify(
      {
        id: "./",
        name: title,
        short_name: short,
        description: "A private XP tracker and office games for your team.",
        start_url: "./",
        scope: "./",
        display: "standalone",
        orientation: "any",
        background_color: BG,
        theme_color: BG,
        icons: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          { src: "icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      null,
      2,
    ),
  );
  fs.writeFileSync(
    "public/sw.js",
    `// ${title}: shows offline.html when there's no connection. Nothing else is cached, so updates arrive straight away.
const OFF = "offline-1";
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(OFF).then((c) => c.add("offline.html")));
  self.skipWaiting();
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== OFF).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  if (e.request.mode !== "navigate") return;
  e.respondWith(fetch(e.request).catch(() => caches.match("offline.html")));
});
`,
  );
  const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  fs.writeFileSync(
    "public/offline.html",
    `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><meta name="theme-color" content="${BG}"><title>${esc(title)} · offline</title>
<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:${BG};color:#efe9ff;font:18px/1.5 system-ui,sans-serif;text-align:center;padding:24px;box-sizing:border-box}img{width:96px;height:96px;image-rendering:pixelated}h1{font-size:20px;color:#ffd24a;margin:12px 0 6px}button{margin-top:16px;padding:10px 18px;font:inherit;font-weight:700;background:#ffd24a;color:#14112a;border:0;border-radius:4px;cursor:pointer}</style></head>
<body><div><img src="icons/icon-192.png" alt=""><h1>You're offline</h1><div>${esc(title)} needs an internet connection.<br>Check your Wi-Fi or data, then try again.</div><button onclick="location.reload()">TRY AGAIN</button></div></body></html>`,
  );
  if (fs.existsSync("assetlinks.json")) {
    let al;
    try {
      al = JSON.parse(fs.readFileSync("assetlinks.json", "utf8"));
    } catch (e) {
      throw new Error("assetlinks.json isn't valid JSON. Copy it again from Play Console (Test and release > App integrity > App signing).");
    }
    fs.mkdirSync("public/.well-known", { recursive: true });
    fs.writeFileSync("public/.well-known/assetlinks.json", JSON.stringify(al, null, 2));
    console.log("public/.well-known/assetlinks.json: copied");
  }
  console.log("public/manifest.webmanifest, sw.js, offline.html, icons: written (" + title + ")");
})().catch((e) => {
  console.error("DEPLOY STOPPED: " + (e.message || e));
  process.exit(1);
});
