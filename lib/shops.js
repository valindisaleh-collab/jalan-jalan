export const SHOPS = ["Shopee", "Tokopedia", "TikTok Shop", "Lazada", "Blibli", "Amazon", "Lainnya"];

export const SHOP_COLORS = {
  Shopee: "#ee4d2d",
  Tokopedia: "#03ac0e",
  "TikTok Shop": "#111111",
  Lazada: "#0f146d",
  Blibli: "#0095da",
  Amazon: "#ff9900",
  Lainnya: "#64748b",
};

export function detectShop(url = "") {
  const u = url.toLowerCase();
  if (u.includes("shopee") || u.includes("shp.ee")) return "Shopee";
  if (u.includes("tokopedia") || u.includes("tokopedia.link")) return "Tokopedia";
  if (u.includes("tiktok")) return "TikTok Shop";
  if (u.includes("lazada") || u.includes("lzd.co")) return "Lazada";
  if (u.includes("blibli")) return "Blibli";
  if (u.includes("amazon") || u.includes("amzn")) return "Amazon";
  return "Lainnya";
}
