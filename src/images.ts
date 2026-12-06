/**
 * HOW TO ADD PRODUCT IMAGES
 * Key = product id. Value = list of image links.
 * 1st link = main image (cards, collections, chat). Extra links (max 4 total) fill the gallery on the product page.
 *
 * Option A (recommended): save the photo in the project folder  public/products/  e.g. p1.jpg
 *          then write  '/products/p1.jpg'  below.
 * Option B: paste a direct image link (https://...jpg/.png/.webp). Right-click an image > Copy image address.
 *          Some sites block hotlinking; if it shows a placeholder, use Option A.
 * Leave '' to show a placeholder that tells you which product it is.
 * Comment after each line = what photo to use.
 */
export const IMAGES: Record<string, string[]> = {
  p1: [''], // Oversized Graphic Tee: black, front view
  p2: [''], // Classic Oxford Shirt: white, front view
  p3: [''], // Linen Casual Shirt: beige, front view
  p4: [''], // Ribbed Knit Polo: black, front view
  p5: [''], // Striped Breton Tee: navy/white stripes
  p6: [''], // Satin Cami Top: black, front view
  p7: [''], // 511 Slim Fit Jeans: indigo, full length
  p8: [''], // Wide Leg Trousers: black, full length
  p9: [''], // Pleated Chinos: khaki, full length
  p10: [''], // Cargo Joggers: olive, full length
  p11: [''], // A-Line Midi Skirt: black, full length
  p12: [''], // Washed Denim Jacket: blue, front view
  p13: [''], // Quilted Puffer Jacket: black, front view
  p14: [''], // Wool Blend Blazer: charcoal, front view
  p15: [''], // Zip Hooded Sweatshirt: black, front view
  p16: [''], // Cotton Kurta Set: white, full length
  p17: [''], // Embroidered Anarkali Kurta: red, full length
  p18: [''], // Nehru Jacket: navy, front view
  p19: [''], // Chikankari Straight Kurta: white, full length
  p20: [''], // Dry-Fit Training Tee: black, front view
  p21: [''], // Compression Gym Shorts: black, front view
  p22: [''], // High-Waist Yoga Leggings: black, full length
  p23: [''], // Floral Wrap Midi Dress: red floral, full length
  p24: [''], // Little Black Dress: black, full length
}
