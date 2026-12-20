// /** @type {import('next').NextConfig} */
// const nextConfig = {
//   /* config options here */
//   reactCompiler: true,
//   // Keep PDF.js external on the Node.js server so its worker resolves
//   // from the installed package instead of a generated Next.js chunk.
//   serverExternalPackages: ["pdfjs-dist"],
// };

// export default nextConfig;



/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,

  // Keep PDF.js external on the Node.js server.
  serverExternalPackages: ["pdfjs-dist"],

  // Explicitly include the PDF.js worker in Vercel's serverless bundle.
  outputFileTracingIncludes: {
    "/api/statements/extract": [
      "./node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs",
    ],
  },
};

export default nextConfig;
