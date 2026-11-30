// @vitest-environment jsdom
import { test, expect, describe, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import '@testing-library/jest-dom';

import { getCarBrands, getCarModels } from './lib/api';
import App from './App';
import Home from './routes/Home';

vi.mock("./lib/api", () => ({
  getCarBrands: vi.fn(),
  getCarModels: vi.fn(),
}));

const mockData = {
    makes: [
        { make: 'Toyota', models: ['Camry', 'Corolla'] },
        { make: 'Honda', models: ['Civic', 'Accord'] },
    ],
    models: [
        { model: "Toyota Camry", image_urls: "camry.jpg" },
        { model: "Toyota Corolla", image_urls: "corolla.jpg" },
    ],
}

beforeEach(() => {
  vi.clearAllMocks();

  window.scrollTo = vi.fn();

  getCarBrands.mockResolvedValue(mockData);
  getCarModels.mockResolvedValue(mockData.models);
});

// test cards for makes/models
describe('Home page cards', () => {
  test("renders make cards on Home page", async () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route path="/" element={<Home type="home" />} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText(/Toyota/i))
      .toBeInTheDocument();

    expect(screen.getByText(/Honda/i))
      .toBeInTheDocument();
  });

  test("renders model cards for a specific make", async () => {
    render(
      <MemoryRouter initialEntries={["/Toyota"]}>
        <Routes>
          <Route path="/:make" element={<Home type="model" />} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText(/Camry/i))
      .toBeInTheDocument();

    expect(screen.getByText(/Corolla/i))
      .toBeInTheDocument();

    expect(getCarModels).toHaveBeenCalledWith("Toyota", expect.any(AbortSignal));
  });

  test("displays the correct number of models", async () => {
    render(
      <MemoryRouter initialEntries={["/Toyota"]}>
        <Routes>
          <Route path="/:make" element={<Home type="model" />} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText("2"))
      .toBeInTheDocument();

    const cards = await screen.findAllByTestId('model-card');
    expect(cards.length).toBe(2);
  });
});
