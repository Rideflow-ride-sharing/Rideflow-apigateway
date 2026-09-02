export const commands = {
  // User commands
  GET_USER: 'get_user',
  UPDATE_USER: 'update_user',
  DELETE_USER: 'delete_user',
  CHECK_USER_EXISTS: 'check_user_exists',
  // Auth commands
  REGISTER_USER: 'register_user',
  DRIVER_SIGNUP: 'driver_signup',
  LOGIN: 'login',
  // Driver state commands
  DRIVER_GO_ONLINE: 'driver_go_online',
  DRIVER_GO_OFFLINE: 'driver_go_offline',
  DRIVER_GET_STATUS: 'driver_get_status',
  DRIVER_ASSIGN_TRIP: 'driver_assign_trip',
  DRIVER_RELEASE_TRIP: 'driver_release_trip',
  // Geo location commands
  UPDATE_DRIVER_LOCATION: 'update_driver_location',
  FIND_NEARBY_DRIVERS: 'find_nearby_drivers',
  GET_DRIVER_LOCATION: 'get_driver_location',
  // Matching commands
  REQUEST_MATCH: 'matching.request',
  DRIVER_RESPONSE: 'matching.driver_response',
  FINALIZE_MATCH: 'matching.finalize',
  ACCEPT_OFFER: 'matching.accept_offer',
  REJECT_OFFER: 'matching.reject_offer',
  // Trip commands
  CREATE_TRIP: 'create_trip',
  START_TRIP: 'start_trip',
  END_TRIP: 'end_trip',
  CANCEL_TRIP: 'cancel_trip',
  GET_TRIP: 'get_trip',
  // Payment commands
  CALCULATE_FARE: 'calculate_fare',
  INITIATE_PAYMENT: 'initiate_payment',
  COMPLETE_PAYMENT: 'complete_payment',
};

