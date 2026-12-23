import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { join, basename, dirname, resolve, sep } from 'node:path';
import assert from 'node:assert/strict';

const read = p => readFileSync(p, 'utf8').replaceAll('\r\n', '\n');
const git = (...args) => execFileSync('git', args, {encoding:'utf8'}).trim();
const reference = '_posts/tinder/2026-12-18-tinder-nearby.md';
const sheet = 'assets/css/product.css';
const componentPaths = ':(glob)_includes/product-*';
const components = readdirSync('_includes').filter(n => n.startsWith('product-')).map(n => '_includes/'+n);
const shared = [sheet, ...components];
const productUi = '^product_ui: true$';
const css = read(sheet);
const tokens = Object.fromEntries([...css.matchAll(/--ui-([\w-]+):\s*([^;]+);/g)].map(m => [m[1],m[2]]));
const theme = dark => Object.fromEntries(Object.entries(tokens).map(([k,v]) => {
  const pair = v.match(/^light-dark\(([^,]+),\s*(.+)\)$/);
  return [k, pair ? pair[dark ? 2 : 1] : v];
}));
function luminance(hex) {
  assert.match(hex, /^#(?:[\da-f]{3}|[\da-f]{6})$/i);
  const rgb = hex.slice(1).match(hex.length===4 ? /./g : /../g).map(c => parseInt(c.padEnd(2,c),16)/255)
    .map(v => v<=.04045 ? v/12.92 : ((v+.055)/1.055)**2.4);
  return rgb[0]*.2126 + rgb[1]*.7152 + rgb[2]*.0722;
}
function contrast(a,b) {
  const [lo,hi] = [a,b].map(luminance).sort((x,y)=>x-y);
  return (hi+.05)/(lo+.05);
}
function inspect(source, name) {
  const body = source.replace(/```[\s\S]*?```|<!--[\s\S]*?-->/g,'');
  for (const [rule,re] of [
    ['색상 토큰', /(?:\b(?:fill|stroke)\s*=\s*["'](?!none|currentColor|var\()|(?:^|[\s:("'=])#[a-f\d]{3,8}\b|\b(?:rgb|hsl)a?\()/i],
    ['그라데이션', /(?:linear|radial|conic)-?gradient/i],
    ['그림자', /(?:box-?shadow|text-?shadow|drop-shadow|feDropShadow)/i],
    ['입체 테두리', /<rect [^>]*?x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"[^>]*\/>\s*<rect [^>]*?x="\1" y="(?!\2")([\d.]+)" width="\3" height="\4"/g]
  ]) {
    if (rule==='입체 테두리') {
      for (const m of body.matchAll(re)) {
        assert(Math.abs(m[2]-m[5])>7, name+' '+rule);
      }
    } else assert(!re.test(body), name+' '+rule);
  }
}
function inspectExplanation(source,name,template) {
  // shortcut: 직접 쓴 TSX만 검사한다. 동적 JSX가 필요해지면 구문 트리로 전환한다.
  const body=source.replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm,'');
  const imp=body.match(/\bimport\s*\{[^}]*\bEditorial\b[^}]*\}\s*from\s*['"]([^'"]+)['"]/);
  assert(imp && resolve(dirname(name),imp[1].replace(/\.tsx$/,''))===resolve(template),name+' templates/Editorial 직접 import 필요');
  const tags=[...body.matchAll(/(?<![\w$])<([a-zA-Z_$][\w$.-]*)(?=[\s/>])/g)];
  assert(tags.length && tags.every(m=>m[1]==='Editorial') && !/\bcreateElement\s*\(/.test(body),name+' 설명 장면은 <Editorial/>만 사용');
  assert(!/\b(?:style|className|color|background(?:Color)?|border(?:Radius)?|fill|stroke)\s*[:=]|\{\s*\.\.\./.test(body),name+' 스타일·색상 덮어쓰기 금지');
}
function checkShorts(dir) {
  assert(dir,'쇼츠 프로젝트 경로 필요');
  assert.equal(read(join(dir,'product-tokens.ts')),videoTokens,'공통 토큰 갱신 필요');
  const src=join(dir,'src');
  const sources=readdirSync(dir).filter(p=>/\.tsx$/.test(p)).map(p=>join(dir,p));
  if(existsSync(src)) {
    for(const p of readdirSync(src,{recursive:true})) if(/\.tsx$/.test(p)) sources.push(join(src,p));
  }
  const explain=sources.filter(p=>p.startsWith(join(src,'explain')+sep));
  if(explain.length) {
    const template=join(src,'templates','Editorial');
    for(const file of ['Editorial.tsx','layout.ts','Scene.tsx']) {
      const copy=join(src,'templates',file);
      assert(existsSync(copy) && read(copy)===read('docs/video-templates/'+file),copy+' 공통 설명 템플릿 복사 필요');
    }
    for(const p of explain) inspectExplanation(read(p),p,template);
  }
  assert(sources.some(p=>/import\s+.*from\s+['"][^'"]*product-tokens['"]/.test(read(p))),'쇼츠에서 product-tokens import 필요');
  for(const p of sources) inspect(read(p),p);
}
function run(cmd,...args) {
  const r=cmd==='bundle' && process.platform==='win32'
    ? spawnSync('cmd.exe',['/d','/c','bundle exec jekyll build'],{stdio:'inherit'})
    : spawnSync(cmd,args,{stdio:'inherit'});
  if(r.status!==0) throw r.error || Error(cmd+' 검사 실패');
}
const [mode,...args]=process.argv.slice(2);
const forVideo=mode==='--video' || mode==='--review-video';
function review(path,files,reviewer) {
  const h=createHash('sha256');
  for(const p of files) h.update(p).update('\0').update(/\.(mp4|webp|png|jpg)$/i.test(p)?readFileSync(p):read(p));
  const hash=h.digest('hex');
  const record=git('rev-parse','--git-path','design-'+basename(path)+'.json');
  if(reviewer) {
    assert(reviewer.trim().length>=8,'독립 검수자와 확인한 장면 기록 필요');
    writeFileSync(record,JSON.stringify({hash,reviewer,date:new Date().toISOString()}));
  }
  assert(existsSync(record) && JSON.parse(read(record)).hash===hash, path+' 독립 디자인 검수 필요 (변경 또는 미검수). _design/index.md 확인');
}
for(const dark of [false,true]) {
  const t=theme(dark);
  for(const bg of [t.surface,t.canvas,t.highlight,t.water,t.land,t.district])
    assert(contrast(t.text,bg)>=4.5,'본문 대비 부족 '+bg);
  for(const bg of [t.inverse,t.selected]) assert(contrast('#fff',bg)>=4.5,'반전 대비 부족 '+bg);
}
for(const p of components) inspect(read(p),p);
const videoTheme = dark => ({ ...theme(dark), toss: '#3182f6', font: '"LINE Seed Sans KR", sans-serif' });
const videoThemes = {light:videoTheme(false),dark:videoTheme(true)};
const videoTokens='// Generated by _design/check.mjs from assets/css/product.css\nexport const ui = '+JSON.stringify(videoThemes,null,2)+' as const;\n';
if(mode==='--install') {
  writeFileSync(git('rev-parse','--git-path','hooks/pre-commit'),'#!/bin/sh\nexec node _design/check.mjs --staged\n',{flag:'wx',mode:0o755});
} else if(mode==='--self-test') {
  const caller="import {Editorial} from '../../templates/Editorial';\n";
  const checkCaller=s=>inspectExplanation(s,'src/explain/demo/Example.tsx','src/templates/Editorial');
  checkCaller(caller+'export const Demo: React.FC<Props>=()=> <Editorial accent="toss" mode="merge"/>');
  assert.throws(()=>checkCaller(caller.replace('../../','../')+'<Editorial/>'));
  assert.throws(()=>checkCaller('<Editorial/>'));
  assert.throws(()=>checkCaller(caller));
  assert.throws(()=>checkCaller(caller+'<Card/>'));
  for(const bad of ['<div/>','<PhotoCard/>','<Editorial style={{}}/>','<Editorial className="card"/>','<Editorial color="red"/>','<Editorial {...props}/>'])
    assert.throws(()=>checkCaller(caller+'<Editorial/>'+bad));
  for(const bad of ['fill="#abc"','linear-gradient(red,blue)','boxShadow: x','<rect x="3" y="7" width="2" height="3"/><rect x="3" y="4" width="2" height="3"/>'])
    assert.throws(()=>inspect(bad,'fixture'));
  assert(contrast('#333','#444')<4.5);
  assert.equal(videoThemes.light.font, '"LINE Seed Sans KR", sans-serif');
  assert.equal(videoThemes.dark.font, videoThemes.light.font);
  inspect('<rect x="3" y="7" width="2" height="3"/><rect x="3" y="40" width="2" height="3"/>','fixture');
} else if(mode==='--tokens') {
  writeFileSync(join(args[0],'product-tokens.ts'),videoTokens);
} else if(mode==='--check-shorts') {
  checkShorts(args[0]);
} else if(forVideo) {
  const [movie,dir,reviewer]=args;
  const folder = dirname(resolve(movie));
  if (dirname(folder) === resolve('_motion') && !basename(folder).endsWith('-long')) {
    const {requirePlan} = await import('../scripts/shorts-plan.mjs');
    requirePlan(folder);
  }
  if(mode==='--review-video') {
    assert(reviewer,'영상 검수자·장면 기록 필요');
    const song=basename(folder).replace(/-long$/,'');
    const record=join('_songs',song,'language-song.json');
    if(folder===resolve('_motion',song+'-long') && existsSync(record)) {
      execFileSync(process.execPath,['scripts/language-song.mjs','status',song]);
      const {done}=JSON.parse(read(record));
      assert(done[4]?.step==='05' && done[4].session!==done[3].session,'전곡 독립 검수 필요');
      assert(read(join('_songs',song,'05-review.md')).trimEnd().endsWith('판정: 통과'),'전곡 검수 통과 필요');
      assert.equal(resolve(dir),dirname(resolve(done[3].media)),'전곡 원본 폴더 불일치');
      assert.equal(createHash('sha256').update(readFileSync(movie)).digest('hex'),done[3].sha256,'검수한 전곡과 사본 불일치');
    } else checkShorts(dir);
  }
  review(movie,[movie,sheet],mode==='--review-video'?reviewer:null);
} else {
  let posts=args;
  if(mode==='--ci') {
    posts=git('grep','-l',productUi,'--','_posts/**/*.md').split('\n');
    if(args[0] && !/^0+$/.test(args[0])) {
      const added=git('-c','core.quotepath=false','diff','--name-only','--diff-filter=A',args[0],'HEAD','--','_posts').split('\n');
      posts.push(...added.filter(p=>/\d{4}-\d\d-\d\d-.+\.md$/.test(p)));
    }
    posts.push(reference);
  } else if(mode==='--staged') {
    const changed=git('-c','core.quotepath=false','diff','--cached','--name-only','--diff-filter=ACMR').split('\n');
    const added=git('-c','core.quotepath=false','diff','--cached','--name-only','--diff-filter=A').split('\n');
    posts=changed.filter(p=>/^_posts\/.+\d{4}-\d\d-\d\d-.+\.md$/.test(p) &&
      (added.includes(p)||p===reference||/^product_ui: true$/m.test(read(p))||/^product_ui: true$/m.test(git('show','HEAD:'+p))));
    const sharedChanged=git('diff','--cached','--no-renames','--name-only','--',sheet,componentPaths);
    if(sharedChanged) {
      try {
        posts.push(...git('grep','--cached','-l','-z',productUi,'--','_posts/**/*.md').split('\0').filter(Boolean));
      } catch(error) {
        if(error.status!==1) throw error;
      }
    }
    if(!posts.length) process.exit(0);
    const stagedComponents=git('ls-files','-z','--',componentPaths).split('\0').filter(Boolean);
    assert.deepEqual(stagedComponents.sort(),[...components].sort(),'공통 부품 작업본과 스테이지 불일치');
    for(const p of [...shared,...posts]) assert.equal(git('rev-parse',':'+p),git('hash-object',p),p+' 작업본과 스테이지 불일치');
  } else assert(['--check','--review','--verify'].includes(mode) && args.length,'_design/index.md 참조');
  if(mode==='--review') {
    assert(args[1],'독립 검수자와 장면 기록 필요');
    posts=[args[0]];
  }
  posts=[...new Set(posts)];
  for(const p of posts) {
    const s=read(p);
    assert(/^product_ui: true$/m.test(s),p+' product_ui: true 필요');
    inspect(s,p);
    const images=[...new Set([...s.matchAll(/\/(assets\/images\/[\w./-]+\.(?:webp|png|jpg))/g)].map(m=>m[1]))];
    if(mode==='--staged') for(const img of images) assert.equal(git('rev-parse',':'+img),git('hash-object',img),img+' 스테이지 확인');
    if(mode!=='--check' && mode!=='--ci') review(p,[p,...shared,...images],mode==='--review'?args[1]:null);
  }
  if(mode==='--staged'||mode==='--verify') {
    run(process.execPath,'scripts/check-posts.mjs',...posts);
    run('bundle','exec','jekyll','build');
    run(process.execPath,'scripts/check-diagrams.mjs',...posts);
  }
}
console.log('디자인 검사 통과',mode);
