"use client";

import { Heart, Share2, Star } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function StoreSocialActions({
  storeName,
  storeUrl,
  rating,
  reviewCount,
  followers,
}: {
  storeName: string;
  storeUrl: string;
  rating: number;
  reviewCount: number;
  followers: number;
}) {
  const [following, setFollowing] = useState(false);
  const ratingLabel = useMemo(
    () => `${rating.toFixed(1)} dari ${reviewCount} review`,
    [rating, reviewCount],
  );
  const absoluteUrl =
    typeof window !== "undefined"
      ? new URL(storeUrl, window.location.origin).toString()
      : storeUrl;

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: storeName,
          url: absoluteUrl,
        });
      } else {
        await navigator.clipboard.writeText(absoluteUrl);
      }
      toast.success("Link toko siap dibagikan.");
    } catch {
      toast.error("Link toko belum berhasil dibagikan.");
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Badge variant="outline" className="gap-1.5">
        <Star className="size-3.5 fill-current" aria-hidden="true" />
        {ratingLabel}
      </Badge>
      <Badge variant="secondary">{followers} followers</Badge>
      <Button
        type="button"
        variant={following ? "accent" : "outline"}
        size="sm"
        onClick={() => {
          setFollowing((value) => !value);
          toast.success(
            following
              ? "Toko dihapus dari daftar favorit."
              : "Toko masuk ke daftar favorit Anda.",
          );
        }}
      >
        <Heart className="size-4" aria-hidden="true" />
        {following ? "Mengikuti" : "Follow toko"}
      </Button>
      <Button type="button" variant="outline" size="sm" onClick={handleShare}>
        <Share2 className="size-4" aria-hidden="true" />
        Share toko
      </Button>
    </div>
  );
}
