// cleans data from cars into a consitent format
const cleanCarData = (car) => {
    const carData = [
        { label: 'Make', value: car.brand },
        { label: 'Model', value: car.modelName },
        { label: 'Segment', value: car.segment },
        { label: 'Body Style', value: car.body_style },
        { label: 'Production Years', value: car.production_years },

        // power + fuel
        { label: 'Engine', value: car.engine_specs_title },
        { label: 'Cylinders', value: car.cylinders },
        { label: 'Displacement', value: car.displacement },
        { label: 'Power', value: car.power },
        { label: 'Torque', value: car.torque },
        { label: 'Fuel Type', value: car.fuel },
        { label: 'Fuel System', value: car.fuel_system },
        { label: 'Fuel Capacity', value: car.fuel_capacity },
        { label: 'Transmission', value: car.gearbox },
        { label: 'Drivetrain', value: car.drive_type },

        // performance
        { label: '0-60 mph', value: car.acceleration },
        { label: 'Top Speed', value: car.topSpeed },
        { label: 'City MPG', value: car.city },
        { label: 'Highway MPG', value: car.highway },
        { label: 'Combined MPG', value: car.combined },

        // dimensions
        { label: 'Curb Weight', value: car.weight || car.unladen_weight },
        { label: 'Length', value: car.length },
        { label: 'Width', value: car.width },
        { label: 'Height', value: car.height },
        { label: 'Wheelbase', value: car.wheelbase },
        { label: 'Front/Rear Track', value: car.front_rear_track },
        { label: 'Ground Clearance', value: car.ground_clearance },
        { label: 'Cargo Volume', value: car.cargo_volume },

        // wheels
        { label: 'Front Brakes', value: car.front },
        { label: 'Rear Brakes', value: car.rear },
        { label: 'Tire Size', value: car.tire_size },
        { label: 'Aerodynamics (Cd)', value: car.aerodynamics },
    ];

    // filter out specs that are null
    return carData.map(({ label, value }) => ({
        label,
        value: value ?? 'Not provided',
    }));

};

export { cleanCarData };