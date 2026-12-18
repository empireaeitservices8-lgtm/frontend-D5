import type { NextConfig } from "next";

const backendOrigin = (
  process.env.BACKEND_ORIGIN ||
  (process.env.NODE_ENV === "development"
    ? "http://localhost:5006"
    : "https://backend-d5.onrender.com")
).replace(/\/+$/, "");

const cloudinaryCloudName = (
  process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "bvwrji7t"
).trim();

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: `/${cloudinaryCloudName}/image/upload/**`,
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: "/api/v1/:path*",
        destination: `${backendOrigin}/api/v1/:path*`,
      },
    ];
  },
};

export default nextConfig;