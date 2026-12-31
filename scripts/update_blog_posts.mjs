// 블로그 RSS 를 읽어 최근 30일 글 목록을 만든다. RSS 는 최근 50개만 주므로 이전 목록에 이어 붙인다.
// 실행: node scripts/update_blog_posts.mjs [저장할 파일]   (기본 data/blog_posts.json)
import fs from 'node:fs';
import path from 'node:path';

const BLOG = 'https://blog.naver.com/zzaantech';
const RSS = 'https://rss.blog.naver.com/zzaantech.xml';
const out = process.argv[2] || 'data/blog_posts.json';
const DAYS = 30;

const res = await fetch(RSS, { signal: AbortSignal.timeout(20000) });
if (!res.ok) throw new Error(`RSS ${res.status}`);
const xml = await res.text();
const tag = (item, name) =>
  (item.match(new RegExp(`<${name}>\\s*(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?\\s*</${name}>`))?.[1] || '').trim();
const fresh = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, item]) => ({
  category: tag(item, 'category'),
  link: tag(item, 'link').split('?')[0],
  date: new Date(tag(item, 'pubDate')),
})).filter(p => p.link.startsWith(`${BLOG}/`) && !Number.isNaN(p.date.getTime()))
  .map(p => ({ ...p, date: p.date.toISOString() }));
if (!fresh.length) throw new Error('RSS 에 글이 없어 목록을 그대로 둡니다');

let old = [];
try { old = JSON.parse(fs.readFileSync(out, 'utf8')).posts; } catch {}
const since = new Date(Date.now() - DAYS * 86400000).toISOString();
const byLink = new Map([...old, ...fresh].map(p => [p.link, p]));
const posts = [...byLink.values()].filter(p => p.date >= since).sort((a, b) => b.date.localeCompare(a.date));

if (JSON.stringify(posts) !== JSON.stringify(old)) {
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify({ posts }) + '\n');
}
console.log(`글 ${posts.length}개`);
