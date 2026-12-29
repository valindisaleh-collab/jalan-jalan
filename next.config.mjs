/** @type {import('next').NextConfig} */
const nextConfig = {
  // Halaman lama "Pernah Aku Datangi" dan "Wajib Coba" sekarang jadi satu di /destinasi
  async redirects() {
    return [
      { source: "/dikunjungi", destination: "/destinasi", permanent: false },
      { source: "/rekomendasi", destination: "/destinasi?must=1", permanent: false },
    ];
  },
};
export default nextConfig;
