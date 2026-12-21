const S = require(`./sites/${process.env.SITE || 'a'}.json`);
/** @type {import('next').NextConfig} */
module.exports = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  env: { SLIM: S.slim ? '1' : '' },   // lib/link.tsx 가 본다 (서버 용량 시험, 2026-12-21)
};
