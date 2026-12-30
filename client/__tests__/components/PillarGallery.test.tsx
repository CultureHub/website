import { fireEvent, render, screen } from "@testing-library/react";
import { PillarGallery } from "@/components/Education/PillarGallery";
const pillars = [
  "Art in a Global Context",
  "Interdisciplinary Collaboration",
  "Development of New Forms",
  "Convergence of Art, Technology, and Science",
  "Ecology and Sustainability",
].map((label) => ({
  _key: label,
  label,
  image: { alt: label, asset: null, crop: null, hotspot: null, credits: null },
}));
it("selects on hover, focus and tap, retaining selection on exit", () => {
  const { rerender } = render(<PillarGallery pillars={pillars} />);
  const button = (name: string) => screen.getByRole("button", { name });
  const second = button(pillars[1].label);
  fireEvent.pointerEnter(second, { pointerType: "mouse" });
  fireEvent.pointerLeave(second);
  expect(second).toHaveAttribute("aria-pressed", "true");
  fireEvent.focus(button("Pillar 3"));
  expect(screen.getByText("Development of New Forms")).toBeVisible();
  fireEvent.click(second);
  expect(button("Pillar 2")).toHaveAttribute("aria-current", "true");
  fireEvent.click(button("Pillar 5"));
  fireEvent.click(button("Pillar 2"));
  rerender(<PillarGallery pillars={pillars.filter((p) => p !== pillars[1])} />);
  expect(button("Pillar 1")).toHaveAttribute("aria-current", "true");
});
