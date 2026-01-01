import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";
import { appCache } from "./cache/cache";

const product = {
  id: 1,
  title: "Aurora Phone",
  description: "A sharp device for creators.",
  price: 999,
  category: "smartphones",
  thumbnail: "https://dummyjson.com/image/i/products/1/thumbnail.jpg",
  rating: 4.6,
  stock: 14,
  brand: "Acme",
};

const productListResponse = {
  products: [product],
  total: 1,
  limit: 100,
  skip: 0,
};

const originalFetch = global.fetch;

beforeEach(() => {
  appCache.clear();
  global.fetch = jest.fn((url) => {
    if (url.includes("/products/1")) {
      return Promise.resolve({
        ok: true,
        status: 200,
        json: async () => product,
      });
    }
    if (url.includes("/products/categories")) {
      return Promise.resolve({
        ok: true,
        status: 200,
        json: async () => [product.category],
      });
    }
    if (url.includes("/products")) {
      return Promise.resolve({
        ok: true,
        status: 200,
        json: async () => productListResponse,
      });
    }
    return Promise.reject(new Error("Unknown endpoint"));
  });
});

afterEach(() => {
  jest.resetAllMocks();
  appCache.clear();
});

afterAll(() => {
  global.fetch = originalFetch;
});

it("navigates from feed to detail and updates wishlist", async () => {
  render(<App />);

  const title = await screen.findByText(product.title);
  await userEvent.click(title);

  await waitFor(() => {
    expect(screen.getByText(product.brand)).toBeInTheDocument();
  });

  const wishlistButton = screen.getByRole("button", {
    name: /aurora phone/i,
  });
  await userEvent.click(wishlistButton);

  expect(
    screen.getByLabelText("Wishlist count", { exact: false })
  ).toHaveTextContent("1");
});
