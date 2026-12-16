/** @type {import('next').NextConfig} */
const nextConfig={output:"export",trailingSlash:true,images:{unoptimized:true},experimental:{optimizePackageImports:["jszip","modern-gif","heic2any"]},compiler:{removeConsole:false}};
export default nextConfig;
