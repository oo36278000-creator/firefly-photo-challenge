export interface SimulationSettings {
  aperture: number;      // f/1.4 to f/22
  iso: number;           // 100 to 6400
  shutterSpeed: number;  // 1 to 60 (seconds)
  moonPhase: number;     // 0 (New Moon) to 1 (Full Moon)
}

export const APERTURE_STOPS = [1.4, 2.0, 2.8, 4.0, 5.6, 8.0, 11.0, 16.0, 22.0];
export const ISO_STOPS = [100, 200, 400, 800, 1600, 3200, 6400];
export const SHUTTER_STOPS = [1, 2, 5, 10, 15, 30, 60];

export const MOON_PHASE_LABELS: { [key: number]: string } = {
  0: "新月 (完全無光)",
  0.25: "眉月 (微弱光)",
  0.5: "上弦月 (半亮)",
  0.75: "盈凸月 (明亮)",
  1: "滿月 (極亮)"
};
