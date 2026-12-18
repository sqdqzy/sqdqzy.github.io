/**
 * build-single.js — 把 ES module 工程打包成「单文件自包含」index.html
 *
 * 背景：3d / film 两个工程用 ES module + importmap，浏览器在 file:// 协议下
 * 会对外部 module 脚本做 CORS 校验并直接拒绝（origin 'null'），导致双击
 * 打开只剩加载遮罩。本脚本把 three.js 与全部 src/*.js 内联进一个 HTML，
 * 让工程在 file:// 与 http:// 下都能直接打开。
 *
 * 用法：
 *   node tools/build-single.js          # 生成 index.html
 *   node tools/build-single.js --out dist/index.html
 *
 * 依赖：esbuild（在 MC模组汉化与3D展示/three_showcase/node_modules 下）。
 * 若路径不存在，请先在任意目录 npm i esbuild，再改 ESBUILD_PATH。
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const ENTRY = path.join(SRC, 'main.js');
const VENDOR = path.join(ROOT, 'vendor', 'three');

/* ---- 定位 esbuild ---- */
const ESBUILD_CANDIDATES = [
  path.join(ROOT, 'node_modules', 'esbuild'),
  'C:/Users/zyh13/Desktop/桌面上的文件夹/编程/MC模组汉化与3D展示/three_showcase/node_modules/esbuild',
];
let esbuild = null;
for (const c of ESBUILD_CANDIDATES) {
  try {
    esbuild = require(c);
    break;
  } catch (e) { /* 继续找下一个 */ }
}
if (!esbuild) {
  console.error('找不到 esbuild。请先 npm i esbuild，或修改 ESBUILD_CANDIDATES。');
  process.exit(1);
}

/* ---- importmap 别名 → 真实路径 ---- */
const threeAlias = {
  name: 'three-alias',
  setup(build) {
    build.onResolve({ filter: /^three$/ }, () => ({
      path: path.join(VENDOR, 'build', 'three.module.js'),
    }));
    build.onResolve({ filter: /^three\/addons\// }, (args) => ({
      path: path.join(VENDOR, 'examples', 'jsm', args.path.replace('three/addons/', '')),
    }));
  },
};

/* ---- 打包 ---- */
async function bundle() {
  const res = await esbuild.build({
    entryPoints: [ENTRY],
    bundle: true,
    // 用 esm 而不是 iife：源码里有顶层 await，iife 不支持。
    // 最终产物以内联 <script type="module"> 注入 HTML，file:// 下可用。
    format: 'esm',
    target: ['chrome100'],
    minify: true,
    write: false,
    plugins: [threeAlias],
  });
  return res.outputFiles[0].text;
}

/* ---- 把 HTML 模板改成「单文件」形态 ---- */
function inlineHtml(html, js) {
  let out = html;

  // 1) 删掉 importmap —— three 已被内联，importmap 不再需要
  out = out.replace(/<script type="importmap">[\s\S]*?<\/script>\s*/g, '');

  // 2) 把 <script type="module" src="./src/main.js"></script> 换成内联 bundle
  const scriptTag = /<script type="module"\s+src="\.\/src\/main\.js"><\/script>/;
  if (!scriptTag.test(out)) {
    console.error('模板里找不到 <script type="module" src="./src/main.js">，请检查 index.html。');
    process.exit(1);
  }
  // </script> 出现在 JS 字符串里会提前闭合标签，统一转义
  const safe = js.replace(/<\/script>/gi, '<\\/script>');
  out = out.replace(scriptTag, () => `<script type="module">\n${safe}\n</script>`);

  return out;
}

async function main() {
  const args = process.argv.slice(2);
  let outPath = path.join(ROOT, 'index.html');
  const i = args.indexOf('--out');
  if (i >= 0 && args[i + 1]) outPath = path.resolve(ROOT, args[i + 1]);

  const js = await bundle();
  const tpl = fs.readFileSync(path.join(ROOT, 'index.template.html'), 'utf8');
  const html = inlineHtml(tpl, js);

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html, 'utf8');
  console.log('生成 ' + outPath + '  ' + (html.length / 1024).toFixed(0) + ' KB');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
