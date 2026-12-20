/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  reactCompiler: true,
  // Keep PDF.js external on the Node.js server so its worker resolves
  // from the installed package instead of a generated Next.js chunk.
  serverExternalPackages: ["pdfjs-dist"],
};

export default nextConfig;
