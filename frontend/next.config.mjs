/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'm.media-amazon.com',
      },
      {
         protocol: 'https',
         hostname: 'static-assets-web.flixcart.com',
      },
      {
         protocol: 'https',
         hostname: 'images.unsplash.com',
      },
      {
         protocol: 'https',
         hostname: 'logo.clearbit.com',
      },
      {
         protocol: 'https',
         hostname: 'upload.wikimedia.org',
      }
    ],
  },
};

export default nextConfig;
