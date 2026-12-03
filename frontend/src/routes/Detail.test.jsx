import { test, expect, describe, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import '@testing-library/jest-dom';

import Detail from './Detail';

//AI-assisted - see AI-USAGE.md #5
const mockCar = {
    brand: "BENTLEY",
    model: "BENTLEY Bentayga S",
    production_years: "2021-2024",
    body_style: "SUV",
    engine_specs_title: "V8",
    cylinders: "8",
    displacement: "3996 cm3",
    power: "550 HP",
    torque: "770 Nm",
    fuel: "Petrol",
    gearbox: "Automatic",
    drive_type: "AWD",
    image_urls: "bentley.jpg"
};


vi.mock("react-router-dom", async () => {
    const actual = await vi.importActual("react-router-dom");

    return {
        ...actual,
        useLocation: vi.fn(),
    };
});


import { useLocation } from "react-router-dom";


beforeEach(() => {
    vi.clearAllMocks();

    useLocation.mockReturnValue({
        state: {
            data: mockCar
        }
    });
});


//test vehicle details rendering
describe('Vehicle Details page', () => {

    test("renders vehicle information correctly", () => {

        render(
            <MemoryRouter>
                <Detail />
            </MemoryRouter>
        );


        expect(screen.getByText(/BENTLEY BENTLEY Bentayga S/i))
            .toBeInTheDocument();


        expect(screen.getByText("550 HP"))
            .toBeInTheDocument();


        expect(screen.getByText("Automatic"))
            .toBeInTheDocument();


        expect(screen.getByText("AWD"))
            .toBeInTheDocument();

    });


    test("renders all vehicle specification labels", () => {

        render(
            <MemoryRouter>
                <Detail />
            </MemoryRouter>
        );


        expect(screen.getByText("Make"))
            .toBeInTheDocument();

        expect(screen.getByText("Model"))
            .toBeInTheDocument();

        expect(screen.getByText("Engine"))
            .toBeInTheDocument();

        expect(screen.getByText("Transmission"))
            .toBeInTheDocument();

        expect(screen.getByText("Drivetrain"))
            .toBeInTheDocument();

    });

});


describe("Vehicle Details fallback", () => {

    test("shows message when no vehicle is selected", () => {

        useLocation.mockReturnValue({
            state: null
        });


        render(
            <MemoryRouter>
                <Detail />
            </MemoryRouter>
        );

        expect(screen.getByText(/Please select a car first/i))
            .toBeInTheDocument();

        expect(screen.getByRole('link', { name: /Go to Home/i }))
            .toHaveAttribute('href', '/');

    });

});