export interface ILocation {
  lng: number;
  lat: number;
  address: number;
}

export interface IDriverLocation {
  id: string;
  pick_up: ILocation;
  drop_off: ILocation;
  lng?: number;
  lat?: number;
  route_details?: any;
}
