import { fireEvent, render, screen } from "@testing-library/react";
import VideoThumbnail from "@/components/Editorial/VideoThumbnail";
import { makeVideo } from "../../fixtures/watch";
jest.mock("@/sanity/url", () => ({
  urlFor: () => ({
    width: () => ({
      auto: () => ({
        url: () => "https://cdn.sanity.io/images/test/production/custom.jpg",
      }),
    }),
  }),
}));
it("uses the independent upload then bounded YouTube fallbacks and stops on failure", () => {
  const video = makeVideo({
    thumbnail: {
      asset: { _ref: "image-asset-100x100-jpg", _type: "reference" },
      alt: "Custom artwork",
      crop: null,
      hotspot: null,
      credits: null,
    },
  });
  const { rerender } = render(<VideoThumbnail video={video} />);
  let img = screen.getByAltText("Custom artwork");
  expect(img.getAttribute("src")).toContain("custom.jpg");
  fireEvent.error(img);
  img = screen.getByRole("img");
  expect(img.getAttribute("src")).toContain("hqdefault");
  fireEvent.error(img);
  img = screen.getByRole("img");
  expect(img.getAttribute("src")).toContain("mqdefault");
  fireEvent.error(img);
  expect(screen.getByRole("img")).toHaveAccessibleName(
    "Thumbnail unavailable for Chao Bing",
  );
  expect(document.querySelector("img")).toBeNull();
  rerender(<VideoThumbnail video={makeVideo({ youtubeId: "aqz-KE-bpKQ" })} />);
  expect(screen.getByRole("img").getAttribute("src")).toContain("aqz-KE-bpKQ");
});
