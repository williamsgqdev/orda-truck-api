export interface IPolyLines {
  encodedPolyline: string;
}

export interface IComputeRouteResponse {
  distanceMeters: number;
  duration: string;
  staticDuration: string;
  polyline: IPolyLines;
}
