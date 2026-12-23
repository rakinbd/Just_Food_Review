import { route } from "@/lib/api";
import { wishlistSchema } from "@/validations";
import { toggleWishlist, listWishlist } from "@/services/wishlist.service";

export const GET = route({ roles: ["reviewer"] }, async ({ user }) => ({ items: await listWishlist(user.id) }));
export const POST = route({ roles: ["reviewer"], schema: wishlistSchema }, ({ user, body }) => toggleWishlist(user.id, body.restaurant));
