import Image from "next/image";
import { urlFor } from "@/sanity/url";
import { getImageDimensions } from "@sanity/asset-utils";
import type { SanityImageSource } from "@sanity/image-url";

type ImageComponentProps = {
  image: SanityImageSource;
  className?: string;
  width?: number | `${number}`;
  height?: number | `${number}`;
  fill?: boolean;
  objectFit?: "contain" | "cover" | "fill" | "none" | "scale-down";
  cropTo?: [number, number];
  maxWidth?: number;
};

export default function SanityImage({
  image,
  className = "",
  width,
  height,
  fill,
  objectFit,
  cropTo,
  maxWidth,
}: ImageComponentProps) {
  const source = urlFor(image);
  const imageUrl = cropTo
    ? source
        ?.width(cropTo[0])
        .height(cropTo[1])
        .fit("crop")
        .auto("format")
        .url()
    : maxWidth
      ? source?.width(maxWidth).fit("max").auto("format").url()
      : source?.url();
  const imageDimensions = imageUrl ? getImageDimensions(imageUrl) : null;

  if (!imageUrl) return null;

  const imageWidth = width !== undefined ? width : imageDimensions?.width;
  const imageHeight = height !== undefined ? height : imageDimensions?.height;

  return (
    <Image
      unoptimized={!!cropTo || !!maxWidth}
      src={imageUrl}
      alt={typeof image === "object" && "alt" in image ? image.alt || "" : ""}
      width={fill ? undefined : imageWidth}
      height={fill ? undefined : imageHeight}
      fill={fill}
      className={className}
      style={objectFit ? { objectFit } : undefined}
    />
  );
}
