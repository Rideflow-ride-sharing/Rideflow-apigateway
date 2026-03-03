export const VehicleType = {
  SEDAN: 'SEDAN',
  SUV: 'SUV',
  HATCHBACK: 'HATCHBACK',
  BIKE: 'BIKE',
  AUTO: 'AUTO',
} as const;

export type VehicleTypeType = typeof VehicleType[keyof typeof VehicleType];

export const VehicleTypeArray = Object.values(VehicleType);


