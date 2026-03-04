/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: process.env.SITE_URL || 'https://datalens-ai.vercel.app',
  generateRobotsTxt: true,
};
