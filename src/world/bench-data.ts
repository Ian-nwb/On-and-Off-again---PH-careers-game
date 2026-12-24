/** Plain data, shared by the 3D bench and its controls. No three.js in here. */
export const PC_PORTS: Record<string, { x: number; y: number; kind: 'power' | 'hdmi' | 'dp' | 'lan' | 'usb' | 'audio'; name: string }> = {
  psu: { x: -0.62, y: 3.5, kind: 'power', name: 'Power supply' },
  usb1: { x: -0.86, y: 2.74, kind: 'usb', name: 'USB' },
  usb2: { x: -0.86, y: 2.56, kind: 'usb', name: 'USB' },
  'mb-hdmi': { x: -0.5, y: 2.74, kind: 'hdmi', name: 'HDMI, motherboard' },
  'mb-dp': { x: -0.5, y: 2.52, kind: 'dp', name: 'DisplayPort, motherboard' },
  lan: { x: -0.08, y: 2.66, kind: 'lan', name: 'Network' },
  audio: { x: 0.26, y: 2.66, kind: 'audio', name: 'Audio' },
  'gpu-dp1': { x: -0.7, y: 1.42, kind: 'dp', name: 'DisplayPort, graphics card' },
  'gpu-dp2': { x: -0.28, y: 1.42, kind: 'dp', name: 'DisplayPort, graphics card' },
  'gpu-hdmi': { x: 0.14, y: 1.42, kind: 'hdmi', name: 'HDMI, graphics card' },
};

/** Where a plug lies when it is not in anything. */
export const LOOSE: Record<string, { x: number; y: number; z: number }> = {
  power: { x: -1.62, y: 0.16, z: 0.85 },
  monitor: { x: 0.62, y: 0.16, z: 1.0 },
  net: { x: 1.45, y: 0.16, z: 0.8 },
};

export const WALL_COLORS: Record<string, { color: string; name: string }> = {
  ap: { color: '#ffffff', name: 'White cable' },
  phone: { color: '#2fb36b', name: 'Green cable' },
  screen: { color: '#ff8a1f', name: 'Orange cable' },
  loose: { color: '#2f6bff', name: 'Blue cable' },
  dock: { color: '#94613f', name: 'Brown cable' },
};
