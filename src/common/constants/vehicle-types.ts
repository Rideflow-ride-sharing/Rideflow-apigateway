export const VehicleType = {
  CAR: 'CAR',
  BIKE: 'BIKE',
  SEDAN: 'SEDAN',
} as const;

export type VehicleTypeType = typeof VehicleType[keyof typeof VehicleType];

export const VehicleTypeArray = Object.values(VehicleType);


