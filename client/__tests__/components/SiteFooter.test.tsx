import { render, screen } from "@testing-library/react";
import Footer from "@/components/Footer";
import SiteFooter from "@/components/SiteFooter";
jest.mock("next/navigation", () => ({ usePathname: jest.fn() }));
import { usePathname } from "next/navigation";
it("keeps the existing dark footer by default", () => {
  render(<Footer />);
  expect(screen.getByRole("contentinfo")).toHaveClass(
    "bg-ch-midnite",
    "text-ch-lite",
  );
  expect(screen.getByRole("img", { name: "CultureHub logo" })).toHaveAttribute(
    "src",
    expect.stringContaining("ch_logo_large_lite"),
  );
});
it.each(["/read", "/read/article", "/watch/other", "/community", "/watch"])(
  "applies the Watch treatment only to exact /watch: %s",
  (pathname) => {
    jest.mocked(usePathname).mockReturnValue(pathname);
    render(<SiteFooter />);
    expect(screen.getAllByRole("contentinfo")).toHaveLength(1);
    expect(screen.getByRole("contentinfo")).toHaveAttribute(
      "data-variant",
      pathname === "/watch" ? "watch" : "default",
    );
  },
);
