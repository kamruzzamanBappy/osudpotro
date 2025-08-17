import Image from "next/image";
import { useEffect, useState } from "react";
import { RootThumbImgUrl } from "../constants/const";
import { imageLoader, shimmer, toBase64 } from "../helpers/utils";

const CustomImage = ({
  alt,
  Src,
  width,
  height,
  fullurl = false,
  ...props
}) => {
  const [src, setSrc] = useState(`${RootThumbImgUrl}${Src}`);

  useEffect(() => {
    if (fullurl) {
      setSrc(Src);
    }
  }, []);

  return (
    <Image
      {...props}
      width={width}
      objectFit="cover"
      height={height}
      alt={alt}
      loader={imageLoader}
      src={src}
      blurDataURL={`data:image/svg+xml;base64,${toBase64(
        shimmer(width, height)
      )}`}
      placeholder="blur"
      onError={() => setSrc("/assets/images/osudpotro-logo-placeholder.webp")}
    />
  );
};

export default CustomImage;
