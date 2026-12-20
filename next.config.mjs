/** @type {import('next').NextConfig} */
const nextConfig={output:"export",trailingSlash:true,images:{unoptimized:true},experimental:{optimizePackageImports:["jszip","modern-gif","heic-to"]},compiler:{removeConsole:{exclude:["error","warn"]}}};
export default nextConfig;
